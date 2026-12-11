import { useEffect, useState } from 'react';
import { cancelBooking, getMyBookings } from '../api/bookingsApi';
import type { Booking } from '../types/models';

export function MyBookingsPage() {
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  async function loadBookings(): Promise<void> {
    setLoading(true);
    setError('');
    try {
      setBookings(await getMyBookings());
    } catch (loadError) {
      setError(loadError instanceof Error ? loadError.message : 'Unable to load bookings');
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    void loadBookings();
  }, []);

  async function cancel(id: string): Promise<void> {
    const booking = bookings.find((item) => item.id === id);
    if (!booking) {
      setError('Unable to find that booking. Refresh the page and try again.');
      return;
    }

    if (!window.confirm(`Cancel your booking for "${booking.event.name}"? This cannot be undone.`)) {
      return;
    }

    setError('');
    try {
      await cancelBooking(booking.id);
      await loadBookings();
    } catch (cancelError) {
      setError(cancelError instanceof Error ? cancelError.message : 'Unable to cancel booking');
    }
  }

  return (
    <section className="page-section bookings-page">
      <header className="page-heading">
        <div>
          <h1>My bookings</h1>
          <p>All the details for the events you&apos;re looking forward to.</p>
        </div>
        {!loading && (
          <p className="result-count" aria-live="polite">
            {bookings.length} {bookings.length === 1 ? 'booking' : 'bookings'}
          </p>
        )}
      </header>
      {error && <p role="alert" className="notice notice--error">{error}</p>}
      {loading ? (
        <div className="event-skeleton-list" role="status" aria-label="Loading bookings">
          {[0, 1, 2].map((item) => (
            <div className="booking-skeleton" key={item} aria-hidden="true">
              <span />
              <span />
              <span />
            </div>
          ))}
        </div>
      ) : bookings.length === 0 ? (
        <div className="empty-state">
          <h2>You don’t have any bookings yet.</h2>
          <p>Choose an upcoming event and your tickets will be saved here.</p>
        </div>
      ) : (
        <div className="booking-list">
          {bookings.map((booking) => {
            const eventStarted = new Date(booking.event.dateTime).getTime() <= Date.now();
            const canCancel = booking.status === 'confirmed' && !eventStarted;

            return (
              <article key={booking.id} className="booking-card">
                <div className="booking-card__event">
                  <div className="booking-card__heading">
                    <div>
                      <h2>{booking.event.name}</h2>
                    </div>
                    <span className={`booking-status booking-status--${booking.status}`}>
                      {booking.status}
                    </span>
                  </div>
                  <dl className="booking-card__facts">
                    <div>
                      <dt>Category</dt>
                      <dd>{booking.event.category}</dd>
                    </div>
                    <div>
                      <dt>When</dt>
                      <dd>
                        {new Intl.DateTimeFormat(undefined, {
                          dateStyle: 'medium',
                          timeStyle: 'short',
                        }).format(new Date(booking.event.dateTime))}
                      </dd>
                    </div>
                    <div>
                      <dt>Where</dt>
                      <dd>{booking.event.venue}</dd>
                    </div>
                    <div>
                      <dt>Tickets</dt>
                      <dd>{booking.tickets}</dd>
                    </div>
                    <div>
                      <dt>Total</dt>
                      <dd className="figure">
                        {new Intl.NumberFormat(undefined, {
                          style: 'currency',
                          currency: 'USD',
                        }).format(booking.totalPrice)}
                      </dd>
                    </div>
                  </dl>
                  {canCancel && (
                    <button
                      type="button"
                      onClick={() => void cancel(booking.id)}
                      className="button button--danger"
                    >
                      Cancel booking
                    </button>
                  )}
                </div>
              </article>
            );
          })}
        </div>
      )}
    </section>
  );
}
