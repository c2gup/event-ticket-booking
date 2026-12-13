import { useState, type FormEvent } from 'react';
import { Loader2, Trash2, X } from 'lucide-react';
import { parseApiError } from '../../api/api-error';
import {
  addEventSeats,
  deleteEvent,
  updateEvent,
} from '../../api/events.api';
import type { EventCategory, EventItem } from '../../types';
import {
  EVENT_CATEGORIES,
  EVENT_CATEGORY_META,
  formatEventDate,
  formatTicketPrice,
  toDateTimeLocalValue,
  toIsoDateString,
} from '../../utils/event-formatters';
import { FormAlert } from '../common/FormAlert';
import { ModalDialog } from '../common/ModalDialog';

export function EventDetailsModal({
  event,
  onClose,
}: {
  event: EventItem | null;
  onClose: () => void;
}) {
  return (
    <ModalDialog
      open={Boolean(event)}
      onClose={onClose}
      labelledBy="details-modal-title"
      maxWidthClass="max-w-lg"
    >
      {event && (
        <div className="flex flex-col gap-4 p-6">
          <header className="flex items-start justify-between gap-4 border-b border-light-outline-variant pb-4">
            <div className="flex flex-col gap-1">
              <div className="flex items-center gap-2">
                <span className="text-xs font-semibold uppercase text-light-primary">
                  {EVENT_CATEGORY_META[event.category].badge}
                </span>
                <span className="rounded-sm bg-light-surface-container px-2 py-0.5 font-mono text-xs text-light-on-surface-variant">
                  {event.eventCode}
                </span>
              </div>
              <h3
                id="details-modal-title"
                className="font-headline text-2xl font-semibold text-light-on-surface"
              >
                {event.name}
              </h3>
            </div>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close details"
              className="inline-flex size-9 items-center justify-center rounded-full text-light-on-surface-variant transition-colors hover:bg-light-surface-container-low"
            >
              <X className="size-4.5" aria-hidden="true" />
            </button>
          </header>

          <div className="grid grid-cols-2 gap-4 rounded-lg bg-light-surface-container-low p-4">
            <div className="flex flex-col gap-0.5">
              <span className="text-xs font-semibold text-light-on-surface-variant">
                Schedule
              </span>
              <span className="font-mono text-xs text-light-on-surface tabular-nums">
                {formatEventDate(event.date)}
              </span>
            </div>
            <div className="flex flex-col gap-0.5">
              <span className="text-xs font-semibold text-light-on-surface-variant">
                Venue
              </span>
              <span className="text-sm text-light-on-surface">{event.venue}</span>
            </div>
            <div className="flex flex-col gap-0.5">
              <span className="text-xs font-semibold text-light-on-surface-variant">
                Ticket Price
              </span>
              <span className="text-base font-semibold text-light-on-surface tabular-nums">
                {formatTicketPrice(event.ticketPrice)}
              </span>
            </div>
            <div className="flex flex-col gap-0.5">
              <span className="text-xs font-semibold text-light-on-surface-variant">
                Available Seats
              </span>
              <span className="font-mono text-xs font-medium text-light-primary tabular-nums">
                {event.availableSeats} / {event.totalSeats} available
              </span>
            </div>
            <div className="flex flex-col gap-0.5">
              <span className="text-xs font-semibold text-light-on-surface-variant">
                Booked Seats
              </span>
              <span className="font-mono text-xs text-light-on-surface tabular-nums">
                {Math.max(0, event.totalSeats - event.availableSeats)} booked
              </span>
            </div>
            <div className="flex flex-col gap-0.5">
              <span className="text-xs font-semibold text-light-on-surface-variant">
                Total Capacity
              </span>
              <span className="font-mono text-xs text-light-on-surface tabular-nums">
                {event.totalSeats} seats
              </span>
            </div>
          </div>

          <footer className="flex items-center justify-end border-t border-light-outline-variant pt-4">
            <button
              type="button"
              onClick={onClose}
              className="rounded-full border border-light-outline-variant bg-light-surface-container-lowest px-5 py-2 text-xs font-semibold text-light-on-surface transition-colors hover:bg-light-surface-container-low"
            >
              Close
            </button>
          </footer>
        </div>
      )}
    </ModalDialog>
  );
}

