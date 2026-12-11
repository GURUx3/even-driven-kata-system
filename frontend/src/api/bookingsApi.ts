import { apiRequest } from './httpClient';
import type { Booking } from '../types/models';

interface BookingResponse {
  booking: Booking;
}

interface BookingsResponse {
  bookings: Booking[];
}

export async function bookTickets(eventId: string, tickets: number): Promise<Booking> {
  const response = await apiRequest<BookingResponse>(
    `/events/${encodeURIComponent(eventId)}/book`,
    {
      method: 'POST',
      body: JSON.stringify({ tickets }),
    },
  );
  return response.booking;
}

export async function getMyBookings(): Promise<Booking[]> {
  const response = await apiRequest<BookingsResponse>('/bookings/me', { method: 'GET' });
  return response.bookings;
}

export function cancelBooking(bookingId: string): Promise<Booking> {
  return apiRequest<Booking>(`/bookings/${encodeURIComponent(bookingId)}/cancel`, {
    method: 'POST',
  });
}
