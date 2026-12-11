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

  async function submit(eventObject: FormEvent<HTMLFormElement>): Promise<void> {
    eventObject.preventDefault();
    setError('');
    setSubmitting(true);

    try {
      await onConfirm(Number(tickets));
      onClose();
    } catch (submitError) {
      setError(submitError instanceof Error ? submitError.message : 'Booking failed');
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="fixed inset-0 z-20 flex items-center justify-center bg-slate-950/50 p-4">
      <section
        role="dialog"
        aria-modal="true"
        aria-labelledby="booking-title"
        className="w-full max-w-md rounded-2xl bg-white p-6 shadow-xl"
      >
        <div className="flex items-start justify-between gap-4">
          <div>
            <h2 id="booking-title" className="text-xl font-bold text-slate-900">
              Book {event.name}
            </h2>
            <p className="mt-1 text-sm text-slate-500">
              {event.seatsAvailable} seats available
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close booking dialog"
            className="rounded-lg px-2 py-1 text-slate-500 hover:bg-slate-100"
          >
            ×
          </button>
        </div>

        <form onSubmit={(formEvent) => void submit(formEvent)} className="mt-6 space-y-4">
          <label className="block text-sm font-medium text-slate-700">
            Tickets
            <input
              type="number"
              min="1"
              max={event.seatsAvailable}
              required
              value={tickets}
              onChange={(inputEvent) => setTickets(inputEvent.target.value)}
              className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2"
            />
          </label>

          {error && <p role="alert" className="text-sm text-rose-700">{error}</p>}

          <div className="flex justify-end gap-3">
            <button type="button" onClick={onClose} className="rounded-lg px-4 py-2 text-slate-700">
              Close
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="rounded-lg bg-indigo-600 px-4 py-2 font-semibold text-white disabled:opacity-60"
            >
              {submitting ? 'Booking…' : 'Confirm booking'}
            </button>
          </div>
        </form>
      </section>
    </div>
  );
}
