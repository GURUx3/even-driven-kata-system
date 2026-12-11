import { beforeEach, describe, expect, it, vi } from 'vitest';
import { addSeats, createEvent, getEvents, searchEvents, updateEvent } from './eventsApi';
import { TOKEN_STORAGE_KEY } from './httpClient';

function jsonResponse(body: unknown, status = 200): Response {
  return {
    ok: status >= 200 && status < 300,
    status,
    text: async () => JSON.stringify(body),
  } as Response;
}

describe('events API client', () => {
  beforeEach(() => {
    localStorage.setItem(TOKEN_STORAGE_KEY, 'jwt-token');
    vi.spyOn(globalThis, 'fetch').mockResolvedValue(
      jsonResponse({ id: 'event-1', eventCode: 'SHOW-1' }),
    );
  });

  it('fetches upcoming events with the saved bearer token', async () => {
    await getEvents();

    const [url, options] = vi.mocked(fetch).mock.calls[0];
    expect(url).toBe('http://localhost:4000/api/events');
    expect(new Headers(options?.headers).get('Authorization')).toBe('Bearer jwt-token');
  });

  it('encodes every non-empty search filter into the request query', async () => {
    await searchEvents({
      name: 'Jazz & Blues',
      category: 'concert',
      minPrice: 20,
      maxPrice: 80,
    });

    const url = String(vi.mocked(fetch).mock.calls[0][0]);
    const search = new URL(url).searchParams;
    expect(search.get('name')).toBe('Jazz & Blues');
    expect(search.get('category')).toBe('concert');
    expect(search.get('minPrice')).toBe('20');
    expect(search.get('maxPrice')).toBe('80');
  });

  it('sends event creation and update payloads as JSON', async () => {
    const eventData = {
      eventCode: 'SHOW-2',
      name: 'Jazz Night',
      venue: 'City Hall',
      category: 'concert',
      dateTime: '2027-01-02T10:00:00.000Z',
      ticketPrice: 45,
      seatsAvailable: 100,
    };

    await createEvent(eventData);
    await updateEvent('event-1', { name: 'New Name' });
    await addSeats('event-1', 10);

    expect(fetch).toHaveBeenNthCalledWith(
      1,
      'http://localhost:4000/api/events',
      expect.objectContaining({
        method: 'POST',
        body: JSON.stringify(eventData),
      }),
    );
    expect(fetch).toHaveBeenNthCalledWith(
      2,
      'http://localhost:4000/api/events/event-1',
      expect.objectContaining({
        method: 'PUT',
        body: JSON.stringify({ name: 'New Name' }),
      }),
    );
    expect(fetch).toHaveBeenNthCalledWith(
      3,
      'http://localhost:4000/api/events/event-1/add-seats',
      expect.objectContaining({ body: JSON.stringify({ seats: 10 }) }),
    );
  });
});
