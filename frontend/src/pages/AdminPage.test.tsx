import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { AdminPage } from './AdminPage';
import { addSeats, createEvent, deleteEvent, getEvents, updateEvent } from '../api/eventsApi';
import type { Event } from '../types/models';

vi.mock('../api/eventsApi', () => ({
  addSeats: vi.fn(),
  createEvent: vi.fn(),
  deleteEvent: vi.fn(),
  getEvents: vi.fn(),
  updateEvent: vi.fn(),
}));

const event: Event = {
  id: 'event-1',
  eventCode: 'JAZZ-1',
  name: 'Jazz Night',
  venue: 'City Hall',
  category: 'concert',
  dateTime: new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString(),
  ticketPrice: 75,
  seatsAvailable: 20,
  createdAt: new Date().toISOString(),
  updatedAt: new Date().toISOString(),
};

describe('AdminPage', () => {
  beforeEach(() => {
    vi.stubGlobal('confirm', vi.fn().mockReturnValue(true));
    vi.mocked(getEvents).mockResolvedValue([event]);
    vi.mocked(createEvent).mockResolvedValue(event);
    vi.mocked(updateEvent).mockResolvedValue({ ...event, name: 'Updated Jazz Night' });
    vi.mocked(addSeats).mockResolvedValue({
      ...event,
      name: 'Updated Jazz Night',
      seatsAvailable: 30,
    });
    vi.mocked(deleteEvent).mockResolvedValue();
  });

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it('creates a new event from validated form values', async () => {
    render(<AdminPage />);

    await screen.findByText('Jazz Night');
    fireEvent.change(screen.getByLabelText('Event code'), { target: { value: 'NEW-1' } });
    fireEvent.change(screen.getByLabelText('Event name'), { target: { value: 'New Show' } });
    fireEvent.change(screen.getByLabelText('Venue'), { target: { value: 'Arena' } });
    fireEvent.change(screen.getByLabelText('Category'), { target: { value: 'concert' } });
    fireEvent.change(screen.getByLabelText('Date and time'), {
      target: { value: '2027-01-03T10:00' },
    });
    fireEvent.change(screen.getByLabelText('Ticket price'), { target: { value: '35' } });
    fireEvent.change(screen.getByLabelText('Seats available'), { target: { value: '50' } });
    fireEvent.click(screen.getByRole('button', { name: 'Create event' }));

    await waitFor(() =>
      expect(createEvent).toHaveBeenCalledWith(
        expect.objectContaining({
          eventCode: 'NEW-1',
          name: 'New Show',
          ticketPrice: 35,
          seatsAvailable: 50,
        }),
      ),
    );
  });

  it('supports event edits, seat additions, and deletion', async () => {
    render(<AdminPage />);
    await screen.findByText('Jazz Night');

    fireEvent.click(screen.getByRole('button', { name: 'Edit Jazz Night' }));
    fireEvent.change(screen.getByLabelText('Edit event name'), {
      target: { value: 'Updated Jazz Night' },
    });
    fireEvent.click(screen.getByRole('button', { name: 'Save event changes' }));
    await waitFor(() => expect(updateEvent).toHaveBeenCalledWith('event-1', expect.any(Object)));

    fireEvent.change(screen.getByLabelText('Seats to add to Updated Jazz Night'), {
      target: { value: '10' },
    });
    fireEvent.click(screen.getByRole('button', { name: 'Add seats to Updated Jazz Night' }));
    await waitFor(() => expect(addSeats).toHaveBeenCalledWith('event-1', 10));

    fireEvent.click(screen.getByRole('button', { name: 'Delete Updated Jazz Night' }));
    expect(window.confirm).toHaveBeenCalledWith(
      'Delete "Updated Jazz Night"? This cannot be undone.',
    );
    await waitFor(() => expect(deleteEvent).toHaveBeenCalledWith('event-1'));
  });
});