function AddSeatsBody({
  event,
  isSubmitting,
  setIsSubmitting,
  onClose,
  onSuccess,
}: {
  event: EventItem;
  isSubmitting: boolean;
  setIsSubmitting: (next: boolean) => void;
  onClose: () => void;
  onSuccess: (updated: EventItem, addedSeats: number) => void;
}) {
  const [seatsInput, setSeatsInput] = useState('20');
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (isSubmitting) return;

    const seats = Number(seatsInput);
    if (!Number.isInteger(seats) || seats < 1) {
      setErrorMessage('Please enter a whole number of at least 1 seat.');
      return;
    }

    setErrorMessage(null);
    setIsSubmitting(true);
    try {
      const updated = await addEventSeats(event._id, { seats });
      onSuccess(updated, seats);
    } catch (error) {
      setErrorMessage(parseApiError(error).message);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-4 p-6">
      <header className="flex items-start justify-between gap-4">
        <div>
          <h3
            id="seats-modal-title"
            className="font-headline text-2xl font-semibold text-light-on-surface"
          >
            Add Seats
          </h3>
          <p className="mt-0.5 text-xs text-light-on-surface-variant">
            {event.name} ({event.availableSeats} seats currently available)
          </p>
        </div>
        <button
          type="button"
          onClick={onClose}
          disabled={isSubmitting}
          aria-label="Close add seats modal"
          className="inline-flex size-9 items-center justify-center rounded-full text-light-on-surface-variant hover:bg-light-surface-container-low disabled:opacity-50"
        >
          <X className="size-4.5" aria-hidden="true" />
        </button>
      </header>

      {errorMessage && <FormAlert message={errorMessage} />}

      <div className="flex flex-col gap-1">
        <label
          htmlFor="add-seats-count"
          className="text-xs font-semibold text-light-on-surface"
        >
          Additional seats to release
        </label>
        <input
          id="add-seats-count"
          type="number"
          min={1}
          step={1}
          required
          disabled={isSubmitting}
          value={seatsInput}
          onChange={(e) => setSeatsInput(e.target.value)}
          className="w-full rounded border border-light-outline-variant bg-light-surface-container-lowest px-3.5 py-2.5 text-sm text-light-on-surface tabular-nums focus:border-light-primary focus:outline-none"
        />
      </div>

      <footer className="flex items-center justify-end gap-2 pt-2">
        <button
          type="button"
          onClick={onClose}
          disabled={isSubmitting}
          className="rounded-full border border-light-outline-variant bg-light-surface-container-lowest px-5 py-2 text-xs font-semibold text-light-on-surface hover:bg-light-surface-container-low disabled:opacity-50"
        >
          Cancel
        </button>
        <button
          type="submit"
          disabled={isSubmitting}
          className="inline-flex items-center gap-1.5 rounded-full bg-light-primary px-5 py-2 text-xs font-semibold text-light-on-primary hover:bg-light-primary-container disabled:opacity-70"
        >
          {isSubmitting && (
            <Loader2 className="size-3.5 animate-spin" aria-hidden="true" />
          )}
          <span>Add Seats</span>
        </button>
      </footer>
    </form>
  );
}

export function AddSeatsModal({
  event,
  onClose,
  onSuccess,
}: {
  event: EventItem | null;
  onClose: () => void;
  onSuccess: (updated: EventItem, addedSeats: number) => void;
}) {
  const [isSubmitting, setIsSubmitting] = useState(false);

  return (
    <ModalDialog
      open={Boolean(event)}
      onClose={onClose}
      labelledBy="seats-modal-title"
      preventClose={isSubmitting}
      maxWidthClass="max-w-md"
    >
      {event && (
        <AddSeatsBody
          key={event._id}
          event={event}
          isSubmitting={isSubmitting}
          setIsSubmitting={setIsSubmitting}
          onClose={onClose}
          onSuccess={onSuccess}
        />
      )}
    </ModalDialog>
  );
}

