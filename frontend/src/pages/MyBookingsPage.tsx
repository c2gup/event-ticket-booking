import { useCallback, useEffect, useRef, useState } from 'react';
import {
  AlertCircle,
  ArrowLeft,
  CheckCircle2,
  LogIn,
  Ticket,
  X,
} from 'lucide-react';
import { Link } from 'react-router-dom';
import { parseApiError } from '../api/api-error';
import { getMyBookings } from '../api/bookings.api';
import { getUpcomingEvents } from '../api/events.api';
import { BookableEventCard } from '../components/bookings/BookableEventCard';
import { BookingCard } from '../components/bookings/BookingCard';
import {
  CancelBookingModal,
  TicketPassModal,
} from '../components/bookings/BookingModals';
import { BookingsMetrics } from '../components/bookings/BookingsMetrics';
import { useAuth } from '../hooks/useAuth';
import type {
  Booking,
  BookingStatus,
  EventItem,
  PopulatedBooking,
} from '../types';

type StatusFilter = 'all' | BookingStatus;

export function MyBookingsPage() {
  const { user, isAuthenticated } = useAuth();

  const [bookings, setBookings] = useState<PopulatedBooking[]>([]);
  const [upcomingEvents, setUpcomingEvents] = useState<EventItem[]>([]);
  const [statusFilter, setStatusFilter] = useState<StatusFilter>('all');
  const [nowMs, setNowMs] = useState(() => Date.now());

  const [isLoading, setIsLoading] = useState(Boolean(isAuthenticated && user));
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const [ticketModalBooking, setTicketModalBooking] =
    useState<PopulatedBooking | null>(null);
  const [cancelModalBooking, setCancelModalBooking] =
    useState<PopulatedBooking | null>(null);

  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const toastTimerRef = useRef<number | null>(null);

  const showToast = useCallback((msg: string) => {
    setToastMessage(msg);
    if (toastTimerRef.current !== null) {
      window.clearTimeout(toastTimerRef.current);
    }
    toastTimerRef.current = window.setTimeout(() => {
      setToastMessage(null);
    }, 3500);
  }, []);

  const refreshData = useCallback(async () => {
    try {
      const [bookingsData, eventsData] = await Promise.all([
        getMyBookings(),
        getUpcomingEvents(),
      ]);
      setBookings(bookingsData);
      setUpcomingEvents(eventsData);
      setNowMs(Date.now());
      setErrorMessage(null);
    } catch (error) {
      setErrorMessage(parseApiError(error).message);
    }
  }, []);

  useEffect(() => {
    if (!isAuthenticated || !user) return;

    let isCancelled = false;
    Promise.all([getMyBookings(), getUpcomingEvents()])
      .then(([bookingsData, eventsData]) => {
        if (isCancelled) return;
        setBookings(bookingsData);
        setUpcomingEvents(eventsData);
        setNowMs(Date.now());
        setErrorMessage(null);
      })
      .catch((error: unknown) => {
        if (isCancelled) return;
        setErrorMessage(parseApiError(error).message);
      })
      .finally(() => {
        if (!isCancelled) {
          setIsLoading(false);
        }
      });

    return () => {
      isCancelled = true;
      if (toastTimerRef.current !== null) {
        window.clearTimeout(toastTimerRef.current);
      }
    };
  }, [isAuthenticated, user]);

  if (!isAuthenticated || !user) {
    return (
      <section className="flex flex-1 items-center justify-center bg-light-surface px-4 py-12 sm:px-6">
        <div className="w-full max-w-md rounded-xl border border-light-outline-variant bg-light-surface-container-lowest p-6 text-center sm:p-8">
          <div className="mx-auto inline-flex size-12 items-center justify-center rounded-full bg-light-primary/10 text-light-primary">
            <Ticket className="size-6" aria-hidden="true" />
          </div>
          <h1 className="mt-4 font-headline text-2xl font-semibold text-light-on-surface">
            Sign In to View Your Bookings
          </h1>
          <p className="mt-2 text-sm leading-relaxed text-light-on-surface-variant">
            Sign in with your Encore account to access your digital ticket
            passes, manage reservations, or cancel upcoming bookings.
          </p>
          <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
            <Link
              to="/"
              className="inline-flex items-center gap-1.5 rounded-full border border-light-outline-variant px-4 py-2 text-sm font-semibold text-light-on-surface hover:bg-light-surface-container-low"
            >
              <ArrowLeft className="size-4" aria-hidden="true" />
              <span>Browse Events</span>
            </Link>
            <Link
              to="/login"
              className="inline-flex items-center gap-2 rounded-full bg-light-primary px-5 py-2 text-sm font-semibold text-light-on-primary hover:bg-light-primary-container"
            >
              <LogIn className="size-4" aria-hidden="true" />
              <span>Sign In</span>
            </Link>
          </div>
        </div>
      </section>
    );
  }

  const filteredBookings = bookings.filter(
    (b) => statusFilter === 'all' || b.status === statusFilter
  );

  const handleRetry = () => {
    setIsLoading(true);
    setErrorMessage(null);
    void refreshData().finally(() => {
      setIsLoading(false);
    });
  };

  const handleBookingSuccess = (
    created: Booking<string>,
    bookedEvent: EventItem
  ) => {
    showToast(
      `Booked ${created.tickets} ${
        created.tickets === 1 ? 'seat' : 'seats'
      } for ${bookedEvent.name}.`
    );
    void refreshData();
  };

  const handleCancellationSuccess = (cancelled: PopulatedBooking) => {
    setBookings((prev) =>
      prev.map((item) =>
        item._id === cancelled._id ? { ...item, status: 'cancelled' } : item
      )
    );
    setCancelModalBooking(null);
    showToast(
      cancelled.event
        ? `Cancelled reservation for ${cancelled.event.name}.`
        : 'Reservation cancelled.'
    );
    void refreshData();
  };

  return (
    <div className="mx-auto flex w-full max-w-7xl flex-1 flex-col gap-8 px-4 py-8 pb-24 sm:px-6 lg:px-8">
      {/* Page Header */}
      <section className="flex flex-col justify-between gap-4 border-b border-light-outline-variant pb-6 sm:flex-row sm:items-end">
        <div className="flex flex-col gap-1">
          <span className="text-xs font-semibold uppercase tracking-wider text-light-primary">
            Attendee Dashboard &middot; {user.name}
          </span>
          <h1 className="font-headline text-3xl font-semibold tracking-tight text-light-on-surface md:text-[34px] md:leading-[40px]">
            My Bookings &amp; Tickets
          </h1>
          <p className="text-sm text-light-on-surface-variant">
            View your confirmed passes, cancel upcoming reservations, or book
            seats for new events.
          </p>
        </div>

        <a
          href="#book-upcoming"
          className="inline-flex items-center justify-center gap-2 self-start rounded-full bg-light-primary px-5 py-2.5 text-sm font-semibold text-light-on-primary transition-colors hover:bg-light-primary-container sm:self-auto"
        >
          <Ticket className="size-4" aria-hidden="true" />
          <span>Book New Event</span>
        </a>
      </section>

      {errorMessage && (
        <div
          role="alert"
          className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-light-error/30 bg-light-error-container/60 px-5 py-4 text-sm text-light-on-error-container"
        >
          <div className="flex items-center gap-2.5 font-medium">
            <AlertCircle className="size-5 shrink-0" aria-hidden="true" />
            <span>{errorMessage}</span>
          </div>
          <button
            type="button"
            onClick={handleRetry}
            className="rounded-full bg-light-error px-4 py-1.5 text-xs font-semibold text-light-on-error hover:opacity-90"
          >
            Retry
          </button>
        </div>
      )}

      <BookingsMetrics bookings={bookings} nowMs={nowMs} />

      {/* My Bookings List */}
      <section id="my-bookings" className="flex flex-col gap-6">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <h2 className="font-headline text-2xl font-semibold text-light-on-surface">
              Your Reservations
            </h2>
            <p className="text-xs text-light-on-surface-variant">
              Access digital passes or cancel confirmed bookings anytime before
              the event starts.
            </p>
          </div>

          <div
            className="flex items-center gap-2"
            role="group"
            aria-label="Filter bookings by status"
          >
            {(
              [
                { value: 'all', label: 'All' },
                { value: 'confirmed', label: 'Confirmed' },
                { value: 'cancelled', label: 'Cancelled' },
              ] as const
            ).map(({ value, label }) => {
              const active = statusFilter === value;
              return (
                <button
                  key={value}
                  type="button"
                  aria-pressed={active}
                  onClick={() => setStatusFilter(value)}
                  className={`inline-flex items-center rounded-full px-4 py-1.5 text-xs font-semibold transition-colors ${
                    active
                      ? 'bg-light-primary text-light-on-primary'
                      : 'border border-light-outline-variant bg-light-surface-container-lowest text-light-on-surface hover:border-light-primary'
                  }`}
                >
                  {label}
                </button>
              );
            })}
          </div>
        </div>

        {isLoading ? (
          <div
            className="grid grid-cols-1 gap-6 lg:grid-cols-2"
            aria-busy="true"
            aria-label="Loading your bookings"
          >
            {[0, 1].map((idx) => (
              <div
                key={idx}
                className="h-40 animate-pulse rounded-xl border border-light-outline-variant bg-light-surface-container-lowest"
              />
            ))}
          </div>
        ) : filteredBookings.length === 0 ? (
          <div className="flex flex-col items-center gap-2 rounded-xl border border-light-outline-variant bg-light-surface-container-lowest p-8 text-center">
            <Ticket
              className="size-9 text-light-on-surface-variant"
              aria-hidden="true"
            />
            <p className="text-base font-semibold text-light-on-surface">
              No bookings in this view
            </p>
            <p className="text-xs text-light-on-surface-variant">
              {statusFilter === 'all'
                ? 'Choose an upcoming event below to reserve your seats.'
                : `You have no ${statusFilter} reservations.`}
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
            {filteredBookings.map((booking) => (
              <BookingCard
                key={booking._id}
                booking={booking}
                nowMs={nowMs}
                onViewTicket={setTicketModalBooking}
                onCancelClick={setCancelModalBooking}
              />
            ))}
          </div>
        )}
      </section>

      {/* Book Upcoming Events Section */}
      <section
        id="book-upcoming"
        className="flex flex-col gap-6 border-t border-light-outline-variant pt-6"
      >
        <div>
          <h2 className="font-headline text-2xl font-semibold text-light-on-surface">
            Book Upcoming Events
          </h2>
          <p className="text-xs text-light-on-surface-variant">
            Select seat quantity and confirm your reservation instantly.
          </p>
        </div>

        {isLoading ? (
          <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
            {[0, 1, 2].map((idx) => (
              <div
                key={idx}
                className="h-80 animate-pulse rounded border border-light-outline-variant bg-light-surface-container-lowest"
              />
            ))}
          </div>
        ) : upcomingEvents.length === 0 ? (
          <div className="rounded-xl border border-light-outline-variant bg-light-surface-container-lowest p-8 text-center text-sm text-light-on-surface-variant">
            No upcoming events are currently available to book.
          </div>
        ) : (
          <div className="grid grid-cols-1 items-stretch gap-6 md:grid-cols-2 lg:grid-cols-3">
            {upcomingEvents.map((event) => (
              <BookableEventCard
                key={event._id}
                event={event}
                onBooked={handleBookingSuccess}
              />
            ))}
          </div>
        )}
      </section>

      <TicketPassModal
        booking={ticketModalBooking}
        holderName={user.name}
        onClose={() => setTicketModalBooking(null)}
      />

      <CancelBookingModal
        booking={cancelModalBooking}
        onClose={() => setCancelModalBooking(null)}
        onSuccess={handleCancellationSuccess}
      />

      {toastMessage && (
        <div
          role="status"
          className="fixed right-6 bottom-6 z-40 flex items-center gap-3 rounded-xl border border-light-outline-variant bg-light-inverse-surface px-5 py-3 text-sm text-light-inverse-on-surface shadow-xl"
        >
          <CheckCircle2
            className="size-4.5 shrink-0 text-light-inverse-primary"
            aria-hidden="true"
          />
          <span>{toastMessage}</span>
          <button
            type="button"
            onClick={() => setToastMessage(null)}
            aria-label="Dismiss notification"
            className="rounded-full p-1 text-light-inverse-on-surface/70 hover:text-light-inverse-on-surface"
          >
            <X className="size-4" aria-hidden="true" />
          </button>
        </div>
      )}
    </div>
  );
}
