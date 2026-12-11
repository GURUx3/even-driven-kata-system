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
    setError('');
    try {
      await cancelBooking(id);
      await loadBookings();
    } catch (cancelError) {
      setError(cancelError instanceof Error ? cancelError.message : 'Unable to cancel booking');
    }
  }

  return (
    <section className="space-y-6">
      <div>
        <p className="text-sm font-semibold uppercase tracking-wide text-indigo-600">Your tickets</p>
        <h1 className="mt-1 text-3xl font-bold text-slate-900">My bookings</h1>
      </div>
      {error && <p role="alert" className="rounded-lg bg-rose-50 p-3 text-sm text-rose-800">{error}</p>}
      {loading ? (
        <p role="status" className="text-sm text-slate-500">Loading bookings…</p>
      ) : bookings.length === 0 ? (
        <p className="rounded-xl border border-dashed border-slate-300 p-8 text-center text-slate-600">
          You don’t have any bookings yet.
        </p>
      ) : (
        <div className="space-y-4">
          {bookings.map((booking) => {
            const eventStarted = new Date(booking.event.dateTime).getTime() <= Date.now();
            const canCancel = booking.status === 'confirmed' && !eventStarted;

            return (
              <article
                key={booking.id}
                className="flex flex-col gap-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:flex-row sm:items-center sm:justify-between"
              >
                <div>
                  <h2 className="text-lg font-bold text-slate-900">{booking.event.name}</h2>
                  <p className="mt-1 text-sm text-slate-600">{booking.event.venue}</p>
                  <p className="mt-1 text-sm text-slate-500">
                    {booking.tickets} {booking.tickets === 1 ? 'ticket' : 'tickets'} ·{' '}
                    {new Intl.NumberFormat(undefined, {
                      style: 'currency',
                      currency: 'USD',
                    }).format(booking.totalPrice)}
                  </p>
                </div>
                <div className="flex items-center gap-3">
                  <span
                    className={`rounded-full px-3 py-1 text-xs font-semibold ${
                      booking.status === 'confirmed'
                        ? 'bg-emerald-50 text-emerald-700'
                        : 'bg-slate-100 text-slate-600'
                    }`}
                  >
                    {booking.status}
                  </span>
                  {canCancel && (
                    <button
                      type="button"
                      onClick={() => void cancel(booking.id)}
                      className="rounded-lg border border-rose-200 px-3 py-2 text-sm font-semibold text-rose-700 hover:bg-rose-50"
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