function EditEventBody({
  event,
  isSubmitting,
  setIsSubmitting,
  onClose,
  onSuccess,
}: {
  event: EventItem;
  isSubmitting: boolean;
  setIsSubmitting: (next: boolean) => void;
  onClose: () => void;
  onSuccess: (updated: EventItem) => void;
}) {
  const bookedSeats = Math.max(0, event.totalSeats - event.availableSeats);

  const [name, setName] = useState(event.name);
  const [category, setCategory] = useState<EventCategory>(event.category);
  const [date, setDate] = useState(() => toDateTimeLocalValue(event.date));
  const [venue, setVenue] = useState(event.venue);
  const [ticketPrice, setTicketPrice] = useState(String(event.ticketPrice));
  const [totalSeats, setTotalSeats] = useState(String(event.totalSeats));
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (isSubmitting) return;

    const trimmedName = name.trim();
    const trimmedVenue = venue.trim();
    const price = Number(ticketPrice);
    const seats = Number(totalSeats);

    if (!trimmedName || !trimmedVenue || !date) {
      setErrorMessage('Name, venue, and date are required.');
      return;
    }
    if (Number.isNaN(price) || price < 0) {
      setErrorMessage('Ticket price must be 0 or greater.');
      return;
    }
    if (!Number.isInteger(seats) || seats < bookedSeats) {
      setErrorMessage(
        `Total seats must be a whole number of at least ${bookedSeats} (already booked).`
      );
      return;
    }

    setErrorMessage(null);
    setIsSubmitting(true);
    try {
      const updated = await updateEvent(event._id, {
        name: trimmedName,
        category,
        date: toIsoDateString(date),
        venue: trimmedVenue,
        ticketPrice: price,
        totalSeats: seats,
      });
      onSuccess(updated);
    } catch (error) {
      setErrorMessage(parseApiError(error).message);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-4 p-6">
      <header className="flex items-start justify-between gap-4 border-b border-light-outline-variant pb-4">
        <div>
          <span className="font-mono text-xs font-medium text-light-primary">
            Code: {event.eventCode}
          </span>
          <h3
            id="edit-modal-title"
            className="mt-0.5 font-headline text-2xl font-semibold text-light-on-surface"
          >
            Edit Event
          </h3>
        </div>
        <button
          type="button"
          onClick={onClose}
          disabled={isSubmitting}
          aria-label="Close edit modal"
          className="inline-flex size-9 items-center justify-center rounded-full text-light-on-surface-variant hover:bg-light-surface-container-low disabled:opacity-50"
        >
          <X className="size-4.5" aria-hidden="true" />
        </button>
      </header>

      {errorMessage && <FormAlert message={errorMessage} />}

      <div className="flex flex-col gap-1">
        <label
          htmlFor="edit-title"
          className="text-xs font-semibold text-light-on-surface"
        >
          Event title
        </label>
        <input
          id="edit-title"
          type="text"
          required
          disabled={isSubmitting}
          value={name}
          onChange={(e) => setName(e.target.value)}
          className="w-full rounded border border-light-outline-variant bg-light-surface-container-lowest px-3 py-2 text-sm text-light-on-surface focus:border-light-primary focus:outline-none"
        />
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div className="flex flex-col gap-1">
          <label
            htmlFor="edit-category"
            className="text-xs font-semibold text-light-on-surface"
          >
            Category
          </label>
          <select
            id="edit-category"
            disabled={isSubmitting}
            value={category}
            onChange={(e) => setCategory(e.target.value as EventCategory)}
            className="w-full rounded border border-light-outline-variant bg-light-surface-container-lowest px-3 py-2 text-sm text-light-on-surface focus:border-light-primary focus:outline-none"
          >
            {EVENT_CATEGORIES.map(({ value, badge }) => (
              <option key={value} value={value}>
                {badge}
              </option>
            ))}
          </select>
        </div>

        <div className="flex flex-col gap-1">
          <label
            htmlFor="edit-price"
            className="text-xs font-semibold text-light-on-surface"
          >
            Price ($)
          </label>
          <input
            id="edit-price"
            type="number"
            min={0}
            step="0.01"
            required
            disabled={isSubmitting}
            value={ticketPrice}
            onChange={(e) => setTicketPrice(e.target.value)}
            className="w-full rounded border border-light-outline-variant bg-light-surface-container-lowest px-3 py-2 text-sm text-light-on-surface tabular-nums focus:border-light-primary focus:outline-none"
          />
        </div>
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div className="flex flex-col gap-1">
          <label
            htmlFor="edit-date"
            className="text-xs font-semibold text-light-on-surface"
          >
            Date &amp; time
          </label>
          <input
            id="edit-date"
            type="datetime-local"
            required
            disabled={isSubmitting}
            value={date}
            onChange={(e) => setDate(e.target.value)}
            className="w-full rounded border border-light-outline-variant bg-light-surface-container-lowest px-3 py-2 text-sm text-light-on-surface focus:border-light-primary focus:outline-none"
          />
        </div>

        <div className="flex flex-col gap-1">
          <label
            htmlFor="edit-total-seats"
            className="text-xs font-semibold text-light-on-surface"
          >
            Total seats (min {bookedSeats})
          </label>
          <input
            id="edit-total-seats"
            type="number"
            min={bookedSeats}
            step={1}
            required
            disabled={isSubmitting}
            value={totalSeats}
            onChange={(e) => setTotalSeats(e.target.value)}
            className="w-full rounded border border-light-outline-variant bg-light-surface-container-lowest px-3 py-2 text-sm text-light-on-surface tabular-nums focus:border-light-primary focus:outline-none"
          />
        </div>
      </div>

      <div className="flex flex-col gap-1">
        <label
          htmlFor="edit-venue"
          className="text-xs font-semibold text-light-on-surface"
        >
          Venue &amp; city
        </label>
        <input
          id="edit-venue"
          type="text"
          required
          disabled={isSubmitting}
          value={venue}
          onChange={(e) => setVenue(e.target.value)}
          className="w-full rounded border border-light-outline-variant bg-light-surface-container-lowest px-3 py-2 text-sm text-light-on-surface focus:border-light-primary focus:outline-none"
        />
      </div>

      <footer className="flex items-center justify-end gap-2 border-t border-light-outline-variant pt-4">
        <button
          type="button"
          onClick={onClose}
          disabled={isSubmitting}
          className="rounded-full border border-light-outline-variant bg-light-surface-container-lowest px-5 py-2 text-xs font-semibold text-light-on-surface hover:bg-light-surface-container-low disabled:opacity-50"
        >
          Cancel
        </button>
        <button
          type="submit"
          disabled={isSubmitting}
          className="inline-flex items-center gap-1.5 rounded-full bg-light-primary px-5 py-2 text-xs font-semibold text-light-on-primary hover:bg-light-primary-container disabled:opacity-70"
        >
          {isSubmitting && (
            <Loader2 className="size-3.5 animate-spin" aria-hidden="true" />
          )}
          <span>Save Changes</span>
        </button>
      </footer>
    </form>
  );
}

