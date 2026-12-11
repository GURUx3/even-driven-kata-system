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
    if (!window.confirm(`Delete "${event.name}"? This cannot be undone.`)) {
      return;
    }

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
        <label className="field">
          {prefix}Event code
          <input
            required
            aria-label={prefix ? `${prefix}event code` : undefined}
            value={value.eventCode}
            onChange={(event) => update('eventCode', event.target.value)}
            placeholder="e.g. GATHER-01"
            className="field__control"
          />
        </label>
        <label className="field">
          {prefix}Event name
          <input
            required
            aria-label={prefix ? `${prefix}event name` : undefined}
            value={value.name}
            onChange={(event) => update('name', event.target.value)}
            placeholder="Give the event a name"
            className="field__control"
          />
        </label>
        <label className="field">
          {prefix}Venue
          <input
            required
            aria-label={prefix ? `${prefix}venue` : undefined}
            value={value.venue}
            onChange={(event) => update('venue', event.target.value)}
            placeholder="Where is it happening?"
            className="field__control"
          />
        </label>
        <label className="field">
          {prefix}Category
          <input
            required
            value={value.category}
            onChange={(event) => update('category', event.target.value)}
            placeholder="concert, theatre..."
            className="field__control"
          />
        </label>
        <label className="field">
          {prefix}Date and time
          <input
            type="datetime-local"
            required
            value={value.dateTime}
            onChange={(event) => update('dateTime', event.target.value)}
            className="field__control"
          />
        </label>
        <label className="field">
          {prefix}Ticket price
          <input
            type="number"
            min="0"
            step="0.01"
            required
            value={value.ticketPrice}
            onChange={(event) => update('ticketPrice', Number(event.target.value))}
            placeholder="0.00"
            className="field__control"
          />
        </label>
        <label className="field">
          {prefix}Seats available
          <input
            type="number"
            min="0"
            step="1"
            required
            value={value.seatsAvailable}
            onChange={(event) => update('seatsAvailable', Number(event.target.value))}
            placeholder="0"
            className="field__control"
          />
        </label>
      </>
    );
  }

  return (
    <section className="page-section admin-page">
      <header className="page-heading">
        <div>
          <h1>Manage events</h1>
          <p>Create an event, keep its details current, and make room for more guests.</p>
        </div>
      </header>

      {error && <p role="alert" className="notice notice--error">{error}</p>}

      <form
        onSubmit={(event) => void submitCreate(event)}
        className="admin-panel"
      >
        <div className="panel-heading">
          <div>
            <h2>Create an event</h2>
          </div>
          <p>Fields marked by the browser are required</p>
        </div>
        <div className="admin-form-grid">
          {renderEventFields(newEvent, updateCreateField)}
        </div>
        <div className="admin-panel__footer">
          <p>Your event will appear in the upcoming events list.</p>
          <button type="submit" className="button button--primary">
            Create event
          </button>
        </div>
      </form>

      <section className="admin-events" aria-labelledby="admin-events-title">
        <div className="section-heading">
          <div>
            <h2 id="admin-events-title">Your events</h2>
          </div>
          {!loading && (
            <span className="result-count">
              {events.length} {events.length === 1 ? 'event' : 'events'}
            </span>
          )}
        </div>
        {loading ? (
          <div className="event-skeleton-list" role="status" aria-label="Loading events">
            {[0, 1, 2].map((item) => (
              <div className="booking-skeleton" key={item} aria-hidden="true">
                <span />
                <span />
                <span />
              </div>
            ))}
          </div>
        ) : events.length === 0 ? (
          <div className="empty-state">
            <h2>No upcoming events to manage.</h2>
            <p>Create one above and it will appear here.</p>
          </div>
        ) : (
          <div className="admin-event-list">
            {events.map((event) => (
              <article key={event.id} className="admin-event-card">
                <div className="admin-event-card__head">
                  <div className="admin-event-card__identity">
                    <span>{event.eventCode}</span>
                    <h3>{event.name}</h3>
                    <p>{event.venue}</p>
                    <p>{event.seatsAvailable} seats available</p>
                  </div>
                  <div className="admin-event-card__actions">
                    <button
                      type="button"
                      onClick={() => {
                        setEditing(event);
                        setEditEvent(toInput(event));
                      }}
                      className="button button--quiet"
                    >
                      Edit {event.name}
                    </button>
                    <button
                      type="button"
                      onClick={() => void removeEvent(event)}
                      className="button button--danger"
                    >
                      Delete {event.name}
                    </button>
                  </div>
                </div>

                {editing?.id === event.id && (
                  <form
                    onSubmit={(formEvent) => void submitUpdate(formEvent)}
                    className="admin-edit-form"
                  >
                    {renderEventFields(editEvent, updateEditField, 'Edit ')}
                    <div className="admin-edit-form__actions">
                      <button type="submit" className="button button--primary">
                        Save event changes
                      </button>
                      <button
                        type="button"
                        onClick={() => setEditing(null)}
                        className="button button--quiet"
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
                  className="seat-form"
                >
                  <label className="field">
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
                      className="field__control"
                    />
                  </label>
                  <button type="submit" className="button button--quiet">
                    Add seats to {event.name}
                  </button>
                </form>
              </article>
            ))}
          </div>
        )}
      </section>
    </section>
  );
}
