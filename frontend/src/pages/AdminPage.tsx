import { useEffect, useRef, useState } from 'react';
import {
  AlertCircle,
  CheckCircle2,
  Plus,
  X,
} from 'lucide-react';
import { Navigate } from 'react-router-dom';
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
import { CreateEventModal } from '../components/admin/CreateEventModal';
import { useAuth } from '../hooks/useAuth';
import type { EventItem } from '../types';

interface ToastState {
  title: string;
  detail: string;
}

export function AdminPage() {
  const { user, isAuthenticated } = useAuth();
  const isAdmin = isAuthenticated && user?.role === 'admin';

  const [events, setEvents] = useState<EventItem[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [isLoading, setIsLoading] = useState(isAdmin);
  const [loadError, setLoadError] = useState<string | null>(null);

  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [detailsEvent, setDetailsEvent] = useState<EventItem | null>(null);
  const [seatsEvent, setSeatsEvent] = useState<EventItem | null>(null);
  const [editEvent, setEditEvent] = useState<EventItem | null>(null);
  const [deleteTargetEvent, setDeleteTargetEvent] = useState<EventItem | null>(
    null
  );

  const [toast, setToast] = useState<ToastState | null>(null);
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

  const showToast = (title: string, detail: string) => {
    setToast({ title, detail });
    if (toastTimerRef.current !== null) {
      window.clearTimeout(toastTimerRef.current);
    }
    toastTimerRef.current = window.setTimeout(() => {
      setToast(null);
    }, 4000);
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
    return <Navigate to="/login" replace />;
  }

  if (user.role !== 'admin') {
    return <Navigate to="/" replace />;
  }

  return (
    <div className="mx-auto flex w-full max-w-7xl flex-1 flex-col gap-8 px-4 py-8 pb-24 sm:px-6 lg:px-8">
      {/* Page Title & Add Event Button */}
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

        <button
          type="button"
          onClick={() => setIsCreateModalOpen(true)}
          className="inline-flex items-center justify-center gap-2 self-start rounded-full bg-light-primary px-5 py-2.5 text-sm font-semibold text-light-on-primary shadow-xs transition-colors hover:bg-light-primary-container sm:self-auto"
        >
          <Plus className="size-4" aria-hidden="true" />
          <span>Add Event</span>
        </button>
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

      <CreateEventModal
        open={isCreateModalOpen}
        onClose={() => setIsCreateModalOpen(false)}
        onCreated={(createdEvent) => {
          setIsCreateModalOpen(false);
          setEvents((prev) =>
            [createdEvent, ...prev].sort((a, b) =>
              a.date.localeCompare(b.date)
            )
          );
          showToast(
            'Event created',
            `"${createdEvent.name}" (${createdEvent.eventCode}) is now live.`
          );
        }}
      />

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
          showToast(
            'Capacity updated',
            `Added ${addedSeats} seats to "${updated.name}".`
          );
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
          showToast('Event updated', `Saved changes to "${updated.name}".`);
        }}
      />

      <DeleteEventModal
        event={deleteTargetEvent}
        onClose={() => setDeleteTargetEvent(null)}
        onSuccess={(deleted) => {
          setEvents((prev) => prev.filter((ev) => ev._id !== deleted._id));
          setDeleteTargetEvent(null);
          showToast(
            'Event deleted',
            `Removed "${deleted.name}" from upcoming events.`
          );
        }}
      />

      {toast && (
        <div
          role="status"
          className="fixed right-6 bottom-6 z-50 flex max-w-sm items-start gap-3 rounded-xl border border-light-outline-variant bg-light-inverse-surface px-4 py-3.5 text-light-inverse-on-surface shadow-2xl"
        >
          <span className="mt-0.5 inline-flex size-7 shrink-0 items-center justify-center rounded-full bg-emerald-500/20 text-emerald-300">
            <CheckCircle2 className="size-4" aria-hidden="true" />
          </span>
          <div className="min-w-0 flex-1">
            <p className="text-sm font-semibold text-white">{toast.title}</p>
            <p className="mt-0.5 text-xs text-light-inverse-on-surface/85">
              {toast.detail}
            </p>
          </div>
          <button
            type="button"
            onClick={() => setToast(null)}
            aria-label="Dismiss notification"
            className="rounded-full p-1 text-light-inverse-on-surface/70 transition-colors hover:bg-white/10 hover:text-white"
          >
            <X className="size-4" aria-hidden="true" />
          </button>
        </div>
      )}
    </div>
  );
}
