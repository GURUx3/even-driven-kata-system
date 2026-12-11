import { beforeEach, describe, expect, it, vi } from 'vitest';
import { bookTickets, cancelBooking, getMyBookings } from './bookingsApi';

function jsonResponse(body: unknown): Response {
  return {
    ok: true,
    status: 200,
    text: async () => JSON.stringify(body),
  } as Response;
}

describe('bookings API client', () => {
  beforeEach(() => {
    vi.spyOn(globalThis, 'fetch').mockResolvedValue(jsonResponse({ booking: { id: 'booking-1' } }));
  });

  it('books tickets and lists the current user’s bookings', async () => {
    await bookTickets('event-1', 2);
    await getMyBookings();

    expect(fetch).toHaveBeenNthCalledWith(
      1,
      'http://localhost:4000/api/events/event-1/book',
      expect.objectContaining({ method: 'POST', body: JSON.stringify({ tickets: 2 }) }),
    );
    expect(fetch).toHaveBeenNthCalledWith(
      2,
      'http://localhost:4000/api/bookings/me',
      expect.objectContaining({ method: 'GET' }),
    );
  });

  it('sends booking cancellation to the owner-specific endpoint', async () => {
    await cancelBooking('booking-1');

    expect(fetch).toHaveBeenCalledWith(
      'http://localhost:4000/api/bookings/booking-1/cancel',
      expect.objectContaining({ method: 'POST' }),
    );
  });
});
