import { useEffect, useState, type FormEvent } from 'react';
import { bookTickets } from '../api/bookingsApi';
import { getEvents, searchEvents } from '../api/eventsApi';
import { BookingModal } from '../components/events/BookingModal';
import { EventCard } from '../components/events/EventCard';
import type { Event, EventFilters } from '../types/models';

export function EventsPage() {
  const [events, setEvents] = useState<Event[]>([]);
  const [selectedEvent, setSelectedEvent] = useState<Event | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [filters, setFilters] = useState({
    name: '',
    venue: '',
    category: '',
    startDate: '',
    endDate: '',
    minPrice: '',
    maxPrice: '',
  });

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
    <section className="space-y-7">
      <div>
        <p className="text-sm font-semibold uppercase tracking-wide text-indigo-600">Find your next experience</p>
        <h1 className="mt-1 text-3xl font-bold text-slate-900">Upcoming events</h1>
      </div>

      <form
        onSubmit={(event) => void submitSearch(event)}
        className="grid gap-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:grid-cols-2 lg:grid-cols-4"
      >
        <label className="text-sm font-medium text-slate-700">
          Event name
          <input
            value={filters.name}
            onChange={(event) => updateFilter('name', event.target.value)}
            className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2"
          />
        </label>
        <label className="text-sm font-medium text-slate-700">
          Venue
          <input
            value={filters.venue}
            onChange={(event) => updateFilter('venue', event.target.value)}
            className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2"
          />
        </label>
        <label className="text-sm font-medium text-slate-700">
          Category
          <input
            value={filters.category}
            onChange={(event) => updateFilter('category', event.target.value)}
            className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2"
          />
        </label>
        <label className="text-sm font-medium text-slate-700">
          Starting after
          <input
            type="datetime-local"
            value={filters.startDate}
            onChange={(event) => updateFilter('startDate', event.target.value)}
            className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2"
          />
        </label>
        <label className="text-sm font-medium text-slate-700">
          Ending before
          <input
            type="datetime-local"
            value={filters.endDate}
            onChange={(event) => updateFilter('endDate', event.target.value)}
            className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2"
          />
        </label>
        <label className="text-sm font-medium text-slate-700">
          Minimum price
          <input
            type="number"
            min="0"
            value={filters.minPrice}
            onChange={(event) => updateFilter('minPrice', event.target.value)}
            className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2"
          />
        </label>
        <label className="text-sm font-medium text-slate-700">
          Maximum price
          <input
            type="number"
            min="0"
            value={filters.maxPrice}
            onChange={(event) => updateFilter('maxPrice', event.target.value)}
            className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2"
          />
        </label>
        <div className="flex items-end">
          <button
            type="submit"
            className="w-full rounded-lg bg-indigo-600 px-4 py-2.5 font-semibold text-white hover:bg-indigo-700"
          >
            Search events
          </button>
        </div>
      </form>

      {error && <p role="alert" className="rounded-lg bg-rose-50 p-3 text-sm text-rose-800">{error}</p>}
      {loading ? (
        <p role="status" className="text-sm text-slate-500">Loading events…</p>
      ) : events.length === 0 ? (
        <p className="rounded-xl border border-dashed border-slate-300 p-8 text-center text-slate-600">
          No events match those filters.
        </p>
      ) : (
        <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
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
