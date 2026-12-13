import { useEffect, useRef, useState, type FormEvent } from 'react';
import {
  AlertCircle,
  Calendar,
  Loader2,
  LogIn,
  MapPin,
  Minus,
  Plus,
  Ticket,
  X,
} from 'lucide-react';
import { Link } from 'react-router-dom';
import { parseApiError } from '../../api/api-error';
import { bookEventTickets } from '../../api/bookings.api';
import { useAuth } from '../../hooks/useAuth';
import type { Booking, EventItem } from '../../types';
import {
  formatEventDate,
  formatTicketPrice,
} from '../../utils/event-formatters';

interface BookTicketModalProps {
  event: EventItem | null;
  onClose: () => void;
  onBooked: (booking: Booking<string>, event: EventItem) => void;
}

interface BookTicketModalBodyProps {
  event: EventItem;
  isSubmitting: boolean;
  setIsSubmitting: (next: boolean) => void;
  onClose: () => void;
  onBooked: (booking: Booking<string>, event: EventItem) => void;
}

function BookTicketModalBody({
  event,
  isSubmitting,
  setIsSubmitting,
  onClose,
  onBooked,
}: BookTicketModalBodyProps) {
  const { isAuthenticated, user } = useAuth();
  const [tickets, setTickets] = useState(1);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const maxSeats = Math.max(0, event.availableSeats);

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!isAuthenticated || isSubmitting) return;

    setErrorMessage(null);
    setIsSubmitting(true);
    try {
      const booking = await bookEventTickets(event._id, { tickets });
      onBooked(booking, event);
    } catch (error) {
      const parsed = parseApiError(error);
      setErrorMessage(parsed.message);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="p-6">
      <div className="flex items-start justify-between gap-4 border-b border-light-outline-variant pb-4">
        <div>
          <p className="font-mono text-xs font-medium text-light-primary">
            {event.eventCode}
          </p>
          <h1
            id="book-dialog-title"
            className="mt-1 font-headline text-2xl font-semibold text-light-on-surface"
          >
            {event.name}
          </h1>
        </div>
        <button
          type="button"
          onClick={onClose}
          disabled={isSubmitting}
          aria-label="Close booking dialog"
          className="inline-flex size-9 items-center justify-center rounded-full text-light-on-surface-variant transition-colors hover:bg-light-surface-container hover:text-light-on-surface disabled:opacity-50"
        >
          <X className="size-4.5" aria-hidden="true" />
        </button>
      </div>

      <div className="mt-4 space-y-2 rounded-xl bg-light-surface-container-low p-4 text-sm text-light-on-surface-variant">
        <p className="flex items-center gap-2 font-mono text-xs text-light-primary">
          <Calendar className="size-4 shrink-0" aria-hidden="true" />
          <span>{formatEventDate(event.date)}</span>
        </p>
        <p className="flex items-center gap-2">
          <MapPin className="size-4 shrink-0 text-light-outline" aria-hidden="true" />
          <span>{event.venue}</span>
        </p>
        <div className="flex items-center justify-between pt-2 text-xs font-medium">
          <span>
            Price per ticket:{' '}
            <strong className="text-light-on-surface">
              {formatTicketPrice(event.ticketPrice)}
            </strong>
          </span>
          <span className="font-mono text-light-secondary">
            {event.availableSeats} seats available
          </span>
        </div>
      </div>

      {!isAuthenticated ? (
        <div className="mt-5 space-y-4">
          <p className="text-sm text-light-on-surface-variant">
            Sign in to your Encore account to confirm tickets for this event.
          </p>
          <div className="flex flex-wrap items-center justify-end gap-3">
            <button
              type="button"
              onClick={onClose}
              className="rounded-full border border-light-outline-variant px-4 py-2 text-sm font-semibold text-light-on-surface transition-colors hover:bg-light-surface-container-low"
            >
              Cancel
            </button>
            <Link
              to="/login"
              className="inline-flex items-center gap-2 rounded-full bg-light-primary px-5 py-2.5 text-sm font-semibold text-light-on-primary transition-colors hover:bg-light-primary-container"
            >
              <LogIn className="size-4" aria-hidden="true" />
              <span>Sign In to Book</span>
            </Link>
          </div>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="mt-5 space-y-5">
          {errorMessage && (
            <div
              role="alert"
              className="flex items-start gap-2 rounded-xl border border-light-error/30 bg-light-error-container/60 px-3.5 py-2.5 text-sm font-medium text-light-on-error-container"
            >
              <AlertCircle className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
              <span>{errorMessage}</span>
            </div>
          )}

          <div className="flex items-center justify-between gap-4">
            <div>
              <label
                htmlFor="ticket-quantity"
                className="block text-sm font-semibold text-light-on-surface"
              >
                Number of tickets
              </label>
              <p className="text-xs text-light-on-surface-variant">
                Booking as {user?.name}
              </p>
            </div>

            <div className="inline-flex items-center gap-2 rounded-full border border-light-outline-variant bg-light-surface-container-low p-1">
              <button
                type="button"
                aria-label="Decrease ticket count"
                disabled={tickets <= 1 || isSubmitting}
                onClick={() => setTickets((prev) => Math.max(1, prev - 1))}
                className="inline-flex size-8 items-center justify-center rounded-full bg-white text-light-on-surface transition-colors hover:bg-light-surface-variant disabled:opacity-40"
              >
                <Minus className="size-4" aria-hidden="true" />
              </button>
              <input
                id="ticket-quantity"
                type="number"
                min={1}
                max={maxSeats}
                value={tickets}
                disabled={isSubmitting}
                onChange={(e) => {
                  const next = Number.parseInt(e.target.value, 10);
                  if (Number.isNaN(next)) {
                    setTickets(1);
                  } else {
                    setTickets(Math.min(Math.max(1, next), maxSeats));
                  }
                }}
                className="w-12 bg-transparent text-center font-mono text-sm font-semibold text-light-on-surface focus:outline-none"
              />
              <button
                type="button"
                aria-label="Increase ticket count"
                disabled={tickets >= maxSeats || isSubmitting}
                onClick={() =>
                  setTickets((prev) => Math.min(maxSeats, prev + 1))
                }
                className="inline-flex size-8 items-center justify-center rounded-full bg-white text-light-on-surface transition-colors hover:bg-light-surface-variant disabled:opacity-40"
              >
                <Plus className="size-4" aria-hidden="true" />
              </button>
            </div>
          </div>

          <div className="flex items-center justify-between border-t border-light-outline-variant pt-4">
            <span className="text-sm font-medium text-light-on-surface-variant">
              Total price
            </span>
            <span className="font-headline text-2xl font-semibold text-light-on-surface tabular-nums">
              {formatTicketPrice(event.ticketPrice * tickets)}
            </span>
          </div>

          <div className="flex flex-wrap items-center justify-end gap-3">
            <button
              type="button"
              onClick={onClose}
              disabled={isSubmitting}
              className="rounded-full border border-light-outline-variant px-4 py-2 text-sm font-semibold text-light-on-surface transition-colors hover:bg-light-surface-container-low disabled:opacity-50"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isSubmitting || maxSeats < 1}
              className="inline-flex items-center gap-2 rounded-full bg-light-primary px-5 py-2.5 text-sm font-semibold text-light-on-primary transition-colors hover:bg-light-primary-container disabled:cursor-not-allowed disabled:opacity-60"
            >
              {isSubmitting ? (
                <>
                  <Loader2 className="size-4 animate-spin" aria-hidden="true" />
                  <span>Confirming...</span>
                </>
              ) : (
                <>
                  <Ticket className="size-4" aria-hidden="true" />
                  <span>Confirm Booking</span>
                </>
              )}
            </button>
          </div>
        </form>
      )}
    </div>
  );
}

