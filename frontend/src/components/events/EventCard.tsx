import type { Event } from '../../types/models';

interface EventCardProps {
  event: Event;
  onBook(event: Event): void;
}

export function EventCard({ event, onBook }: EventCardProps) {
  const isStarted = new Date(event.dateTime).getTime() <= Date.now();
  const isSoldOut = event.seatsAvailable === 0;
  const disabled = isStarted || isSoldOut;
  const date = new Date(event.dateTime);
  const weekday = new Intl.DateTimeFormat(undefined, { weekday: 'short' }).format(date);
  const day = new Intl.DateTimeFormat(undefined, { day: '2-digit' }).format(date);
  const month = new Intl.DateTimeFormat(undefined, { month: 'short' }).format(date);
  const time = new Intl.DateTimeFormat(undefined, {
    hour: 'numeric',
    minute: '2-digit',
  }).format(date);
  const price = new Intl.NumberFormat(undefined, {
    style: 'currency',
    currency: 'USD',
  }).format(event.ticketPrice);

  return (
    <article className="event-row">
      <time className="event-date" dateTime={event.dateTime}>
        <span className="event-date__weekday">{weekday}</span>
        <strong className="event-date__day">{day}</strong>
        <span className="event-date__month">{month}</span>
        <span className="event-date__time">{time}</span>
      </time>

      <div className="event-row__main">
        <div className="event-row__heading">
          <h2>{event.name}</h2>
          {isStarted ? (
            <span className="event-state" role="status">Event Started</span>
          ) : isSoldOut ? (
            <span className="event-state event-state--sold-out" role="status">Sold Out</span>
          ) : null}
        </div>
        <dl className="event-facts">
          <div>
            <dt>Category</dt>
            <dd>{event.category}</dd>
          </div>
          <div>
            <dt>Venue</dt>
            <dd>{event.venue}</dd>
          </div>
          <div>
            <dt>Event code</dt>
            <dd>{event.eventCode}</dd>
          </div>
        </dl>
      </div>

      <div className="event-row__availability">
        <span>Seats left</span>
        <strong className="figure">{event.seatsAvailable}</strong>
      </div>

      <div className="event-row__price">
        <span>Ticket price</span>
        <strong className="figure">{price}</strong>
      </div>

      <button
        type="button"
        disabled={disabled}
        onClick={() => onBook(event)}
        className="button button--primary event-row__book"
      >
        Book tickets
      </button>
    </article>
  );
}
