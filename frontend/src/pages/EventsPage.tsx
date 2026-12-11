import { useEffect, useState, type FormEvent } from 'react';
import { bookTickets } from '../api/bookingsApi';
import { getEvents, searchEvents } from '../api/eventsApi';
import { BookingModal } from '../components/events/BookingModal';
import { EventCard } from '../components/events/EventCard';
import type { Event, EventFilters } from '../types/models';

const emptyFilters = {
  name: '',
  venue: '',
  category: '',
  startDate: '',
  endDate: '',
  minPrice: '',
  maxPrice: '',
};

export function EventsPage() {
  const [events, setEvents] = useState<Event[]>([]);
  const [selectedEvent, setSelectedEvent] = useState<Event | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [filters, setFilters] = useState(emptyFilters);

  async function loadEvents(): Promise<void> {
    setLoading(true);
    setError('');
    try {
      setEvents(await getEvents());
    } catch (loadError) {
      setError(loadError instanceof Error ? loadError.message : 'Unable to load events');
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    void loadEvents();
  }, []);

  function updateFilter(key: keyof typeof filters, value: string): void {
    setFilters((current) => ({ ...current, [key]: value }));
  }

  function clearSearch(): void {
    setFilters(emptyFilters);
    void loadEvents();
  }

  async function submitSearch(event: FormEvent<HTMLFormElement>): Promise<void> {
    event.preventDefault();
    const query: EventFilters = {};

    for (const key of ['name', 'venue', 'category'] as const) {
      const value = filters[key].trim();
      if (value) {
        query[key] = value;
      }
    }
    for (const key of ['startDate', 'endDate'] as const) {
      const value = filters[key];
      if (value) {
        query[key] = new Date(value).toISOString();
      }
    }
    for (const key of ['minPrice', 'maxPrice'] as const) {
      const value = filters[key];
      if (value !== '') {
        query[key] = Number(value);
      }
    }

    setLoading(true);
    setError('');
    try {
      setEvents(
        Object.keys(query).length === 0 ? await getEvents() : await searchEvents(query),
      );
    } catch (searchError) {
      setError(searchError instanceof Error ? searchError.message : 'Unable to search events');
    } finally {
      setLoading(false);
    }
  }

  async function confirmBooking(tickets: number): Promise<void> {
    if (!selectedEvent) {
      return;
    }
    await bookTickets(selectedEvent.id, tickets);
    await loadEvents();
  }

  return (
    <section className="page-section events-page">
      <header className="page-heading">
        <div>
          <h1>Upcoming events</h1>
          <p>Find live music, local favorites, and nights worth getting out for.</p>
        </div>
        {!loading && (
          <p className="result-count" aria-live="polite">
            {events.length} {events.length === 1 ? 'event' : 'events'}
          </p>
        )}
      </header>

      <form
        onSubmit={(event) => void submitSearch(event)}
        className="filter-panel"
        aria-busy={loading}
      >
        <div className="filter-panel__heading">
          <h2>Search events</h2>
          <button type="button" onClick={clearSearch} className="text-button">
            Clear search
          </button>
        </div>
        <div className="filter-grid">
          <label className="field">
            Event name
            <input
              name="name"
              autoComplete="off"
              value={filters.name}
              onChange={(event) => updateFilter('name', event.target.value)}
              placeholder="A band, a show..."
              className="field__control"
            />
          </label>
          <label className="field">
            Venue
            <input
              name="venue"
              autoComplete="off"
              value={filters.venue}
              onChange={(event) => updateFilter('venue', event.target.value)}
              placeholder="Neighborhood or venue"
              className="field__control"
            />
          </label>
          <label className="field">
            Category
            <input
              name="category"
              autoComplete="off"
              value={filters.category}
              onChange={(event) => updateFilter('category', event.target.value)}
              placeholder="Music, food, art..."
              className="field__control"
            />
          </label>
          <button type="submit" className="button button--primary filter-submit">
            Search events
          </button>
        </div>
        <details className="filter-advanced">
          <summary>Date and price filters</summary>
          <div className="filter-grid filter-grid--advanced">
            <label className="field">
              Starting after
              <input
                type="datetime-local"
                name="startDate"
                value={filters.startDate}
                onChange={(event) => updateFilter('startDate', event.target.value)}
                className="field__control"
              />
            </label>
            <label className="field">
              Ending before
              <input
                type="datetime-local"
                name="endDate"
                value={filters.endDate}
                onChange={(event) => updateFilter('endDate', event.target.value)}
                className="field__control"
              />
            </label>
            <label className="field">
              Minimum price
              <input
                type="number"
                min="0"
                name="minPrice"
                value={filters.minPrice}
                onChange={(event) => updateFilter('minPrice', event.target.value)}
                placeholder="$0"
                className="field__control"
              />
            </label>
            <label className="field">
              Maximum price
              <input
                type="number"
                min="0"
                name="maxPrice"
                value={filters.maxPrice}
                onChange={(event) => updateFilter('maxPrice', event.target.value)}
                placeholder="No limit"
                className="field__control"
              />
            </label>
          </div>
        </details>
      </form>

      {error && <p role="alert" className="notice notice--error">{error}</p>}
      {loading ? (
        <div className="event-skeleton-list" role="status" aria-label="Loading events">
          {[0, 1, 2].map((item) => (
            <div className="event-skeleton" key={item} aria-hidden="true">
              <span className="event-skeleton__date" />
              <span className="event-skeleton__details" />
              <span className="event-skeleton__price" />
              <span className="event-skeleton__action" />
            </div>
          ))}
        </div>
      ) : events.length === 0 ? (
        <div className="empty-state">
          <h2>No events match those filters.</h2>
          <p>Clear the search to see all upcoming events.</p>
        </div>
      ) : (
        <div className="event-list">
          {events.map((event) => (
            <EventCard key={event.id} event={event} onBook={setSelectedEvent} />
          ))}
        </div>
      )}

      {selectedEvent && (
        <BookingModal
          event={selectedEvent}
          onClose={() => setSelectedEvent(null)}
          onConfirm={confirmBooking}
        />
      )}
    </section>
  );
}