export function BookTicketModal({
  event,
  onClose,
  onBooked,
}: BookTicketModalProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    if (event) {
      if (!dialog.open) {
        dialog.showModal();
      }
    } else if (dialog.open) {
      dialog.close();
    }
  }, [event]);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog || 'closedBy' in HTMLDialogElement.prototype) return;

    let pressedOutside = false;
    const isOutside = (e: PointerEvent) => {
      const rect = dialog.getBoundingClientRect();
      return (
        e.clientX < rect.left ||
        e.clientX > rect.right ||
        e.clientY < rect.top ||
        e.clientY > rect.bottom
      );
    };

    const handlePointerDown = (e: PointerEvent) => {
      pressedOutside = isOutside(e);
    };
    const handlePointerUp = (e: PointerEvent) => {
      if (pressedOutside && isOutside(e) && !isSubmitting) {
        dialog.close();
      }
    };

    dialog.addEventListener('pointerdown', handlePointerDown);
    dialog.addEventListener('pointerup', handlePointerUp);
    return () => {
      dialog.removeEventListener('pointerdown', handlePointerDown);
      dialog.removeEventListener('pointerup', handlePointerUp);
    };
  }, [isSubmitting]);

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby="book-dialog-title"
      onCancel={(e) => {
        if (isSubmitting) e.preventDefault();
      }}
      onClose={() => {
        if (!isSubmitting) onClose();
      }}
      {...({ closedby: isSubmitting ? 'none' : 'any' } as Record<
        string,
        string
      >)}
      className="m-auto w-[min(92dvw,30rem)] rounded-2xl border border-light-outline-variant bg-light-surface-container-lowest p-0 text-light-on-surface shadow-2xl"
    >
      {event && (
        <BookTicketModalBody
          key={event._id}
          event={event}
          isSubmitting={isSubmitting}
          setIsSubmitting={setIsSubmitting}
          onClose={onClose}
          onBooked={onBooked}
        />
      )}
    </dialog>
  );
}
