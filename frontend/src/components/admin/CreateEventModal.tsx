import { useState, type FormEvent } from 'react';
import { Loader2, Plus, X } from 'lucide-react';
import { parseApiError } from '../../api/api-error';
import { createEvent } from '../../api/events.api';
import type { EventCategory, EventItem } from '../../types';
import {
  combineLocalDateAndTimeToIso,
  EVENT_CATEGORIES,
  getDefaultFutureDatePart,
} from '../../utils/event-formatters';
import { FormAlert } from '../common/FormAlert';
import { ModalDialog } from '../common/ModalDialog';
import { EventDateTimeFields } from './EventDateTimeFields';

interface CreateEventModalProps {
  open: boolean;
  onClose: () => void;
  onCreated: (createdEvent: EventItem) => void;
}

interface CreateFormState {
  eventCode: string;
  name: string;
  category: EventCategory;
  datePart: string;
  timePart: string;
  venue: string;
  ticketPrice: string;
  totalSeats: string;
}

const createInitialState = (): CreateFormState => ({
  eventCode: '',
  name: '',
  category: 'concert',
  datePart: getDefaultFutureDatePart(),
  timePart: '19:00',
  venue: '',
  ticketPrice: '',
  totalSeats: '',
});

function CreateEventModalBody({
  isSubmitting,
  setIsSubmitting,
  onClose,
  onCreated,
}: {
  isSubmitting: boolean;
  setIsSubmitting: (next: boolean) => void;
  onClose: () => void;
  onCreated: (createdEvent: EventItem) => void;
}) {
  const [form, setForm] = useState<CreateFormState>(() => createInitialState());
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (isSubmitting) return;

    const trimmedCode = form.eventCode.trim().toUpperCase();
    const trimmedName = form.name.trim();
    const trimmedVenue = form.venue.trim();
    const price = Number(form.ticketPrice);
    const seats = Number(form.totalSeats);
    const isoDate = combineLocalDateAndTimeToIso(form.datePart, form.timePart);

    if (!trimmedCode || !trimmedName || !trimmedVenue || !isoDate) {
      setErrorMessage('Please fill in all required event fields, date, and time.');
      return;
    }

    if (new Date(isoDate).getTime() <= Date.now()) {
      setErrorMessage('Please select a future date and time for the event.');
      return;
    }

    if (Number.isNaN(price) || price < 0) {
      setErrorMessage('Ticket price must be 0 or greater.');
      return;
    }

    if (!Number.isInteger(seats) || seats < 1) {
      setErrorMessage('Total seats must be a whole number of at least 1.');
      return;
    }

    setErrorMessage(null);
    setIsSubmitting(true);
    try {
      const created = await createEvent({
        eventCode: trimmedCode,
        name: trimmedName,
        venue: trimmedVenue,
        category: form.category,
        date: isoDate,
        ticketPrice: price,
        totalSeats: seats,
      });

      onCreated(created);
    } catch (error) {
      setErrorMessage(parseApiError(error).message);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-5 p-6">
      <header className="flex items-start justify-between gap-4 border-b border-light-outline-variant pb-4">
        <div className="flex flex-col gap-1">
          <span className="text-xs font-semibold uppercase tracking-wider text-light-primary">
            New Event Listing
          </span>
          <h2
            id="create-event-modal-title"
            className="font-headline text-2xl font-semibold text-light-on-surface"
          >
            Create Event
          </h2>
          <p className="text-xs text-light-on-surface-variant">
            Publish a new upcoming event directly to the Encore catalog.
          </p>
        </div>

        <button
          type="button"
          onClick={onClose}
          disabled={isSubmitting}
          aria-label="Close create event modal"
          className="inline-flex size-9 items-center justify-center rounded-full text-light-on-surface-variant transition-colors hover:bg-light-surface-container-low disabled:opacity-50"
        >
          <X className="size-4.5" aria-hidden="true" />
        </button>
      </header>

      {errorMessage && <FormAlert message={errorMessage} />}

      <div className="flex flex-col gap-4">
        <div className="flex flex-col gap-1.5">
          <label
            htmlFor="create-title"
            className="text-xs font-semibold text-light-on-surface"
          >
            Event title
          </label>
          <input
            id="create-title"
            type="text"
            required
            disabled={isSubmitting}
            value={form.name}
            onChange={(e) =>
              setForm((prev) => ({ ...prev, name: e.target.value }))
            }
            placeholder="e.g., Indie Vinyl Listening Night"
            className="w-full rounded border border-light-outline-variant bg-light-surface-container-lowest px-3.5 py-2.5 text-sm text-light-on-surface placeholder:text-light-on-surface-variant/70 focus:border-light-primary focus:outline-none"
          />
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div className="flex flex-col gap-1.5">
            <label
              htmlFor="create-code"
              className="text-xs font-semibold text-light-on-surface"
            >
              Event code
            </label>
            <input
              id="create-code"
              type="text"
              required
              disabled={isSubmitting}
              value={form.eventCode}
              onChange={(e) =>
                setForm((prev) => ({
                  ...prev,
                  eventCode: e.target.value.toUpperCase(),
                }))
              }
              placeholder="JAZZ2026"
              className="w-full rounded border border-light-outline-variant bg-light-surface-container-lowest px-3.5 py-2.5 font-mono text-sm uppercase text-light-on-surface placeholder:text-light-on-surface-variant/70 focus:border-light-primary focus:outline-none"
            />
          </div>

          <div className="flex flex-col gap-1.5">
            <label
              htmlFor="create-category"
              className="text-xs font-semibold text-light-on-surface"
            >
              Category
            </label>
            <select
              id="create-category"
              disabled={isSubmitting}
              value={form.category}
              onChange={(e) =>
                setForm((prev) => ({
                  ...prev,
                  category: e.target.value as EventCategory,
                }))
              }
              className="w-full rounded border border-light-outline-variant bg-light-surface-container-lowest px-3.5 py-2.5 text-sm text-light-on-surface focus:border-light-primary focus:outline-none"
            >
              {EVENT_CATEGORIES.map(({ value, badge }) => (
                <option key={value} value={value}>
                  {badge}
                </option>
              ))}
            </select>
          </div>
        </div>

        <EventDateTimeFields
          dateId="create-date"
          timeId="create-time"
          dateValue={form.datePart}
          timeValue={form.timePart}
          onDateChange={(datePart) =>
            setForm((prev) => ({ ...prev, datePart }))
          }
          onTimeChange={(timePart) =>
            setForm((prev) => ({ ...prev, timePart }))
          }
          disabled={isSubmitting}
        />

        <div className="flex flex-col gap-1.5">
          <label
            htmlFor="create-venue"
            className="text-xs font-semibold text-light-on-surface"
          >
            Venue &amp; city
          </label>
          <input
            id="create-venue"
            type="text"
            required
            disabled={isSubmitting}
            value={form.venue}
            onChange={(e) =>
              setForm((prev) => ({ ...prev, venue: e.target.value }))
            }
            placeholder="e.g., SFJAZZ Center · San Francisco"
            className="w-full rounded border border-light-outline-variant bg-light-surface-container-lowest px-3.5 py-2.5 text-sm text-light-on-surface placeholder:text-light-on-surface-variant/70 focus:border-light-primary focus:outline-none"
          />
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div className="flex flex-col gap-1.5">
            <label
              htmlFor="create-price"
              className="text-xs font-semibold text-light-on-surface"
            >
              Ticket price ($)
            </label>
            <input
              id="create-price"
              type="number"
              min={0}
              step="0.01"
              required
              disabled={isSubmitting}
              value={form.ticketPrice}
              onChange={(e) =>
                setForm((prev) => ({ ...prev, ticketPrice: e.target.value }))
              }
              placeholder="45"
              className="w-full rounded border border-light-outline-variant bg-light-surface-container-lowest px-3.5 py-2.5 text-sm text-light-on-surface tabular-nums placeholder:text-light-on-surface-variant/70 focus:border-light-primary focus:outline-none"
            />
          </div>

          <div className="flex flex-col gap-1.5">
            <label
              htmlFor="create-seats"
              className="text-xs font-semibold text-light-on-surface"
            >
              Total seats
            </label>
            <input
              id="create-seats"
              type="number"
              min={1}
              step={1}
              required
              disabled={isSubmitting}
              value={form.totalSeats}
              onChange={(e) =>
                setForm((prev) => ({ ...prev, totalSeats: e.target.value }))
              }
              placeholder="80"
              className="w-full rounded border border-light-outline-variant bg-light-surface-container-lowest px-3.5 py-2.5 text-sm text-light-on-surface tabular-nums placeholder:text-light-on-surface-variant/70 focus:border-light-primary focus:outline-none"
            />
          </div>
        </div>
      </div>

      <footer className="flex items-center justify-end gap-2.5 border-t border-light-outline-variant pt-4">
        <button
          type="button"
          onClick={onClose}
          disabled={isSubmitting}
          className="rounded-full border border-light-outline-variant bg-light-surface-container-lowest px-5 py-2 text-xs font-semibold text-light-on-surface transition-colors hover:bg-light-surface-container-low disabled:opacity-50"
        >
          Cancel
        </button>
        <button
          type="submit"
          disabled={isSubmitting}
          className="inline-flex items-center justify-center gap-1.5 rounded-full bg-light-primary px-5 py-2 text-xs font-semibold text-light-on-primary transition-colors hover:bg-light-primary-container disabled:cursor-not-allowed disabled:opacity-70"
        >
          {isSubmitting ? (
            <>
              <Loader2 className="size-3.5 animate-spin" aria-hidden="true" />
              <span>Creating...</span>
            </>
          ) : (
            <>
              <Plus className="size-3.5" aria-hidden="true" />
              <span>Create Event</span>
            </>
          )}
        </button>
      </footer>
    </form>
  );
}

export function CreateEventModal({
  open,
  onClose,
  onCreated,
}: CreateEventModalProps) {
  const [isSubmitting, setIsSubmitting] = useState(false);

  return (
    <ModalDialog
      open={open}
      onClose={onClose}
      labelledBy="create-event-modal-title"
      preventClose={isSubmitting}
      closeOnBackdrop={false}
      maxWidthClass="max-w-lg"
    >
      {open && (
        <CreateEventModalBody
          isSubmitting={isSubmitting}
          setIsSubmitting={setIsSubmitting}
          onClose={onClose}
          onCreated={onCreated}
        />
      )}
    </ModalDialog>
  );
}