export function EditEventModal({
  event,
  onClose,
  onSuccess,
}: {
  event: EventItem | null;
  onClose: () => void;
  onSuccess: (updated: EventItem) => void;
}) {
  const [isSubmitting, setIsSubmitting] = useState(false);

  return (
    <ModalDialog
      open={Boolean(event)}
      onClose={onClose}
      labelledBy="edit-modal-title"
      preventClose={isSubmitting}
      maxWidthClass="max-w-lg"
    >
      {event && (
        <EditEventBody
          key={event._id}
          event={event}
          isSubmitting={isSubmitting}
          setIsSubmitting={setIsSubmitting}
          onClose={onClose}
          onSuccess={onSuccess}
        />
      )}
    </ModalDialog>
  );
}

function DeleteEventBody({
  event,
  isSubmitting,
  setIsSubmitting,
  onClose,
  onSuccess,
}: {
  event: EventItem;
  isSubmitting: boolean;
  setIsSubmitting: (next: boolean) => void;
  onClose: () => void;
  onSuccess: (deletedEvent: EventItem) => void;
}) {
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const handleConfirmDelete = async () => {
    if (isSubmitting) return;

    setErrorMessage(null);
    setIsSubmitting(true);
    try {
      await deleteEvent(event._id);
      onSuccess(event);
    } catch (error) {
      setErrorMessage(parseApiError(error).message);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="flex flex-col gap-4 p-6">
      <header className="flex items-start gap-4">
        <div className="flex size-10 shrink-0 items-center justify-center rounded-full bg-light-error-container text-light-on-error-container">
          <Trash2 className="size-5" aria-hidden="true" />
        </div>
        <div className="flex flex-col gap-1">
          <h3
            id="delete-modal-title"
            className="font-headline text-2xl font-semibold text-light-on-surface"
          >
            Delete Event
          </h3>
          <p className="text-sm text-light-on-surface-variant">
            Remove &ldquo;{event.name}&rdquo; ({event.eventCode}) from upcoming
            events? Events with confirmed bookings cannot be deleted.
          </p>
        </div>
      </header>

      {errorMessage && <FormAlert message={errorMessage} />}

      <footer className="flex items-center justify-end gap-2 pt-2">
        <button
          type="button"
          onClick={onClose}
          disabled={isSubmitting}
          className="rounded-full border border-light-outline-variant bg-light-surface-container-lowest px-5 py-2 text-xs font-semibold text-light-on-surface hover:bg-light-surface-container-low disabled:opacity-50"
        >
          Cancel
        </button>
        <button
          type="button"
          onClick={handleConfirmDelete}
          disabled={isSubmitting}
          className="inline-flex items-center gap-1.5 rounded-full bg-light-error px-5 py-2 text-xs font-semibold text-light-on-error transition-opacity hover:opacity-90 disabled:opacity-70"
        >
          {isSubmitting && (
            <Loader2 className="size-3.5 animate-spin" aria-hidden="true" />
          )}
          <span>Delete Event</span>
        </button>
      </footer>
    </div>
  );
}

export function DeleteEventModal({
  event,
  onClose,
  onSuccess,
}: {
  event: EventItem | null;
  onClose: () => void;
  onSuccess: (deletedEvent: EventItem) => void;
}) {
  const [isSubmitting, setIsSubmitting] = useState(false);

  return (
    <ModalDialog
      open={Boolean(event)}
      onClose={onClose}
      labelledBy="delete-modal-title"
      preventClose={isSubmitting}
      maxWidthClass="max-w-md"
    >
      {event && (
        <DeleteEventBody
          key={event._id}
          event={event}
          isSubmitting={isSubmitting}
          setIsSubmitting={setIsSubmitting}
          onClose={onClose}
          onSuccess={onSuccess}
        />
      )}
    </ModalDialog>
  );
}
