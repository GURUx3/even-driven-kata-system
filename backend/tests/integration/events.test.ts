import request from 'supertest';
import { afterAll, beforeAll, beforeEach, describe, expect, it } from 'vitest';
import { createApp } from '../../src/app';
import { JwtTokenService } from '../../src/infrastructure/security/JwtTokenService';
import { createTestPrismaClient, resetTestDatabase } from '../helpers/testDb';

describe('Events API Integration (/api/events)', () => {
  const prisma = createTestPrismaClient('events.test.db');
  const app = createApp({ prisma });
  const tokens = new JwtTokenService('test-jwt-secret-key-at-least-32-chars', '1h');
  const defaultEventDateTime = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString();

  interface EventInput {
    eventCode: string;
    name: string;
    venue: string;
    category: string;
    dateTime: string | Date;
    ticketPrice: number;
    seatsAvailable: number;
  }

  const auth = (role: 'USER' | 'ADMIN' = 'USER') => ({
    Authorization: `Bearer ${tokens.sign({
      userId: `${role.toLowerCase()}-id`,
      email: `${role.toLowerCase()}@example.com`,
      role,
    })}`,
  });

  const validEvent = (overrides: Partial<EventInput> = {}): EventInput => ({
    eventCode: 'CONF-2026-01',
    name: 'Global TypeScript Summit',
    venue: 'Bengaluru Convention Center',
    category: 'conference',
    dateTime: defaultEventDateTime,
    ticketPrice: 1499,
    seatsAvailable: 200,
    ...overrides,
  });

  const createEvent = async (
    overrides: Record<string, unknown> = {},
    role: 'USER' | 'ADMIN' = 'ADMIN',
  ) =>
    request(app)
      .post('/api/events')
      .set(auth(role))
      .send({ ...validEvent(), ...overrides });

  beforeAll(async () => {
    await prisma.$connect();
  });

  beforeEach(async () => {
    await resetTestDatabase(prisma);
  });

  afterAll(async () => {
    await prisma.$disconnect();
  });

  describe('POST /api/events', () => {
    it('creates and persists an event for an admin', async () => {
      const response = await createEvent();

      expect(response.status).toBe(201);
      expect(response.body).toMatchObject({
        ...validEvent(),
        id: expect.any(String),
      });

      const persisted = await prisma.event.findUnique({ where: { id: response.body.id } });
      expect(persisted?.eventCode).toBe('CONF-2026-01');
    });

    it('rejects unauthenticated creation', async () => {
      const response = await request(app).post('/api/events').send(validEvent());

      expect(response.status).toBe(401);
    });

    it('rejects creation by a non-admin', async () => {
      const response = await createEvent({}, 'USER');

      expect(response.status).toBe(403);
    });

    it.each([
      ['empty event code', { eventCode: ' ' }],
      ['empty name', { name: '' }],
      ['empty venue', { venue: '' }],
      ['empty category', { category: '' }],
      ['invalid date', { dateTime: 'not-a-date' }],
      ['negative price', { ticketPrice: -1 }],
      ['non-numeric price', { ticketPrice: 'free' }],
      ['negative seats', { seatsAvailable: -1 }],
      ['fractional seats', { seatsAvailable: 1.5 }],
    ])('returns 400 for %s', async (_label, payload) => {
      const response = await createEvent(payload);

      expect(response.status).toBe(400);
      expect(response.body.error.code).toBe('VALIDATION_ERROR');
    });

    it('trims event codes and rejects duplicate codes with 409', async () => {
      expect((await createEvent({ eventCode: ' CONF-1 ' })).status).toBe(201);

      const duplicate = await createEvent({ eventCode: 'CONF-1' });

      expect(duplicate.status).toBe(409);
      expect(duplicate.body.error.code).toBe('EVENT_CODE_ALREADY_EXISTS');
    });
  });

  describe('GET /api/events', () => {
    it('returns upcoming events ordered by date and excludes events at or before now', async () => {
      const now = new Date();
      const earlier = new Date(now.getTime() + 60_000);
      const later = new Date(now.getTime() + 120_000);
      await prisma.event.create({
        data: {
          ...validEvent({
            eventCode: 'LATER',
          }),
          dateTime: later,
        },
      });
      await prisma.event.create({
        data: {
          ...validEvent({
            eventCode: 'EARLIER',
          }),
          dateTime: earlier,
        },
      });
      await prisma.event.create({
        data: {
          ...validEvent({
            eventCode: 'PAST',
          }),
          dateTime: new Date(now.getTime() - 60_000),
        },
      });
      await prisma.event.create({
        data: {
          ...validEvent({
            eventCode: 'STARTING-NOW',
          }),
          dateTime: now,
        },
      });

      const response = await request(app).get('/api/events').set(auth());

      expect(response.status).toBe(200);
      expect(response.body.events.map((event: { eventCode: string }) => event.eventCode)).toEqual([
        'EARLIER',
        'LATER',
      ]);
    });

    it('requires authentication', async () => {
      const response = await request(app).get('/api/events');

      expect(response.status).toBe(401);
    });
  });

  describe('GET /api/events/search', () => {
    const firstSearchDate = new Date(Date.now() + 24 * 60 * 60 * 1000);
    const secondSearchDate = new Date(Date.now() + 5 * 24 * 60 * 60 * 1000);

    beforeEach(async () => {
      await prisma.event.createMany({
        data: [
          {
            ...validEvent({
              eventCode: 'ROCK-1',
              name: 'Bengaluru Rock Night',
              venue: 'Indiranagar Arena',
              category: 'concert',
              ticketPrice: 250,
            }),
            dateTime: firstSearchDate,
          },
          {
            ...validEvent({
              eventCode: 'TECH-1',
              name: 'Global TypeScript Summit',
              venue: 'Bengaluru Convention Center',
              category: 'conference',
              ticketPrice: 500,
            }),
            dateTime: secondSearchDate,
          },
          {
            ...validEvent({
              eventCode: 'OLD-1',
            }),
            dateTime: new Date('2020-01-01T10:00:00.000Z'),
          },
        ],
      });
    });

    it('filters by case-insensitive partial name and venue and category', async () => {
      const name = await request(app).get('/api/events/search?name=typescript').set(auth());
      const venue = await request(app).get('/api/events/search?venue=INDIRANAGAR').set(auth());
      const category = await request(app).get('/api/events/search?category=CONCERT').set(auth());

      expect(name.body.events.map((event: { eventCode: string }) => event.eventCode)).toEqual(['TECH-1']);
      expect(venue.body.events.map((event: { eventCode: string }) => event.eventCode)).toEqual(['ROCK-1']);
      expect(category.body.events.map((event: { eventCode: string }) => event.eventCode)).toEqual(['ROCK-1']);
    });

    it('filters by inclusive date and price bounds', async () => {
      const query = new URLSearchParams({
        startDate: firstSearchDate.toISOString(),
        endDate: firstSearchDate.toISOString(),
        minPrice: '250',
        maxPrice: '250',
      });
      const response = await request(app)
        .get(`/api/events/search?${query.toString()}`)
        .set(auth());

      expect(response.status).toBe(200);
      expect(response.body.events.map((event: { eventCode: string }) => event.eventCode)).toEqual([
        'ROCK-1',
      ]);
    });

    it('combines multiple search filters and excludes past events', async () => {
      const response = await request(app)
        .get('/api/events/search?name=global&venue=convention&category=conference&minPrice=400')
        .set(auth());

      expect(response.status).toBe(200);
      expect(response.body.events.map((event: { eventCode: string }) => event.eventCode)).toEqual([
        'TECH-1',
      ]);
    });

    it.each([
      ['invalid start date', 'startDate=bad'],
      ['invalid end date', 'endDate=bad'],
      [
        'start date after end date',
        `startDate=${encodeURIComponent(secondSearchDate.toISOString())}&endDate=${encodeURIComponent(firstSearchDate.toISOString())}`,
      ],
      ['invalid minimum price', 'minPrice=nope'],
      ['invalid maximum price', 'maxPrice=nope'],
      ['minimum price greater than maximum', 'minPrice=600&maxPrice=100'],
    ])('returns 400 for %s', async (_label, query) => {
      const response = await request(app).get(`/api/events/search?${query}`).set(auth());

      expect(response.status).toBe(400);
      expect(response.body.error.code).toBe('VALIDATION_ERROR');
    });

    it('requires authentication', async () => {
      const response = await request(app).get('/api/events/search');

      expect(response.status).toBe(401);
    });
  });

  describe('PUT /api/events/:id', () => {
    it('updates event fields for an admin', async () => {
      const created = await createEvent();
      const response = await request(app)
        .put(`/api/events/${created.body.id}`)
        .set(auth('ADMIN'))
        .send({ name: 'Updated Summit', ticketPrice: 1800 });

      expect(response.status).toBe(200);
      expect(response.body).toMatchObject({
        id: created.body.id,
        name: 'Updated Summit',
        ticketPrice: 1800,
      });
    });

    it('rejects unauthenticated updates and non-admin updates', async () => {
      const created = await createEvent();
      const unauthenticated = await request(app)
        .put(`/api/events/${created.body.id}`)
        .send({ name: 'Updated' });
      const nonAdmin = await request(app)
        .put(`/api/events/${created.body.id}`)
        .set(auth())
        .send({ name: 'Updated' });

      expect(unauthenticated.status).toBe(401);
      expect(nonAdmin.status).toBe(403);
    });

    it('returns 404 for a missing event', async () => {
      const response = await request(app)
        .put('/api/events/missing-id')
        .set(auth('ADMIN'))
        .send({ name: 'Updated' });

      expect(response.status).toBe(404);
    });

    it('rejects an event code owned by a different event but allows keeping its own', async () => {
      const first = await createEvent();
      const second = await createEvent({ eventCode: 'CONF-2026-02' });

      const conflict = await request(app)
        .put(`/api/events/${second.body.id}`)
        .set(auth('ADMIN'))
        .send({ eventCode: first.body.eventCode });
      const unchanged = await request(app)
        .put(`/api/events/${first.body.id}`)
        .set(auth('ADMIN'))
        .send({ eventCode: ` ${first.body.eventCode} ` });

      expect(conflict.status).toBe(409);
      expect(conflict.body.error.code).toBe('EVENT_CODE_ALREADY_EXISTS');
      expect(unchanged.status).toBe(200);
    });

    it('trims event code updates and validates malformed fields', async () => {
      const created = await createEvent();
      const updated = await request(app)
        .put(`/api/events/${created.body.id}`)
        .set(auth('ADMIN'))
        .send({ eventCode: ' NEW-CODE ' });
      const invalid = await request(app)
        .put(`/api/events/${created.body.id}`)
        .set(auth('ADMIN'))
        .send({ ticketPrice: -1 });

      expect(updated.status).toBe(200);
      expect(updated.body.eventCode).toBe('NEW-CODE');
      expect(invalid.status).toBe(400);
    });
  });

  describe('DELETE /api/events/:id', () => {
    it('deletes an event for an admin', async () => {
      const created = await createEvent();
      const response = await request(app)
        .delete(`/api/events/${created.body.id}`)
        .set(auth('ADMIN'));

      expect([200, 204]).toContain(response.status);
      expect(
        await prisma.event.findUnique({ where: { id: created.body.id } }),
      ).toBeNull();
    });

    it('rejects unauthenticated and non-admin deletion', async () => {
      const created = await createEvent();
      const unauthenticated = await request(app).delete(`/api/events/${created.body.id}`);
      const nonAdmin = await request(app)
        .delete(`/api/events/${created.body.id}`)
        .set(auth());

      expect(unauthenticated.status).toBe(401);
      expect(nonAdmin.status).toBe(403);
    });

    it('returns 404 when deleting a missing event', async () => {
      const response = await request(app)
        .delete('/api/events/missing-id')
        .set(auth('ADMIN'));

      expect(response.status).toBe(404);
    });
  });
});
