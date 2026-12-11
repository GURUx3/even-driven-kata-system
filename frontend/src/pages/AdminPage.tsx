import { useEffect, useState, type FormEvent } from 'react';
import { addSeats, createEvent, deleteEvent, getEvents, updateEvent } from '../api/eventsApi';
import type { Event, EventInput } from '../types/models';

const emptyEvent: EventInput = {
  eventCode: '',
  name: '',
  venue: '',
  category: '',
  dateTime: '',
  ticketPrice: 0,
  seatsAvailable: 0,
};

function toLocalDateTime(value: string): string {
  const date = new Date(value);
  return new Date(date.getTime() - date.getTimezoneOffset() * 60_000)
    .toISOString()
    .slice(0, 16);
}

function toInput(event: Event): EventInput {
  return {
    eventCode: event.eventCode,
    name: event.name,
    venue: event.venue,
    category: event.category,
    dateTime: toLocalDateTime(event.dateTime),
    ticketPrice: event.ticketPrice,
    seatsAvailable: event.seatsAvailable,
  };
}

export function AdminPage() {
  const [events, setEvents] = useState<Event[]>([]);
  const [newEvent, setNewEvent] = useState<EventInput>(emptyEvent);
  const [editing, setEditing] = useState<Event | null>(null);
  const [editEvent, setEditEvent] = useState<EventInput>(emptyEvent);
  const [seatCounts, setSeatCounts] = useState<Record<string, string>>({});
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);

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

  function updateCreateField<K extends keyof EventInput>(field: K, value: EventInput[K]): void {
    setNewEvent((current) => ({ ...current, [field]: value }));
  }

  function updateEditField<K extends keyof EventInput>(field: K, value: EventInput[K]): void {
    setEditEvent((current) => ({ ...current, [field]: value }));
  }

  function toPayload(value: EventInput): EventInput {
    return {
      ...value,
      eventCode: value.eventCode.trim(),
      name: value.name.trim(),
      venue: value.venue.trim(),
      category: value.category.trim(),
      dateTime: new Date(value.dateTime).toISOString(),
    };
  }

  async function submitCreate(formEvent: FormEvent<HTMLFormElement>): Promise<void> {
    formEvent.preventDefault();
    setError('');
    try {
      const created = await createEvent(toPayload(newEvent));
      setEvents((current) => [...current, created].sort(
        (left, right) => left.dateTime.localeCompare(right.dateTime),
      ));
      setNewEvent(emptyEvent);
    } catch (createError) {
      setError(createError instanceof Error ? createError.message : 'Unable to create event');
    }
  }

  async function submitUpdate(formEvent: FormEvent<HTMLFormElement>): Promise<void> {
    formEvent.preventDefault();
    if (!editing) {
      return;
    }
    setError('');
    try {
      const updated = await updateEvent(editing.id, toPayload(editEvent));
      setEvents((current) => current.map((event) => (event.id === updated.id ? updated : event)));
      setEditing(null);
    } catch (updateError) {
      setError(updateError instanceof Error ? updateError.message : 'Unable to update event');
    }
  }

  async function addEventSeats(event: Event): Promise<void> {
    const seats = Number(seatCounts[event.id]);
    if (!Number.isInteger(seats) || seats < 1) {
      setError('Enter a positive whole number of seats.');
      return;
    }
    setError('');
    try {
      const updated = await addSeats(event.id, seats);
      setEvents((current) => current.map((item) => (item.id === updated.id ? updated : item)));
      setSeatCounts((current) => ({ ...current, [event.id]: '' }));
    } catch (seatError) {
      setError(seatError instanceof Error ? seatError.message : 'Unable to add seats');
    }
  }

  async function removeEvent(event: Event): Promise<void> {
    setError('');
    try {
      await deleteEvent(event.id);
      setEvents((current) => current.filter((item) => item.id !== event.id));
    } catch (deleteError) {
      setError(deleteError instanceof Error ? deleteError.message : 'Unable to delete event');
    }
  }

  function renderEventFields(value: EventInput, update: typeof updateCreateField, prefix = '') {
    return (
      <>
        <label className="block text-sm font-medium text-slate-700">
          {prefix}Event code
          <input
            required
            aria-label={prefix ? `${prefix}event code` : undefined}
            value={value.eventCode}
            onChange={(event) => update('eventCode', event.target.value)}
            className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2"
          />
        </label>
        <label className="block text-sm font-medium text-slate-700">
          {prefix}Event name
          <input
            required
            aria-label={prefix ? `${prefix}event name` : undefined}
            value={value.name}
            onChange={(event) => update('name', event.target.value)}
            className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2"
          />
        </label>
        <label className="block text-sm font-medium text-slate-700">
          {prefix}Venue
          <input
            required
            aria-label={prefix ? `${prefix}venue` : undefined}
            value={value.venue}
            onChange={(event) => update('venue', event.target.value)}
            className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2"
          />
        </label>
        <label className="block text-sm font-medium text-slate-700">
          {prefix}Category
          <input
            required
            value={value.category}
            onChange={(event) => update('category', event.target.value)}
            className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2"
          />
        </label>
        <label className="block text-sm font-medium text-slate-700">
          {prefix}Date and time
          <input
            type="datetime-local"
            required
            value={value.dateTime}
            onChange={(event) => update('dateTime', event.target.value)}
            className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2"
          />
        </label>
        <label className="block text-sm font-medium text-slate-700">
          {prefix}Ticket price
          <input
            type="number"
            min="0"
            step="0.01"
            required
            value={value.ticketPrice}
            onChange={(event) => update('ticketPrice', Number(event.target.value))}
            className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2"
          />
        </label>
        <label className="block text-sm font-medium text-slate-700">
          {prefix}Seats available
          <input
            type="number"
            min="0"
            step="1"
            required
            value={value.seatsAvailable}
            onChange={(event) => update('seatsAvailable', Number(event.target.value))}
            className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2"
          />
        </label>
      </>
    );
  }

  return (
    <section className="space-y-8">
      <div>
        <p className="text-sm font-semibold uppercase tracking-wide text-indigo-600">Organizer tools</p>
        <h1 className="mt-1 text-3xl font-bold text-slate-900">Manage events</h1>
      </div>

      {error && <p role="alert" className="rounded-lg bg-rose-50 p-3 text-sm text-rose-800">{error}</p>}

      <form
        onSubmit={(event) => void submitCreate(event)}
        className="grid gap-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:grid-cols-2 lg:grid-cols-3"
      >
        <h2 className="text-xl font-bold text-slate-900 sm:col-span-2 lg:col-span-3">Create an event</h2>
        {renderEventFields(newEvent, updateCreateField)}
        <button
          type="submit"
          className="rounded-lg bg-indigo-600 px-4 py-2.5 font-semibold text-white hover:bg-indigo-700 sm:col-span-2 lg:col-span-3"
        >
          Create event
        </button>
      </form>

      <section className="space-y-4">
        <h2 className="text-xl font-bold text-slate-900">Your events</h2>
        {loading ? (
          <p role="status" className="text-sm text-slate-500">Loading events…</p>
        ) : events.length === 0 ? (
          <p className="rounded-xl border border-dashed border-slate-300 p-6 text-slate-600">
            No upcoming events to manage.
          </p>
        ) : (
          events.map((event) => (
            <article key={event.id} className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
              <div className="flex flex-wrap items-start justify-between gap-4">
                <div>
                  <p className="text-xs font-semibold uppercase text-indigo-600">{event.eventCode}</p>
                  <h3 className="mt-1 text-lg font-bold text-slate-900">{event.name}</h3>
                  <p className="mt-1 text-sm text-slate-500">
                    {event.venue} · {event.seatsAvailable} seats
                  </p>
                </div>
                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      setEditing(event);
                      setEditEvent(toInput(event));
                    }}
                    className="rounded-lg border border-slate-300 px-3 py-2 text-sm font-semibold text-slate-700"
                  >
                    Edit {event.name}
                  </button>
                  <button
                    type="button"
                    onClick={() => void removeEvent(event)}
                    className="rounded-lg border border-rose-200 px-3 py-2 text-sm font-semibold text-rose-700"
                  >
                    Delete {event.name}
                  </button>
                </div>
              </div>

              {editing?.id === event.id && (
                <form
                  onSubmit={(formEvent) => void submitUpdate(formEvent)}
                  className="mt-5 grid gap-4 border-t border-slate-100 pt-5 sm:grid-cols-2 lg:grid-cols-3"
                >
                  {renderEventFields(editEvent, updateEditField, 'Edit ')}
                  <div className="flex gap-2 sm:col-span-2 lg:col-span-3">
                    <button
                      type="submit"
                      className="rounded-lg bg-indigo-600 px-4 py-2 font-semibold text-white"
                    >
                      Save event changes
                    </button>
                    <button
                      type="button"
                      onClick={() => setEditing(null)}
                      className="rounded-lg px-4 py-2 text-slate-600"
                    >
                      Discard changes
                    </button>
                  </div>
                </form>
              )}

              <form
                onSubmit={(formEvent) => {
                  formEvent.preventDefault();
                  void addEventSeats(event);
                }}
                className="mt-5 flex flex-wrap items-end gap-3 border-t border-slate-100 pt-5"
              >
                <label className="text-sm font-medium text-slate-700">
                  Seats to add to {event.name}
                  <input
                    type="number"
                    min="1"
                    step="1"
                    value={seatCounts[event.id] ?? ''}
                    onChange={(inputEvent) =>
                      setSeatCounts((current) => ({
                        ...current,
                        [event.id]: inputEvent.target.value,
                      }))
                    }
                    className="mt-1 block w-40 rounded-lg border border-slate-300 px-3 py-2"
                  />
                </label>
                <button
                  type="submit"
                  className="rounded-lg border border-indigo-200 px-4 py-2 font-semibold text-indigo-700"
                >
                  Add seats to {event.name}
                </button>
              </form>
            </article>
          ))
        )}
      </section>
    </section>
  );
}
