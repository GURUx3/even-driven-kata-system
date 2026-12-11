import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { EventsPage } from './EventsPage';
import { getEvents, searchEvents } from '../api/eventsApi';
import { bookTickets } from '../api/bookingsApi';
import type { Event } from '../types/models';

vi.mock('../api/eventsApi', () => ({
  getEvents: vi.fn(),
  searchEvents: vi.fn(),
}));

vi.mock('../api/bookingsApi', () => ({
  bookTickets: vi.fn(),
}));

const event: Event = {
  id: 'event-1',
  eventCode: 'JAZZ-1',
  name: 'Jazz in the Park',
  venue: 'Riverside Stage',
  category: 'concert',
  dateTime: new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString(),
  ticketPrice: 40,
  seatsAvailable: 8,
  createdAt: new Date().toISOString(),
  updatedAt: new Date().toISOString(),
};

describe('EventsPage', () => {
  beforeEach(() => {
    vi.mocked(getEvents).mockResolvedValue([event]);
    vi.mocked(searchEvents).mockResolvedValue([event]);
    vi.mocked(bookTickets).mockResolvedValue({
      id: 'booking-1',
      userId: 'user-1',
      eventId: event.id,
      tickets: 2,
      totalPrice: 80,
      bookedAt: new Date().toISOString(),
      status: 'confirmed',
      event,
    });
  });

  it('loads and displays upcoming events', async () => {
    render(<EventsPage />);

    expect(await screen.findByRole('heading', { name: 'Jazz in the Park' })).toBeInTheDocument();
    expect(getEvents).toHaveBeenCalledOnce();
  });

  it('submits name and venue filters to the search API', async () => {
    render(<EventsPage />);
    await screen.findByRole('heading', { name: 'Jazz in the Park' });

    fireEvent.change(screen.getByLabelText('Event name'), {
      target: { value: 'Jazz' },
    });
    fireEvent.change(screen.getByLabelText('Venue'), {
      target: { value: 'Riverside' },
    });
    fireEvent.click(screen.getByRole('button', { name: 'Search events' }));

    await waitFor(() =>
      expect(searchEvents).toHaveBeenCalledWith(
        expect.objectContaining({ name: 'Jazz', venue: 'Riverside' }),
      ),
    );
  });

  it('reveals date and price filters only when advanced filters are opened', async () => {
    render(<EventsPage />);
    await screen.findByRole('heading', { name: 'Jazz in the Park' });

    const advancedFilters = screen.getByText('Date and price filters');
    const disclosure = advancedFilters.closest('details');

    expect(disclosure).not.toHaveAttribute('open');
    expect(screen.getByLabelText('Starting after')).not.toBeVisible();
    fireEvent.click(advancedFilters);

    expect(disclosure).toHaveAttribute('open');
    expect(screen.getByLabelText('Starting after')).toBeVisible();
    expect(screen.getByLabelText('Minimum price')).toBeVisible();
  });

  it('submits the selected date and price limits from advanced filters', async () => {
    render(<EventsPage />);
    await screen.findByRole('heading', { name: 'Jazz in the Park' });
    fireEvent.click(screen.getByText('Date and price filters'));
    fireEvent.change(screen.getByLabelText('Starting after'), {
      target: { value: '2027-01-02T18:30' },
    });
    fireEvent.change(screen.getByLabelText('Minimum price'), {
      target: { value: '25' },
    });
    fireEvent.click(screen.getByRole('button', { name: 'Search events' }));

    await waitFor(() =>
      expect(searchEvents).toHaveBeenCalledWith(
        expect.objectContaining({
          startDate: new Date('2027-01-02T18:30').toISOString(),
          minPrice: 25,
        }),
      ),
    );
  });

  it('clears an empty search and restores upcoming events', async () => {
    vi.mocked(searchEvents).mockResolvedValueOnce([]);
    render(<EventsPage />);
    await screen.findByRole('heading', { name: 'Jazz in the Park' });

    fireEvent.change(screen.getByLabelText('Event name'), {
      target: { value: 'No match' },
    });
    fireEvent.click(screen.getByRole('button', { name: 'Search events' }));
    expect(await screen.findByText('No events match those filters.')).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: 'Clear search' }));

    expect(await screen.findByRole('heading', { name: 'Jazz in the Park' })).toBeInTheDocument();
    expect(getEvents).toHaveBeenCalledTimes(2);
  });

  it('shows a booking confirmation before closing the dialog', async () => {
    render(<EventsPage />);
    await screen.findByRole('heading', { name: 'Jazz in the Park' });

    fireEvent.click(screen.getByRole('button', { name: 'Book tickets' }));
    const dialog = screen.getByRole('dialog', { name: 'Book Jazz in the Park' });
    fireEvent.change(screen.getByLabelText('Tickets'), { target: { value: '2' } });
    fireEvent.click(screen.getByRole('button', { name: 'Confirm booking' }));

    await waitFor(() => expect(bookTickets).toHaveBeenCalledWith('event-1', 2));
    expect(await screen.findByRole('status')).toHaveTextContent('Booking confirmed');
    expect(screen.getByRole('heading', { name: "You're booked" })).toBeInTheDocument();
    expect(screen.getByText('2 tickets')).toBeInTheDocument();
    expect(screen.getByText('$80.00')).toBeInTheDocument();
    expect(dialog).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: 'Done' }));
    expect(dialog).not.toBeInTheDocument();
  });
});
