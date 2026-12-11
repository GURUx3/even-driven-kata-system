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
    <div className="fixed inset-0 z-40 flex items-center justify-center bg-[#211b2b]/65 p-4 backdrop-blur-sm">
      <section
        role="dialog"
        aria-modal="true"
        aria-labelledby="booking-title"
        className="w-full max-w-lg overflow-hidden rounded-[1.7rem] border border-white/60 bg-[#fffefa] shadow-[0_32px_90px_rgba(20,15,28,0.35)]"
      >
        <header className="relative isolate overflow-hidden bg-[#292238] px-6 py-6 text-white sm:px-8">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -right-10 -top-20 -z-10 size-48 rounded-full bg-[radial-gradient(circle_at_35%_40%,rgba(218,250,124,0.32),rgba(217,106,74,0.16)_45%,transparent_72%)]"
          />
          <div className="flex items-start justify-between gap-4">
            <div>
              <p className="text-[0.65rem] font-bold uppercase tracking-[0.18em] text-[#dafa7c]">
                Make it a night
              </p>
              <h2 id="booking-title" className="mt-2 text-2xl font-semibold leading-tight tracking-[-0.04em] sm:text-3xl">
                Book {event.name}
              </h2>
              <p className="mt-2 text-sm text-white/60">
                {event.venue} · {event.seatsAvailable} seats left
              </p>
            </div>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close booking dialog"
              className="grid size-9 shrink-0 place-items-center rounded-xl border border-white/15 bg-white/5 text-lg text-white/75 transition-[background-color,transform] duration-150 hover:bg-white/15 hover:text-white active:scale-[0.96]"
            >
              ×
            </button>
          </div>
        </header>

        <form onSubmit={(formEvent) => void submit(formEvent)} className="space-y-5 p-6 sm:p-8">
          <div className="flex flex-wrap items-end justify-between gap-3 rounded-2xl border border-[#eee9e2] bg-[#f8f6f1] p-4">
            <label className="block text-sm font-bold text-[#493f56]">
              Tickets
              <input
                type="number"
                min="1"
                max={event.seatsAvailable}
                required
                value={tickets}
                onChange={(inputEvent) => setTickets(inputEvent.target.value)}
                className="mt-2 block w-28 rounded-xl border border-[#ded8d0] bg-white px-3 py-2.5 text-center text-lg font-bold tabular-nums text-[#292438] focus:border-[#c15a3e] focus:outline-none focus:ring-4 focus:ring-[#c15a3e]/10"
              />
            </label>
            <div className="pb-1 text-right">
              <p className="text-xs font-semibold uppercase tracking-wide text-[#827a89]">Price per ticket</p>
              <p className="mt-1 text-lg font-bold tabular-nums text-[#292438]">
                {new Intl.NumberFormat(undefined, { style: 'currency', currency: 'USD' }).format(event.ticketPrice)}
              </p>
            </div>
          </div>

          {error && <p role="alert" className="rounded-xl border border-[#f1c5ba] bg-[#fff2ee] px-4 py-3 text-sm text-[#a34331]">{error}</p>}

          <div className="flex flex-col-reverse justify-end gap-3 sm:flex-row">
            <button
              type="button"
              onClick={onClose}
              className="rounded-xl border border-[#ded8d0] px-5 py-3 text-sm font-semibold text-[#655d6e] transition-[background-color,border-color,transform] duration-150 hover:border-[#cfc5b9] hover:bg-[#f8f6f1] active:scale-[0.96]"
            >
              Keep browsing
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="rounded-xl bg-[#d96a4a] px-5 py-3 text-sm font-bold text-white shadow-[0_7px_16px_rgba(217,106,74,0.18)] transition-[background-color,box-shadow,transform] duration-150 hover:bg-[#c85a3c] hover:shadow-[0_9px_20px_rgba(217,106,74,0.24)] active:scale-[0.96] disabled:cursor-wait disabled:opacity-60"
            >
              {submitting ? 'Booking…' : 'Confirm booking'}
            </button>
          </div>
        </form>
      </section>
    </div>
  );
}
