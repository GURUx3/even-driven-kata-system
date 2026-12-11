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
    <article className="group flex flex-col overflow-hidden rounded-[1.6rem] border border-[#e7e1d8] bg-[#fffefa] shadow-[0_3px_10px_rgba(41,34,56,0.04)] transition-[transform,box-shadow,border-color] duration-200 ease-out hover:-translate-y-1 hover:border-[#d3c8bb] hover:shadow-[0_20px_44px_rgba(41,34,56,0.12)]">
      <div className="relative isolate flex h-36 items-end overflow-hidden bg-[linear-gradient(125deg,#332747_0%,#514167_56%,#9d5a58_100%)] p-5 text-white">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-8 -top-20 -z-10 size-56 rounded-full border border-white/15 bg-[radial-gradient(circle_at_34%_38%,rgba(218,250,124,0.56),rgba(217,106,74,0.2)_37%,transparent_68%)]"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-16 right-16 -z-10 size-36 rounded-full border border-white/20"
        />
        <div className="relative flex w-full items-end justify-between gap-4">
          <div>
            <p className="text-[0.65rem] font-bold uppercase tracking-[0.2em] text-[#dafa7c]">
              Gather presents
            </p>
            <p className="mt-2 text-2xl font-semibold tracking-[-0.04em]">{event.category}</p>
          </div>
          <span className="max-w-32 rounded-full border border-white/20 bg-white/10 px-3 py-1.5 text-right text-[0.65rem] font-semibold tracking-wide text-white/85 backdrop-blur-sm">
            {event.eventCode}
          </span>
        </div>
      </div>

      <div className="flex flex-1 flex-col p-5 sm:p-6">
        <div className="flex items-start justify-between gap-3">
          <div>
            <h2 className="text-xl font-semibold leading-tight tracking-[-0.035em] text-[#292438]">
              {event.name}
            </h2>
          </div>
          {isStarted ? (
            <span className="shrink-0 rounded-full bg-[#ece7f1] px-3 py-1.5 text-[0.68rem] font-bold text-[#625273]">
              Event Started
            </span>
          ) : isSoldOut ? (
            <span className="shrink-0 rounded-full bg-[#fff0e9] px-3 py-1.5 text-[0.68rem] font-bold text-[#a34331]">
              Sold Out
            </span>
          ) : null}
        </div>

        <div className="mt-4 space-y-2.5 text-sm">
          <p className="flex items-center gap-2.5 text-[#655d6e]">
            <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" className="size-[1.05rem] shrink-0 text-[#9a6c58]">
              <path d="M19 10.1c0 5.2-7 11-7 11s-7-5.8-7-11a7 7 0 1 1 14 0Z" stroke="currentColor" strokeWidth="1.7" />
              <circle cx="12" cy="10" r="2.2" stroke="currentColor" strokeWidth="1.7" />
            </svg>
            <span>{event.venue}</span>
          </p>
          <p className="flex items-center gap-2.5 text-[#827a89]">
            <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" className="size-[1.05rem] shrink-0 text-[#9a6c58]">
              <rect x="4" y="5.5" width="16" height="15" rx="2.5" stroke="currentColor" strokeWidth="1.7" />
              <path d="M8 3.5v4M16 3.5v4M4 10h16" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" />
            </svg>
            <span>
              {new Intl.DateTimeFormat(undefined, {
                dateStyle: 'medium',
                timeStyle: 'short',
              }).format(new Date(event.dateTime))}
            </span>
          </p>
        </div>

        <div className="mt-6 flex items-end justify-between gap-3 border-t border-[#eee9e2] pt-4">
          <div>
            <p className="text-lg font-bold tabular-nums tracking-tight text-[#292438]">
              {new Intl.NumberFormat(undefined, {
                style: 'currency',
                currency: 'USD',
              }).format(event.ticketPrice)}
              <span className="ml-1 text-xs font-medium text-[#827a89]">/ ticket</span>
            </p>
            <p className="mt-1 text-xs font-medium text-[#827a89]">
              {event.seatsAvailable} {event.seatsAvailable === 1 ? 'seat' : 'seats'} left
            </p>
          </div>
        <button
          type="button"
          disabled={disabled}
          onClick={() => onBook(event)}
          className="rounded-xl bg-[#292238] px-4 py-2.5 text-sm font-semibold text-white transition-[background-color,box-shadow,transform] duration-150 ease-out hover:bg-[#443653] hover:shadow-[0_7px_16px_rgba(41,34,56,0.18)] active:scale-[0.96] disabled:cursor-not-allowed disabled:bg-[#d9d4db] disabled:text-[#736c7c] disabled:shadow-none disabled:active:scale-100"
        >
          Book tickets
        </button>
        </div>
      </div>
    </article>
  );
}
