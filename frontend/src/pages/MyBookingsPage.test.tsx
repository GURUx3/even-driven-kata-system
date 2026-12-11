import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { MyBookingsPage } from './MyBookingsPage';
import { cancelBooking, getMyBookings } from '../api/bookingsApi';
import type { Booking } from '../types/models';

vi.mock('../api/bookingsApi', () => ({
  cancelBooking: vi.fn(),
  getMyBookings: vi.fn(),
}));

const future = new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString();
const past = new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString();
const event = (id: string, name: string, dateTime: string) => ({
  id,
  eventCode: `${id}-CODE`,
  name,
  venue: 'City Hall',
  category: 'concert',
  dateTime,
  ticketPrice: 50,
  seatsAvailable: 5,
  createdAt: new Date().toISOString(),
  updatedAt: new Date().toISOString(),
});

const bookings: Booking[] = [
  {
    id: 'booking-upcoming',
    userId: 'user-1',
    eventId: 'event-upcoming',
    tickets: 2,
    totalPrice: 100,
    bookedAt: new Date().toISOString(),
    status: 'confirmed',
    event: event('event-upcoming', 'Future Concert', future),
  },
  {
    id: 'booking-past',
    userId: 'user-1',
    eventId: 'event-past',
    tickets: 1,
    totalPrice: 50,
    bookedAt: new Date().toISOString(),
    status: 'confirmed',
    event: event('event-past', 'Past Concert', past),
  },
  {
    id: 'booking-cancelled',
    userId: 'user-1',
    eventId: 'event-cancelled',
    tickets: 1,
    totalPrice: 50,
    bookedAt: new Date().toISOString(),
    status: 'cancelled',
    event: event('event-cancelled', 'Cancelled Concert', future),
  },
];

describe('MyBookingsPage', () => {
  beforeEach(() => {
    vi.stubGlobal('confirm', vi.fn().mockReturnValue(true));
    vi.mocked(getMyBookings).mockResolvedValue(bookings);
    vi.mocked(cancelBooking).mockResolvedValue(bookings[0]);
  });

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it('shows event booking details but only offers cancellation for confirmed future bookings', async () => {
    render(<MyBookingsPage />);

    expect(await screen.findByText('Future Concert')).toBeInTheDocument();
    expect(screen.getByText('Past Concert')).toBeInTheDocument();
    expect(screen.getByText('Cancelled Concert')).toBeInTheDocument();
    expect(screen.getAllByRole('button', { name: 'Cancel booking' })).toHaveLength(1);
  });

  it('cancels the selected booking and refreshes the list', async () => {
    render(<MyBookingsPage />);
    await screen.findByText('Future Concert');

    fireEvent.click(screen.getByRole('button', { name: 'Cancel booking' }));

    await waitFor(() => expect(cancelBooking).toHaveBeenCalledWith('booking-upcoming'));
    expect(getMyBookings).toHaveBeenCalledTimes(2);
  });

  it('keeps a booking when the cancellation confirmation is declined', async () => {
    vi.mocked(window.confirm).mockReturnValue(false);
    render(<MyBookingsPage />);
    await screen.findByText('Future Concert');

    fireEvent.click(screen.getByRole('button', { name: 'Cancel booking' }));

    expect(window.confirm).toHaveBeenCalledWith(
      'Cancel your booking for "Future Concert"? This cannot be undone.',
    );
    expect(cancelBooking).not.toHaveBeenCalled();
  });
});
