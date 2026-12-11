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
    <section className="space-y-7 sm:space-y-9">
      <header className="relative isolate overflow-hidden rounded-[2rem] border border-[#e7e1d8] bg-[#fffefa] px-6 py-7 shadow-[0_5px_18px_rgba(41,34,56,0.04)] sm:px-9 sm:py-9">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-14 -top-24 -z-10 size-64 rounded-full bg-[radial-gradient(circle_at_35%_40%,rgba(218,250,124,0.38),rgba(217,106,74,0.12)_43%,transparent_70%)]"
        />
        <p className="text-[0.68rem] font-bold uppercase tracking-[0.18em] text-[#a6533d]">Your plans</p>
        <h1 className="mt-2 text-3xl font-semibold tracking-[-0.045em] text-[#292438] sm:text-4xl">My bookings</h1>
        <p className="mt-2 max-w-xl text-sm leading-6 text-[#827a89] sm:text-base">
          Every ticket is a little promise to your future self. Here&apos;s what you&apos;re looking forward to.
        </p>
      </header>
      {error && <p role="alert" className="rounded-xl border border-[#f1c5ba] bg-[#fff2ee] px-4 py-3 text-sm text-[#a34331]">{error}</p>}
      {loading ? (
        <p role="status" className="rounded-2xl border border-[#e7e1d8] bg-[#fffefa] px-5 py-8 text-center text-sm font-medium text-[#827a89]">Finding your tickets…</p>
      ) : bookings.length === 0 ? (
        <div className="rounded-[1.6rem] border border-dashed border-[#d9d0c6] bg-[#fffefa]/70 px-6 py-10 text-center sm:px-10">
          <span className="mx-auto grid size-14 place-items-center rounded-2xl bg-[#f2e7dc] text-[#a6533d]">
            <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" className="size-7">
              <path d="M4 7.5h16v10H4zM8 7.5v10M16 7.5v10" stroke="currentColor" strokeWidth="1.7" />
              <path d="M10 12.5h4" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" />
            </svg>
          </span>
          <h2 className="mt-4 text-xl font-semibold tracking-[-0.03em] text-[#292438]">You don’t have any bookings yet.</h2>
          <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-[#827a89]">
            Pick an event that sounds like you and we&apos;ll keep your tickets right here.
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {bookings.map((booking) => {
            const eventStarted = new Date(booking.event.dateTime).getTime() <= Date.now();
            const canCancel = booking.status === 'confirmed' && !eventStarted;

            return (
              <article
                key={booking.id}
                className="grid overflow-hidden rounded-[1.6rem] border border-[#e7e1d8] bg-[#fffefa] shadow-[0_4px_14px_rgba(41,34,56,0.04)] transition-[border-color,box-shadow] duration-150 hover:border-[#d3c8bb] hover:shadow-[0_12px_30px_rgba(41,34,56,0.08)] md:grid-cols-[1fr_auto]"
              >
                <div className="p-5 sm:p-6">
                  <p className="text-[0.65rem] font-bold uppercase tracking-[0.16em] text-[#a6533d]">
                    {booking.event.category}
                  </p>
                  <h2 className="mt-1.5 text-xl font-semibold tracking-[-0.035em] text-[#292438]">
                    {booking.event.name}
                  </h2>
                  <div className="mt-3 flex flex-wrap gap-x-5 gap-y-2 text-sm text-[#827a89]">
                    <span>{booking.event.venue}</span>
                    <span>
                      {new Intl.DateTimeFormat(undefined, {
                        dateStyle: 'medium',
                        timeStyle: 'short',
                      }).format(new Date(booking.event.dateTime))}
                    </span>
                  </div>
                </div>
                <div className="flex flex-wrap items-center justify-between gap-4 border-t border-dashed border-[#ded8d0] bg-[#f8f6f1] p-5 sm:px-6 md:min-w-64 md:flex-col md:items-start md:justify-center md:border-l md:border-t-0">
                  <div>
                    <p className="text-[0.62rem] font-bold uppercase tracking-[0.15em] text-[#8b8292]">Your order</p>
                    <p className="mt-1 text-lg font-bold tabular-nums text-[#292438]">
                      {booking.tickets} {booking.tickets === 1 ? 'ticket' : 'tickets'}
                    </p>
                    <p className="text-sm font-semibold tabular-nums text-[#655d6e]">
                      {new Intl.NumberFormat(undefined, {
                        style: 'currency',
                        currency: 'USD',
                      }).format(booking.totalPrice)}
                    </p>
                  </div>
                  <div className="flex items-center gap-3">
                    <span
                      className={`rounded-full px-3 py-1.5 text-xs font-bold capitalize ${
                        booking.status === 'confirmed'
                          ? 'bg-[#e9f4d0] text-[#50672a]'
                          : 'bg-[#ece7f1] text-[#625273]'
                      }`}
                    >
                      {booking.status}
                    </span>
                    {canCancel && (
                      <button
                        type="button"
                        onClick={() => void cancel(booking.id)}
                        className="rounded-xl border border-[#e4c4ba] px-3 py-2 text-sm font-semibold text-[#a34331] transition-[background-color,border-color,transform] duration-150 hover:border-[#d49d8c] hover:bg-[#fff2ee] active:scale-[0.96]"
                      >
                        Cancel booking
                      </button>
                    )}
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </section>
  );
}
