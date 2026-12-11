import { randomUUID } from 'node:crypto';
import request from 'supertest';
import { afterAll, beforeAll, beforeEach, describe, expect, it } from 'vitest';
import { createApp } from '../../src/app';
import { JwtTokenService } from '../../src/infrastructure/security/JwtTokenService';
import { createTestPrismaClient, resetTestDatabase } from '../helpers/testDb';

describe('Bookings API Integration', () => {
  const prisma = createTestPrismaClient('bookings.test.db');
  const fixedNow = new Date('2027-01-01T10:00:00.000Z');
  const app = createApp({ prisma, clock: () => fixedNow });
  const tokens = new JwtTokenService('test-jwt-secret-key-at-least-32-chars', '1h');

  const auth = (userId = 'user-1', role: 'USER' | 'ADMIN' = 'USER') => ({
    Authorization: `Bearer ${tokens.sign({
      userId,
      email: `${userId}@example.com`,
      role,
    })}`,
  });

  const createEvent = async (
    overrides: Partial<{
      eventCode: string;
      dateTime: Date;
      ticketPrice: number;
      seatsAvailable: number;
    }> = {},
  ) =>
    prisma.event.create({
      data: {
        eventCode: `EVENT-${randomUUID()}`,
        name: 'Test Event',
        venue: 'Test Venue',
        category: 'concert',
        dateTime: new Date(fixedNow.getTime() + 24 * 60 * 60 * 1000),
        ticketPrice: 250,
        seatsAvailable: 5,
        ...overrides,
      },
    });

  const createBooking = async (
    eventId: string,
    overrides: Partial<{
      userId: string;
      tickets: number;
      totalPrice: number;
      bookedAt: Date;
      status: 'confirmed' | 'cancelled';
    }> = {},
  ) =>
    prisma.booking.create({
      data: {
        userId: 'user-1',
        eventId,
        tickets: 2,
        totalPrice: 500,
        bookedAt: fixedNow,
        status: 'confirmed',
        ...overrides,
      },
    });

  beforeAll(async () => {
    await prisma.$connect();
  });

  beforeEach(async () => {
    await resetTestDatabase(prisma);
    await prisma.user.createMany({
      data: [
        {
          id: 'user-1',
          name: 'Booking Owner',
          email: 'user-1@example.com',
          passwordHash: 'unused',
          role: 'USER',
        },
        {
          id: 'user-2',
          name: 'Other User',
          email: 'user-2@example.com',
          passwordHash: 'unused',
          role: 'USER',
        },
        {
          id: 'admin-1',
          name: 'Administrator',
          email: 'admin-1@example.com',
          passwordHash: 'unused',
          role: 'ADMIN',
        },
      ],
    });
  });

  afterAll(async () => {
    await prisma.$disconnect();
  });

  describe('POST /api/events/:id/book', () => {
    it('books tickets atomically and persists the booking price snapshot', async () => {
      const event = await createEvent({ ticketPrice: 250, seatsAvailable: 5 });

      const response = await request(app)
        .post(`/api/events/${event.id}/book`)
        .set(auth())
        .send({ tickets: 3 });

      expect(response.status).toBe(201);
      expect(response.body.booking).toMatchObject({
        userId: 'user-1',
        eventId: event.id,
        tickets: 3,
        totalPrice: 750,
        status: 'confirmed',
      });
      expect(new Date(response.body.booking.bookedAt).toISOString()).toBe(fixedNow.toISOString());
      expect((await prisma.event.findUniqueOrThrow({ where: { id: event.id } })).seatsAvailable).toBe(2);

      await prisma.event.update({ where: { id: event.id }, data: { ticketPrice: 500 } });
      expect(
        (await prisma.booking.findUniqueOrThrow({ where: { id: response.body.booking.id } }))
          .totalPrice,
      ).toBe(750);
    });

    it.each([
      ['zero tickets', { tickets: 0 }, 400],
      ['negative tickets', { tickets: -2 }, 400],
      ['fractional tickets', { tickets: 1.5 }, 400],
      ['non-numeric tickets', { tickets: 'two' }, 400],
      ['missing tickets', {}, 400],
      ['more tickets than available seats', { tickets: 6 }, 409],
    ])('rejects %s without changing available seats', async (_label, payload, expectedStatus) => {
      const event = await createEvent({ seatsAvailable: 5 });

      const response = await request(app)
        .post(`/api/events/${event.id}/book`)
        .set(auth())
        .send(payload);

      expect(response.status).toBe(expectedStatus);
      expect((await prisma.event.findUniqueOrThrow({ where: { id: event.id } })).seatsAvailable).toBe(5);
      expect(await prisma.booking.count()).toBe(0);
    });

    it('allows booking exactly the remaining seats and sells out the event', async () => {
      const event = await createEvent({ seatsAvailable: 4 });

      const response = await request(app)
        .post(`/api/events/${event.id}/book`)
        .set(auth())
        .send({ tickets: 4 });

      expect(response.status).toBe(201);
      expect((await prisma.event.findUniqueOrThrow({ where: { id: event.id } })).seatsAvailable).toBe(0);
    });

    it.each([
      ['a past event', new Date(fixedNow.getTime() - 60_000)],
      ['an event starting now', fixedNow],
    ])('rejects booking %s without changing seats', async (_label, dateTime) => {
      const event = await createEvent({ dateTime, seatsAvailable: 5 });

      const response = await request(app)
        .post(`/api/events/${event.id}/book`)
        .set(auth())
        .send({ tickets: 1 });

      expect(response.status).toBe(400);
      expect((await prisma.event.findUniqueOrThrow({ where: { id: event.id } })).seatsAvailable).toBe(5);
      expect(await prisma.booking.count()).toBe(0);
    });

    it('returns 404 for a missing event and 401 without authentication', async () => {
      const missing = await request(app)
        .post('/api/events/missing-id/book')
        .set(auth())
        .send({ tickets: 1 });
      const event = await createEvent();
      const unauthenticated = await request(app)
        .post(`/api/events/${event.id}/book`)
        .send({ tickets: 1 });

      expect(missing.status).toBe(404);
      expect(unauthenticated.status).toBe(401);
    });

    it('prevents concurrent requests from reserving more seats than remain', async () => {
      const event = await createEvent({ seatsAvailable: 2 });
      const bookingRequests = [1, 2].map(() =>
        request(app)
          .post(`/api/events/${event.id}/book`)
          .set(auth())
          .send({ tickets: 2 }),
      );

      const responses = await Promise.all(bookingRequests);

      expect(responses.map((response) => response.status).sort()).toEqual([201, 409]);
      expect((await prisma.event.findUniqueOrThrow({ where: { id: event.id } })).seatsAvailable).toBe(0);
      expect(await prisma.booking.count()).toBe(1);
    });
  });

  describe('POST /api/events/:id/add-seats', () => {
    it('allows an admin to add seats', async () => {
      const event = await createEvent({ seatsAvailable: 10 });

      const response = await request(app)
        .post(`/api/events/${event.id}/add-seats`)
        .set(auth('admin-1', 'ADMIN'))
        .send({ seats: 50 });

      expect(response.status).toBe(200);
      expect(response.body.seatsAvailable).toBe(60);
    });

    it('rejects unauthenticated and non-admin seat additions', async () => {
      const event = await createEvent();
      const unauthenticated = await request(app)
        .post(`/api/events/${event.id}/add-seats`)
        .send({ seats: 2 });
      const nonAdmin = await request(app)
        .post(`/api/events/${event.id}/add-seats`)
        .set(auth())
        .send({ seats: 2 });

      expect(unauthenticated.status).toBe(401);
      expect(nonAdmin.status).toBe(403);
    });

    it.each([
      ['zero seats', { seats: 0 }],
      ['negative seats', { seats: -1 }],
      ['fractional seats', { seats: 1.5 }],
      ['non-numeric seats', { seats: 'many' }],
      ['missing seats', {}],
    ])('rejects %s', async (_label, payload) => {
      const event = await createEvent({ seatsAvailable: 5 });

      const response = await request(app)
        .post(`/api/events/${event.id}/add-seats`)
        .set(auth('admin-1', 'ADMIN'))
        .send(payload);

      expect(response.status).toBe(400);
      expect((await prisma.event.findUniqueOrThrow({ where: { id: event.id } })).seatsAvailable).toBe(5);
    });

    it('returns 404 when the event does not exist', async () => {
      const response = await request(app)
        .post('/api/events/missing-id/add-seats')
        .set(auth('admin-1', 'ADMIN'))
        .send({ seats: 5 });

      expect(response.status).toBe(404);
    });
  });

  describe('GET /api/bookings/me', () => {
    it('returns only the authenticated user’s bookings with event details', async () => {
      const firstEvent = await createEvent({ eventCode: 'MY-EVENT' });
      const otherEvent = await createEvent({ eventCode: 'OTHER-EVENT' });
      const ownBooking = await createBooking(firstEvent.id);
      await createBooking(otherEvent.id, { userId: 'user-2' });

      const response = await request(app).get('/api/bookings/me').set(auth());

      expect(response.status).toBe(200);
      expect(response.body.bookings).toHaveLength(1);
      expect(response.body.bookings[0]).toMatchObject({
        id: ownBooking.id,
        userId: 'user-1',
        event: { id: firstEvent.id, name: 'Test Event' },
      });
    });

    it('requires authentication', async () => {
      const response = await request(app).get('/api/bookings/me');

      expect(response.status).toBe(401);
    });
  });

  describe('POST /api/bookings/:id/cancel', () => {
    it('cancels the owner’s booking and restores its seats once', async () => {
      const event = await createEvent({ seatsAvailable: 3 });
      const booking = await createBooking(event.id, { tickets: 2 });

      const response = await request(app)
        .post(`/api/bookings/${booking.id}/cancel`)
        .set(auth());

      expect(response.status).toBe(200);
      expect(response.body.status).toBe('cancelled');
      expect((await prisma.event.findUniqueOrThrow({ where: { id: event.id } })).seatsAvailable).toBe(5);
    });

    it.each([
      ['another user', 'user-2', 'USER'],
      ['an admin who is not the owner', 'admin-1', 'ADMIN'],
    ])('rejects cancellation by %s without changing state', async (_label, userId, role) => {
      const event = await createEvent({ seatsAvailable: 3 });
      const booking = await createBooking(event.id, { tickets: 2 });

      const response = await request(app)
        .post(`/api/bookings/${booking.id}/cancel`)
        .set(auth(userId, role as 'USER' | 'ADMIN'));

      expect(response.status).toBe(403);
      expect((await prisma.booking.findUniqueOrThrow({ where: { id: booking.id } })).status).toBe('confirmed');
      expect((await prisma.event.findUniqueOrThrow({ where: { id: event.id } })).seatsAvailable).toBe(3);
    });

    it.each([
      ['after the event started', new Date(fixedNow.getTime() - 60_000)],
      ['at the event start time', fixedNow],
    ])('rejects cancellation %s without changing state', async (_label, dateTime) => {
      const event = await createEvent({ dateTime, seatsAvailable: 3 });
      const booking = await createBooking(event.id);

      const response = await request(app)
        .post(`/api/bookings/${booking.id}/cancel`)
        .set(auth());

      expect(response.status).toBe(400);
      expect((await prisma.booking.findUniqueOrThrow({ where: { id: booking.id } })).status).toBe('confirmed');
      expect((await prisma.event.findUniqueOrThrow({ where: { id: event.id } })).seatsAvailable).toBe(3);
    });

    it('rejects cancelling an already-cancelled booking without restoring seats twice', async () => {
      const event = await createEvent({ seatsAvailable: 3 });
      const booking = await createBooking(event.id, { tickets: 2 });

      const first = await request(app).post(`/api/bookings/${booking.id}/cancel`).set(auth());
      const second = await request(app).post(`/api/bookings/${booking.id}/cancel`).set(auth());

      expect(first.status).toBe(200);
      expect(second.status).toBe(400);
      expect((await prisma.event.findUniqueOrThrow({ where: { id: event.id } })).seatsAvailable).toBe(5);
    });

    it('allows at most one concurrent cancellation and restores seats once', async () => {
      const event = await createEvent({ seatsAvailable: 3 });
      const booking = await createBooking(event.id, { tickets: 2 });
      const cancellations = [1, 2].map(() =>
        request(app).post(`/api/bookings/${booking.id}/cancel`).set(auth()),
      );

      const responses = await Promise.all(cancellations);

      expect(responses.map((response) => response.status).sort()).toEqual([200, 400]);
      expect((await prisma.event.findUniqueOrThrow({ where: { id: event.id } })).seatsAvailable).toBe(5);
    });

    it('returns 404 for a missing booking and 401 without authentication', async () => {
      const missing = await request(app)
        .post('/api/bookings/missing-id/cancel')
        .set(auth());
      const event = await createEvent();
      const booking = await createBooking(event.id);
      const unauthenticated = await request(app).post(`/api/bookings/${booking.id}/cancel`);

      expect(missing.status).toBe(404);
      expect(unauthenticated.status).toBe(401);
    });
  });
});
