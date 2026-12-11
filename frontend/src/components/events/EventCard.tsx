import type { Event } from '../../types/models';

interface EventCardProps {
  event: Event;
  onBook(event: Event): void;
}

export function EventCard({ event, onBook }: EventCardProps) {
  const isStarted = new Date(event.dateTime).getTime() <= Date.now();
  const isSoldOut = event.seatsAvailable === 0;
  const disabled = isStarted || isSoldOut;

  return (
    <article className="flex flex-col rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wide text-indigo-600">
            {event.category}
          </p>
          <h2 className="mt-1 text-lg font-bold text-slate-900">{event.name}</h2>
        </div>
        {isStarted ? (
          <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-semibold text-slate-600">
            Event Started
          </span>
        ) : isSoldOut ? (
          <span className="rounded-full bg-rose-50 px-3 py-1 text-xs font-semibold text-rose-700">
            Sold Out
          </span>
        ) : null}
      </div>

      <p className="mt-4 text-sm text-slate-600">{event.venue}</p>
      <p className="mt-1 text-sm text-slate-500">
        {new Intl.DateTimeFormat(undefined, {
          dateStyle: 'medium',
          timeStyle: 'short',
        }).format(new Date(event.dateTime))}
      </p>

      <div className="mt-auto flex items-end justify-between pt-6">
        <div>
          <p className="text-xl font-bold text-slate-900">
            {new Intl.NumberFormat(undefined, {
              style: 'currency',
              currency: 'USD',
            }).format(event.ticketPrice)}
          </p>
          <p className="text-xs text-slate-500">{event.seatsAvailable} seats available</p>
        </div>
        <button
          type="button"
          disabled={disabled}
          onClick={() => onBook(event)}
          className="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-semibold text-white transition hover:bg-indigo-700 disabled:cursor-not-allowed disabled:bg-slate-300"
        >
          Book tickets
        </button>
      </div>
    </article>
  );
}
