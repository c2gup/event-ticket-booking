import { useEffect, useRef, useState } from 'react';
import {
  AlertCircle,
  ArrowLeft,
  CheckCircle2,
  LogIn,
  Plus,
  ShieldAlert,
  X,
} from 'lucide-react';
import { Link } from 'react-router-dom';
import { parseApiError } from '../api/api-error';
import { getUpcomingEvents } from '../api/events.api';
import {
  AddSeatsModal,
  DeleteEventModal,
  EditEventModal,
  EventDetailsModal,
} from '../components/admin/AdminEventModals';
import { AdminEventsTable } from '../components/admin/AdminEventsTable';
import { AdminMetrics } from '../components/admin/AdminMetrics';
import { CreateEventPanel } from '../components/admin/CreateEventPanel';
import { useAuth } from '../hooks/useAuth';
import type { EventItem } from '../types';

export function AdminPage() {
  const { user, isAuthenticated } = useAuth();
  const isAdmin = isAuthenticated && user?.role === 'admin';

  const [events, setEvents] = useState<EventItem[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [isLoading, setIsLoading] = useState(isAdmin);
  const [loadError, setLoadError] = useState<string | null>(null);

  const [detailsEvent, setDetailsEvent] = useState<EventItem | null>(null);
  const [seatsEvent, setSeatsEvent] = useState<EventItem | null>(null);
  const [editEvent, setEditEvent] = useState<EventItem | null>(null);
  const [deleteTargetEvent, setDeleteTargetEvent] = useState<EventItem | null>(
    null
  );

  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const toastTimerRef = useRef<number | null>(null);

  useEffect(() => {
    if (!isAdmin) return;

    let isCancelled = false;
    getUpcomingEvents()
      .then((data) => {
        if (isCancelled) return;
        setEvents(data);
        setLoadError(null);
      })
      .catch((error: unknown) => {
        if (isCancelled) return;
        setLoadError(parseApiError(error).message);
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
  }, [isAdmin]);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    if (toastTimerRef.current !== null) {
      window.clearTimeout(toastTimerRef.current);
    }
    toastTimerRef.current = window.setTimeout(() => {
      setToastMessage(null);
    }, 3500);
  };

  const handleRetryLoad = () => {
    setIsLoading(true);
    setLoadError(null);
    getUpcomingEvents()
      .then((data) => {
        setEvents(data);
      })
      .catch((error: unknown) => {
        setLoadError(parseApiError(error).message);
      })
      .finally(() => {
        setIsLoading(false);
      });
  };

  if (!isAuthenticated || !user) {
    return (
      <section className="flex flex-1 items-center justify-center bg-light-surface px-4 py-12 sm:px-6">
        <div className="w-full max-w-md rounded-xl border border-light-outline-variant bg-light-surface-container-lowest p-6 text-center sm:p-8">
          <div className="mx-auto inline-flex size-12 items-center justify-center rounded-full bg-light-primary/10 text-light-primary">
            <LogIn className="size-6" aria-hidden="true" />
          </div>
          <h1 className="mt-4 font-headline text-2xl font-semibold text-light-on-surface">
            Administrator Sign In Required
          </h1>
          <p className="mt-2 text-sm leading-relaxed text-light-on-surface-variant">
            Sign in with an administrator account to create events, manage
            capacity, or update schedules.
          </p>
          <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
            <Link
              to="/"
              className="inline-flex items-center gap-1.5 rounded-full border border-light-outline-variant px-4 py-2 text-sm font-semibold text-light-on-surface hover:bg-light-surface-container-low"
            >
              <ArrowLeft className="size-4" aria-hidden="true" />
              <span>Back to Events</span>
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

  if (user.role !== 'admin') {
    return (
      <section className="flex flex-1 items-center justify-center bg-light-surface px-4 py-12 sm:px-6">
        <div className="w-full max-w-md rounded-xl border border-light-outline-variant bg-light-surface-container-lowest p-6 text-center sm:p-8">
          <div className="mx-auto inline-flex size-12 items-center justify-center rounded-full bg-light-error-container text-light-on-error-container">
            <ShieldAlert className="size-6" aria-hidden="true" />
          </div>
          <h1 className="mt-4 font-headline text-2xl font-semibold text-light-on-surface">
            Admin Access Required
          </h1>
          <p className="mt-2 text-sm leading-relaxed text-light-on-surface-variant">
            Your account ({user.email}) has role{' '}
            <span className="font-mono font-semibold text-light-on-surface">
              {user.role}
            </span>
            . Only administrators can manage events.
          </p>
          <div className="mt-6 flex justify-center">
            <Link
              to="/"
              className="inline-flex items-center gap-2 rounded-full bg-light-primary px-5 py-2 text-sm font-semibold text-light-on-primary hover:bg-light-primary-container"
            >
              <ArrowLeft className="size-4" aria-hidden="true" />
              <span>Browse Upcoming Events</span>
            </Link>
          </div>
        </div>
      </section>
    );
  }

  return (
    <div className="mx-auto flex w-full max-w-7xl flex-1 flex-col gap-8 px-4 py-8 pb-24 sm:px-6 lg:px-8">
      {/* Page Title & Quick Action */}
      <section className="flex flex-col justify-between gap-4 border-b border-light-outline-variant pb-6 sm:flex-row sm:items-end">
        <div className="flex flex-col gap-1">
          <span className="text-xs font-semibold uppercase tracking-wider text-light-primary">
            Organizer Workspace
          </span>
          <h1 className="font-headline text-3xl font-semibold tracking-tight text-light-on-surface md:text-[34px] md:leading-[40px]">
            Event Management
          </h1>
          <p className="text-sm text-light-on-surface-variant">
            Create new events, update schedules, add seat capacity, and monitor
            live ticket availability.
          </p>
        </div>

        <a
          href="#create-event-panel"
          className="inline-flex items-center justify-center gap-2 self-start rounded-full bg-light-primary px-5 py-2.5 text-sm font-semibold text-light-on-primary transition-colors hover:bg-light-primary-container sm:self-auto"
        >
          <Plus className="size-4" aria-hidden="true" />
          <span>New Event</span>
        </a>
      </section>

      {loadError && (
        <div
          role="alert"
          className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-light-error/30 bg-light-error-container/60 px-5 py-4 text-sm text-light-on-error-container"
        >
          <div className="flex items-center gap-2.5 font-medium">
            <AlertCircle className="size-5 shrink-0" aria-hidden="true" />
            <span>{loadError}</span>
          </div>
          <button
            type="button"
            onClick={handleRetryLoad}
            className="rounded-full bg-light-error px-4 py-1.5 text-xs font-semibold text-light-on-error hover:opacity-90"
          >
            Retry
          </button>
        </div>
      )}

      <AdminMetrics events={events} />

      <div className="grid grid-cols-1 items-start gap-8 lg:grid-cols-12">
        <AdminEventsTable
          events={events}
          searchQuery={searchQuery}
          onSearchChange={setSearchQuery}
          isLoading={isLoading}
          onViewDetails={setDetailsEvent}
          onAddSeats={setSeatsEvent}
          onEdit={setEditEvent}
          onDelete={setDeleteTargetEvent}
        />

        <CreateEventPanel
          onCreated={(createdEvent) => {
            setEvents((prev) =>
              [createdEvent, ...prev].sort((a, b) =>
                a.date.localeCompare(b.date)
              )
            );
            showToast(`Created "${createdEvent.name}".`);
          }}
        />
      </div>

      <EventDetailsModal
        event={detailsEvent}
        onClose={() => setDetailsEvent(null)}
      />

      <AddSeatsModal
        event={seatsEvent}
        onClose={() => setSeatsEvent(null)}
        onSuccess={(updated, addedSeats) => {
          setEvents((prev) =>
            prev.map((ev) => (ev._id === updated._id ? updated : ev))
          );
          setSeatsEvent(null);
          showToast(`Added ${addedSeats} seats to ${updated.name}.`);
        }}
      />

      <EditEventModal
        event={editEvent}
        onClose={() => setEditEvent(null)}
        onSuccess={(updated) => {
          setEvents((prev) =>
            prev
              .map((ev) => (ev._id === updated._id ? updated : ev))
              .sort((a, b) => a.date.localeCompare(b.date))
          );
          setEditEvent(null);
          showToast(`Updated "${updated.name}".`);
        }}
      />

      <DeleteEventModal
        event={deleteTargetEvent}
        onClose={() => setDeleteTargetEvent(null)}
        onSuccess={(deleted) => {
          setEvents((prev) => prev.filter((ev) => ev._id !== deleted._id));
          setDeleteTargetEvent(null);
          showToast(`Deleted "${deleted.name}".`);
        }}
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
