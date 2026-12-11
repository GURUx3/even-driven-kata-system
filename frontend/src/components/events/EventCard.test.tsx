import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { EventCard } from './EventCard';
import type { Event } from '../../types/models';

function makeEvent(overrides: Partial<Event> = {}): Event {
  return {
    id: 'event-1',
    eventCode: 'SHOW-1',
    name: 'Evening Concert',
    venue: 'City Hall',
    category: 'concert',
    dateTime: new Date(Date.now() + 60 * 60 * 1000).toISOString(),
    ticketPrice: 75,
    seatsAvailable: 4,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
    ...overrides,
  };
}

describe('EventCard', () => {
  it('disables booking and shows a sold-out badge when no seats remain', () => {
    render(<EventCard event={makeEvent({ seatsAvailable: 0 })} onBook={vi.fn()} />);

    expect(screen.getByText('Sold Out')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Book tickets' })).toBeDisabled();
  });

  it('disables booking and shows an event-started badge for past events', () => {
    render(
      <EventCard
        event={makeEvent({ dateTime: new Date(Date.now() - 60_000).toISOString() })}
        onBook={vi.fn()}
      />,
    );

    expect(screen.getByText('Event Started')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Book tickets' })).toBeDisabled();
  });

  it('notifies the parent when a bookable event is selected', () => {
    const onBook = vi.fn();
    const event = makeEvent();
    render(<EventCard event={event} onBook={onBook} />);

    fireEvent.click(screen.getByRole('button', { name: 'Book tickets' }));

    expect(onBook).toHaveBeenCalledWith(event);
  });
});
