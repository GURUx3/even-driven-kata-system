import { useState, type FormEvent } from 'react';
import type { Event } from '../../types/models';

interface BookingModalProps {
  event: Event;
  onClose(): void;
  onConfirm(tickets: number): Promise<void>;
}

export function BookingModal({ event, onClose, onConfirm }: BookingModalProps) {
  const [tickets, setTickets] = useState('1');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [confirmed, setConfirmed] = useState(false);
  const ticketCount = Number(tickets);
  const total = new Intl.NumberFormat(undefined, {
    style: 'currency',
    currency: 'USD',
  }).format(event.ticketPrice * ticketCount);
  const date = new Intl.DateTimeFormat(undefined, {
    dateStyle: 'medium',
    timeStyle: 'short',
  }).format(new Date(event.dateTime));

  async function submit(eventObject: FormEvent<HTMLFormElement>): Promise<void> {
    eventObject.preventDefault();
    setError('');
    setSubmitting(true);

    try {
      await onConfirm(ticketCount);
      setConfirmed(true);
    } catch (submitError) {
      setError(submitError instanceof Error ? submitError.message : 'Booking failed');
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="dialog-backdrop">
      <section
        role="dialog"
        aria-modal="true"
        aria-labelledby="booking-title"
        className="booking-dialog"
      >
        {confirmed ? (
          <div className="booking-success">
            <div className="booking-success__topline">
              <span>Booking receipt</span>
              <span>{event.eventCode}</span>
            </div>
            <p className="booking-success__status" role="status">Booking confirmed</p>
            <div className="booking-success__content">
              <svg
                aria-hidden="true"
                viewBox="0 0 64 64"
                className="booking-success__mark"
              >
                <circle cx="32" cy="32" r="29" className="booking-success__ring" />
                <path d="m19 33 9 9 18-20" className="booking-success__check" />
              </svg>
              <h2 id="booking-title">You&apos;re booked</h2>
              <p className="booking-success__event">{event.name}</p>
              <p className="booking-success__details">{date}</p>
              <p className="booking-success__details">{event.venue}</p>
            </div>
            <dl className="booking-receipt">
              <div>
                <dt>Tickets</dt>
                <dd>{ticketCount} {ticketCount === 1 ? 'ticket' : 'tickets'}</dd>
              </div>
              <div>
                <dt>Total paid</dt>
                <dd className="figure">{total}</dd>
              </div>
            </dl>
            <button type="button" onClick={onClose} className="button button--primary booking-success__done">
              Done
            </button>
          </div>
        ) : (
          <>
            <header className="booking-dialog__header">
              <div>
                <h2 id="booking-title">Book {event.name}</h2>
                <p>{event.venue}</p>
                <p>{event.seatsAvailable} seats left</p>
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label="Close booking dialog"
                className="icon-button"
              >
                <svg aria-hidden="true" viewBox="0 0 20 20">
                  <path d="m5 5 10 10M15 5 5 15" />
                </svg>
              </button>
            </header>

            <form onSubmit={(formEvent) => void submit(formEvent)} className="booking-dialog__form">
              <label className="field booking-ticket-count">
                Tickets
                <input
                  type="number"
                  min="1"
                  max={event.seatsAvailable}
                  required
                  value={tickets}
                  onChange={(inputEvent) => setTickets(inputEvent.target.value)}
                  className="field__control"
                />
              </label>
              <div className="booking-price">
                <span>Price per ticket</span>
                <strong className="figure">
                  {new Intl.NumberFormat(undefined, {
                    style: 'currency',
                    currency: 'USD',
                  }).format(event.ticketPrice)}
                </strong>
              </div>

              {error && <p role="alert" className="notice notice--error">{error}</p>}

              <div className="booking-dialog__actions">
                <button type="button" onClick={onClose} className="button button--quiet">
                  Keep browsing
                </button>
                <button type="submit" disabled={submitting} className="button button--primary">
                  {submitting ? 'Booking…' : 'Confirm booking'}
                </button>
              </div>
            </form>
          </>
        )}
      </section>
    </div>
  );
}
