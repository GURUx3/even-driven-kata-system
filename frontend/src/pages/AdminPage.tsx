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
        <label className="block text-xs font-bold text-[#655d6e]">
          {prefix}Event code
          <input
            required
            aria-label={prefix ? `${prefix}event code` : undefined}
            value={value.eventCode}
            onChange={(event) => update('eventCode', event.target.value)}
            placeholder="e.g. GATHER-01"
            className="mt-2 w-full rounded-xl border border-[#ded8d0] bg-[#fbfaf7] px-3.5 py-2.5 text-sm font-medium text-[#292438] placeholder:font-normal placeholder:text-[#aaa3ad] focus:border-[#c15a3e] focus:outline-none focus:ring-4 focus:ring-[#c15a3e]/10"
          />
        </label>
        <label className="block text-xs font-bold text-[#655d6e]">
          {prefix}Event name
          <input
            required
            aria-label={prefix ? `${prefix}event name` : undefined}
            value={value.name}
            onChange={(event) => update('name', event.target.value)}
            placeholder="Give the event a name"
            className="mt-2 w-full rounded-xl border border-[#ded8d0] bg-[#fbfaf7] px-3.5 py-2.5 text-sm font-medium text-[#292438] placeholder:font-normal placeholder:text-[#aaa3ad] focus:border-[#c15a3e] focus:outline-none focus:ring-4 focus:ring-[#c15a3e]/10"
          />
        </label>
        <label className="block text-xs font-bold text-[#655d6e]">
          {prefix}Venue
          <input
            required
            aria-label={prefix ? `${prefix}venue` : undefined}
            value={value.venue}
            onChange={(event) => update('venue', event.target.value)}
            placeholder="Where is it happening?"
            className="mt-2 w-full rounded-xl border border-[#ded8d0] bg-[#fbfaf7] px-3.5 py-2.5 text-sm font-medium text-[#292438] placeholder:font-normal placeholder:text-[#aaa3ad] focus:border-[#c15a3e] focus:outline-none focus:ring-4 focus:ring-[#c15a3e]/10"
          />
        </label>
        <label className="block text-xs font-bold text-[#655d6e]">
          {prefix}Category
          <input
            required
            value={value.category}
            onChange={(event) => update('category', event.target.value)}
            placeholder="concert, theatre..."
            className="mt-2 w-full rounded-xl border border-[#ded8d0] bg-[#fbfaf7] px-3.5 py-2.5 text-sm font-medium text-[#292438] placeholder:font-normal placeholder:text-[#aaa3ad] focus:border-[#c15a3e] focus:outline-none focus:ring-4 focus:ring-[#c15a3e]/10"
          />
        </label>
        <label className="block text-xs font-bold text-[#655d6e]">
          {prefix}Date and time
          <input
            type="datetime-local"
            required
            value={value.dateTime}
            onChange={(event) => update('dateTime', event.target.value)}
            className="mt-2 w-full rounded-xl border border-[#ded8d0] bg-[#fbfaf7] px-3 py-2.5 text-sm font-medium text-[#292438] focus:border-[#c15a3e] focus:outline-none focus:ring-4 focus:ring-[#c15a3e]/10"
          />
        </label>
        <label className="block text-xs font-bold text-[#655d6e]">
          {prefix}Ticket price
          <input
            type="number"
            min="0"
            step="0.01"
            required
            value={value.ticketPrice}
            onChange={(event) => update('ticketPrice', Number(event.target.value))}
            placeholder="0.00"
            className="mt-2 w-full rounded-xl border border-[#ded8d0] bg-[#fbfaf7] px-3.5 py-2.5 text-sm font-medium text-[#292438] placeholder:font-normal placeholder:text-[#aaa3ad] focus:border-[#c15a3e] focus:outline-none focus:ring-4 focus:ring-[#c15a3e]/10"
          />
        </label>
        <label className="block text-xs font-bold text-[#655d6e]">
          {prefix}Seats available
          <input
            type="number"
            min="0"
            step="1"
            required
            value={value.seatsAvailable}
            onChange={(event) => update('seatsAvailable', Number(event.target.value))}
            placeholder="0"
            className="mt-2 w-full rounded-xl border border-[#ded8d0] bg-[#fbfaf7] px-3.5 py-2.5 text-sm font-medium text-[#292438] placeholder:font-normal placeholder:text-[#aaa3ad] focus:border-[#c15a3e] focus:outline-none focus:ring-4 focus:ring-[#c15a3e]/10"
          />
        </label>
      </>
    );
  }

  return (
    <section className="space-y-7 sm:space-y-9">
      <header className="relative isolate overflow-hidden rounded-[2rem] bg-[#292238] px-6 py-7 text-white shadow-[0_22px_55px_rgba(41,34,56,0.14)] sm:px-9 sm:py-9">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-12 -top-24 -z-10 size-64 rounded-full bg-[radial-gradient(circle_at_35%_40%,rgba(218,250,124,0.4),rgba(217,106,74,0.18)_42%,transparent_70%)]"
        />
        <p className="text-[0.68rem] font-bold uppercase tracking-[0.18em] text-[#dafa7c]">Organizer studio</p>
        <h1 className="mt-2 text-3xl font-semibold tracking-[-0.045em] sm:text-4xl">Manage events</h1>
        <p className="mt-2 max-w-xl text-sm leading-6 text-white/65 sm:text-base">
          Make something worth showing up for. Create an event, keep the details current, and make room for more guests.
        </p>
      </header>

      {error && <p role="alert" className="rounded-xl border border-[#f1c5ba] bg-[#fff2ee] px-4 py-3 text-sm text-[#a34331]">{error}</p>}

      <form
        onSubmit={(event) => void submitCreate(event)}
        className="rounded-[1.7rem] border border-[#e7e1d8] bg-[#fffefa] p-5 shadow-[0_5px_18px_rgba(41,34,56,0.04)] sm:p-7"
      >
        <div className="mb-5 flex flex-wrap items-end justify-between gap-3 border-b border-[#eee9e2] pb-4">
          <div>
            <p className="text-[0.65rem] font-bold uppercase tracking-[0.16em] text-[#a6533d]">Start with the details</p>
            <h2 className="mt-1 text-xl font-semibold tracking-[-0.03em] text-[#292438]">Create an event</h2>
          </div>
          <p className="text-xs font-medium text-[#8b8292]">Fields marked by the browser are required</p>
        </div>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {renderEventFields(newEvent, updateCreateField)}
        </div>
        <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-[#eee9e2] pt-5">
          <p className="text-xs text-[#8b8292]">Your event will appear in the upcoming events list.</p>
          <button
            type="submit"
            className="rounded-xl bg-[#d96a4a] px-5 py-3 text-sm font-bold text-white shadow-[0_7px_16px_rgba(217,106,74,0.18)] transition-[background-color,box-shadow,transform] duration-150 ease-out hover:bg-[#c85a3c] hover:shadow-[0_9px_20px_rgba(217,106,74,0.24)] active:scale-[0.96]"
          >
            Create event
          </button>
        </div>
      </form>

      <section className="space-y-4">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <p className="text-[0.65rem] font-bold uppercase tracking-[0.16em] text-[#a6533d]">Your lineup</p>
            <h2 className="mt-1 text-2xl font-semibold tracking-[-0.035em] text-[#292438]">Your events</h2>
          </div>
          {!loading && (
            <span className="rounded-full border border-[#e7e1d8] bg-[#fffefa] px-3 py-1.5 text-xs font-bold tabular-nums text-[#655d6e]">
              {events.length} {events.length === 1 ? 'event' : 'events'}
            </span>
          )}
        </div>
        {loading ? (
          <p role="status" className="rounded-2xl border border-[#e7e1d8] bg-[#fffefa] px-5 py-8 text-center text-sm font-medium text-[#827a89]">Loading your events…</p>
        ) : events.length === 0 ? (
          <div className="rounded-[1.6rem] border border-dashed border-[#d9d0c6] bg-[#fffefa]/70 px-6 py-9 text-center">
            <p className="text-base font-semibold text-[#292438]">No upcoming events to manage.</p>
            <p className="mt-1 text-sm text-[#827a89]">Create one above and it will appear here.</p>
          </div>
        ) : (
          events.map((event) => (
            <article key={event.id} className="overflow-hidden rounded-[1.6rem] border border-[#e7e1d8] bg-[#fffefa] shadow-[0_4px_14px_rgba(41,34,56,0.04)]">
              <div className="flex flex-wrap items-start justify-between gap-4 p-5 sm:p-6">
                <div className="min-w-0">
                  <p className="text-[0.65rem] font-bold uppercase tracking-[0.16em] text-[#a6533d]">{event.eventCode}</p>
                  <h3 className="mt-1 text-xl font-semibold tracking-[-0.035em] text-[#292438]">{event.name}</h3>
                  <p className="mt-2 text-sm text-[#827a89]">
                    {event.venue} <span aria-hidden="true">·</span> {event.seatsAvailable} seats
                  </p>
                </div>
                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      setEditing(event);
                      setEditEvent(toInput(event));
                    }}
                    className="rounded-xl border border-[#ded8d0] px-3.5 py-2.5 text-sm font-semibold text-[#655d6e] transition-[background-color,border-color,transform] duration-150 hover:border-[#cfc5b9] hover:bg-[#f8f6f1] active:scale-[0.96]"
                  >
                    Edit {event.name}
                  </button>
                  <button
                    type="button"
                    onClick={() => void removeEvent(event)}
                    className="rounded-xl border border-[#e4c4ba] px-3.5 py-2.5 text-sm font-semibold text-[#a34331] transition-[background-color,border-color,transform] duration-150 hover:border-[#d49d8c] hover:bg-[#fff2ee] active:scale-[0.96]"
                  >
                    Delete {event.name}
                  </button>
                </div>
              </div>

              {editing?.id === event.id && (
                <form
                  onSubmit={(formEvent) => void submitUpdate(formEvent)}
                  className="grid gap-4 border-t border-[#eee9e2] bg-[#fbfaf7] p-5 sm:grid-cols-2 sm:p-6 lg:grid-cols-3"
                >
                  {renderEventFields(editEvent, updateEditField, 'Edit ')}
                  <div className="flex flex-wrap gap-2 sm:col-span-2 lg:col-span-3">
                    <button
                      type="submit"
                      className="rounded-xl bg-[#292238] px-4 py-2.5 text-sm font-semibold text-white transition-[background-color,transform] duration-150 hover:bg-[#443653] active:scale-[0.96]"
                    >
                      Save event changes
                    </button>
                    <button
                      type="button"
                      onClick={() => setEditing(null)}
                      className="rounded-xl border border-[#ded8d0] px-4 py-2.5 text-sm font-semibold text-[#655d6e] transition-[background-color,transform] duration-150 hover:bg-white active:scale-[0.96]"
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
                className="flex flex-wrap items-end gap-3 border-t border-[#eee9e2] bg-[#fbfaf7] p-5 sm:px-6"
              >
                <label className="text-xs font-bold text-[#655d6e]">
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
                    className="mt-2 block w-40 rounded-xl border border-[#ded8d0] bg-white px-3.5 py-2.5 text-sm font-medium text-[#292438] focus:border-[#c15a3e] focus:outline-none focus:ring-4 focus:ring-[#c15a3e]/10"
                  />
                </label>
                <button
                  type="submit"
                  className="rounded-xl border border-[#d7c7bb] bg-white px-4 py-2.5 text-sm font-semibold text-[#8c4a35] transition-[background-color,border-color,transform] duration-150 hover:border-[#bb8d78] hover:bg-[#fff7f2] active:scale-[0.96]"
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
