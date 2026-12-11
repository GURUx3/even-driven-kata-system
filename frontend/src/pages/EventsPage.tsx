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
    <section className="space-y-7 sm:space-y-9">
      <header className="relative isolate overflow-hidden rounded-[2rem] bg-[#292238] px-6 py-8 text-white shadow-[0_22px_55px_rgba(41,34,56,0.14)] sm:px-10 sm:py-10 lg:px-12 lg:py-12">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-16 -top-28 -z-10 size-[24rem] rounded-full border border-white/10 bg-[radial-gradient(circle_at_38%_42%,rgba(218,250,124,0.4),rgba(217,106,74,0.2)_38%,transparent_70%)]"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-36 right-[21%] -z-10 size-80 rounded-full border border-white/10"
        />
        <div className="relative grid items-center gap-8 lg:grid-cols-[1fr_auto]">
          <div className="max-w-2xl">
            <p className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/5 px-3 py-1.5 text-[0.68rem] font-bold uppercase tracking-[0.16em] text-[#dafa7c]">
              <span className="size-1.5 rounded-full bg-[#dafa7c]" aria-hidden="true" />
              Find your next moment
            </p>
            <h1 className="mt-5 text-4xl font-semibold leading-[1.05] tracking-[-0.05em] sm:text-5xl lg:text-[3.6rem]">
              Upcoming events<span aria-hidden="true" className="text-[#dafa7c]">.</span>
            </h1>
            <p className="mt-4 max-w-xl text-sm leading-6 text-white/65 sm:text-base">
              Good plans start with one little spark. Find live music, local favorites, and nights worth getting out for.
            </p>
          </div>
          <div aria-hidden="true" className="relative hidden w-56 rotate-[5deg] sm:block lg:mr-3">
            <div className="absolute -left-7 top-4 size-28 rounded-full bg-[#d96a4a]/60 blur-2xl" />
            <div className="relative rounded-[1.4rem] border border-white/15 bg-white/[0.08] p-4 shadow-[0_20px_45px_rgba(0,0,0,0.15)] backdrop-blur-md">
              <div className="flex items-center justify-between border-b border-dashed border-white/20 pb-3">
                <span className="text-[0.62rem] font-bold uppercase tracking-[0.17em] text-white/55">Your next night out</span>
                <svg viewBox="0 0 24 24" fill="none" className="size-5 text-[#dafa7c]">
                  <path d="M4 7.5h16v10H4zM8 7.5v10M16 7.5v10" stroke="currentColor" strokeWidth="1.7" />
                  <path d="M10 12.5h4" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" />
                </svg>
              </div>
              <p className="mt-4 text-2xl font-semibold tracking-[-0.04em]">Out there.</p>
              <p className="mt-1 text-xs text-white/55">Your seat is waiting.</p>
              <div className="mt-5 flex gap-1.5">
                <span className="h-1 w-8 rounded-full bg-[#dafa7c]" />
                <span className="h-1 w-4 rounded-full bg-white/25" />
                <span className="h-1 w-4 rounded-full bg-white/25" />
              </div>
            </div>
          </div>
        </div>
      </header>

      <form
        onSubmit={(event) => void submitSearch(event)}
        className="rounded-[1.6rem] border border-[#e7e1d8] bg-[#fffefa] p-5 shadow-[0_5px_18px_rgba(41,34,56,0.04)] sm:p-6"
      >
        <div className="mb-5 flex flex-wrap items-end justify-between gap-2 border-b border-[#eee9e2] pb-4">
          <div>
            <p className="text-[0.65rem] font-bold uppercase tracking-[0.16em] text-[#a46a52]">Make it yours</p>
            <h2 className="mt-1 text-lg font-semibold tracking-[-0.025em] text-[#292438]">Find the right event</h2>
          </div>
          <p className="text-xs font-medium text-[#8b8292]">Search by the details that matter to you</p>
        </div>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <label className="block text-xs font-bold text-[#655d6e]">
            Event name
            <input
              value={filters.name}
              onChange={(event) => updateFilter('name', event.target.value)}
              placeholder="A band, a show..."
              className="mt-2 w-full rounded-xl border border-[#ded8d0] bg-[#fbfaf7] px-3.5 py-2.5 text-sm font-medium text-[#292438] placeholder:font-normal placeholder:text-[#aaa3ad] focus:border-[#c15a3e] focus:outline-none focus:ring-4 focus:ring-[#c15a3e]/10"
            />
          </label>
          <label className="block text-xs font-bold text-[#655d6e]">
            Venue
            <input
              value={filters.venue}
              onChange={(event) => updateFilter('venue', event.target.value)}
              placeholder="Neighborhood or venue"
              className="mt-2 w-full rounded-xl border border-[#ded8d0] bg-[#fbfaf7] px-3.5 py-2.5 text-sm font-medium text-[#292438] placeholder:font-normal placeholder:text-[#aaa3ad] focus:border-[#c15a3e] focus:outline-none focus:ring-4 focus:ring-[#c15a3e]/10"
            />
          </label>
          <label className="block text-xs font-bold text-[#655d6e]">
            Category
            <input
              value={filters.category}
              onChange={(event) => updateFilter('category', event.target.value)}
              placeholder="Music, food, art..."
              className="mt-2 w-full rounded-xl border border-[#ded8d0] bg-[#fbfaf7] px-3.5 py-2.5 text-sm font-medium text-[#292438] placeholder:font-normal placeholder:text-[#aaa3ad] focus:border-[#c15a3e] focus:outline-none focus:ring-4 focus:ring-[#c15a3e]/10"
            />
          </label>
          <label className="block text-xs font-bold text-[#655d6e]">
            Starting after
            <input
              type="datetime-local"
              value={filters.startDate}
              onChange={(event) => updateFilter('startDate', event.target.value)}
              className="mt-2 w-full rounded-xl border border-[#ded8d0] bg-[#fbfaf7] px-3 py-2.5 text-sm font-medium text-[#292438] focus:border-[#c15a3e] focus:outline-none focus:ring-4 focus:ring-[#c15a3e]/10"
            />
          </label>
          <label className="block text-xs font-bold text-[#655d6e]">
            Ending before
            <input
              type="datetime-local"
              value={filters.endDate}
              onChange={(event) => updateFilter('endDate', event.target.value)}
              className="mt-2 w-full rounded-xl border border-[#ded8d0] bg-[#fbfaf7] px-3 py-2.5 text-sm font-medium text-[#292438] focus:border-[#c15a3e] focus:outline-none focus:ring-4 focus:ring-[#c15a3e]/10"
            />
          </label>
          <label className="block text-xs font-bold text-[#655d6e]">
            Minimum price
            <input
              type="number"
              min="0"
              value={filters.minPrice}
              onChange={(event) => updateFilter('minPrice', event.target.value)}
              placeholder="$0"
              className="mt-2 w-full rounded-xl border border-[#ded8d0] bg-[#fbfaf7] px-3.5 py-2.5 text-sm font-medium text-[#292438] placeholder:font-normal placeholder:text-[#aaa3ad] focus:border-[#c15a3e] focus:outline-none focus:ring-4 focus:ring-[#c15a3e]/10"
            />
          </label>
          <label className="block text-xs font-bold text-[#655d6e]">
            Maximum price
            <input
              type="number"
              min="0"
              value={filters.maxPrice}
              onChange={(event) => updateFilter('maxPrice', event.target.value)}
              placeholder="No limit"
              className="mt-2 w-full rounded-xl border border-[#ded8d0] bg-[#fbfaf7] px-3.5 py-2.5 text-sm font-medium text-[#292438] placeholder:font-normal placeholder:text-[#aaa3ad] focus:border-[#c15a3e] focus:outline-none focus:ring-4 focus:ring-[#c15a3e]/10"
            />
          </label>
          <div className="flex items-end">
            <button
              type="submit"
              className="w-full rounded-xl bg-[#d96a4a] px-4 py-3 text-sm font-bold text-white shadow-[0_7px_16px_rgba(217,106,74,0.18)] transition-[background-color,box-shadow,transform] duration-150 ease-out hover:bg-[#c85a3c] hover:shadow-[0_9px_20px_rgba(217,106,74,0.24)] active:scale-[0.96]"
            >
              Search events
            </button>
          </div>
        </div>
      </form>

      {error && <p role="alert" className="rounded-xl border border-[#f1c5ba] bg-[#fff2ee] px-4 py-3 text-sm text-[#a34331]">{error}</p>}
      {loading ? (
        <p role="status" className="rounded-2xl border border-[#e7e1d8] bg-[#fffefa] px-5 py-8 text-center text-sm font-medium text-[#827a89]">Finding good things to do…</p>
      ) : events.length === 0 ? (
        <div className="rounded-[1.6rem] border border-dashed border-[#d9d0c6] bg-[#fffefa]/70 px-6 py-10 text-center sm:px-10">
          <span className="mx-auto grid size-14 place-items-center rounded-2xl bg-[#f2e7dc] text-[#a6533d]">
            <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" className="size-7">
              <path d="M4 7.5h16v10H4zM8 7.5v10M16 7.5v10" stroke="currentColor" strokeWidth="1.7" />
              <path d="M10 12.5h4" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" />
            </svg>
          </span>
          <h2 className="mt-4 text-xl font-semibold tracking-[-0.03em] text-[#292438]">No events match those filters.</h2>
          <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-[#827a89]">
            Try changing a few details, or check back soon. There&apos;s always another good night on the horizon.
          </p>
        </div>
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
