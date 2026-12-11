import { apiRequest } from './httpClient';
import type { Event, EventFilters, EventInput } from '../types/models';

interface EventsResponse {
  events: Event[];
}

export async function getEvents(): Promise<Event[]> {
  const response = await apiRequest<EventsResponse>('/events', { method: 'GET' });
  return response.events;
}

export async function searchEvents(filters: EventFilters): Promise<Event[]> {
  const query = new URLSearchParams();
  for (const [key, value] of Object.entries(filters)) {
    if (value !== undefined && value !== '') {
      query.set(key, String(value));
    }
  }

  const suffix = query.size > 0 ? `?${query.toString()}` : '';
  const response = await apiRequest<EventsResponse>(`/events/search${suffix}`, { method: 'GET' });
  return response.events;
}

export function createEvent(input: EventInput): Promise<Event> {
  return apiRequest<Event>('/events', {
    method: 'POST',
    body: JSON.stringify(input),
  });
}

export function updateEvent(id: string, input: Partial<EventInput>): Promise<Event> {
  return apiRequest<Event>(`/events/${encodeURIComponent(id)}`, {
    method: 'PUT',
    body: JSON.stringify(input),
  });
}

export function deleteEvent(id: string): Promise<void> {
  return apiRequest<void>(`/events/${encodeURIComponent(id)}`, { method: 'DELETE' });
}

export function addSeats(id: string, seats: number): Promise<Event> {
  return apiRequest<Event>(`/events/${encodeURIComponent(id)}/add-seats`, {
    method: 'POST',
    body: JSON.stringify({ seats }),
  });
}
