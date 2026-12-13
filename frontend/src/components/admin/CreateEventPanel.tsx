import { useState, type FormEvent } from 'react';
import { Loader2 } from 'lucide-react';
import { parseApiError } from '../../api/api-error';
import { createEvent } from '../../api/events.api';
import type { EventCategory, EventItem } from '../../types';
import {
  EVENT_CATEGORIES,
  toIsoDateString,
} from '../../utils/event-formatters';
import { FormAlert } from '../common/FormAlert';

interface CreateEventPanelProps {
  onCreated: (createdEvent: EventItem) => void;
}

interface CreateFormState {
  eventCode: string;
  name: string;
  category: EventCategory;
  date: string;
  venue: string;
  ticketPrice: string;
  totalSeats: string;
}

const INITIAL_CREATE_STATE: CreateFormState = {
  eventCode: '',
  name: '',
  category: 'concert',
  date: '',
  venue: '',
  ticketPrice: '',
  totalSeats: '',
};

export function CreateEventPanel({ onCreated }: CreateEventPanelProps) {
  const [form, setForm] = useState<CreateFormState>(INITIAL_CREATE_STATE);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (isSubmitting) return;

    const trimmedCode = form.eventCode.trim().toUpperCase();
    const trimmedName = form.name.trim();
    const trimmedVenue = form.venue.trim();
    const price = Number(form.ticketPrice);
    const seats = Number(form.totalSeats);

    if (!trimmedCode || !trimmedName || !trimmedVenue || !form.date) {
      setErrorMessage('Please fill in all required event fields.');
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
        date: toIsoDateString(form.date),
        ticketPrice: price,
        totalSeats: seats,
      });

      setForm(INITIAL_CREATE_STATE);
      onCreated(created);
    } catch (error) {
      const parsed = parseApiError(error);
      setErrorMessage(parsed.message);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <section
      id="create-event-panel"
      className="flex flex-col gap-4 rounded-xl border border-light-outline-variant bg-light-surface-container-lowest p-6 lg:col-span-4"
    >
      <header className="flex flex-col gap-1 border-b border-light-outline-variant pb-4">
        <h2 className="font-headline text-2xl font-semibold text-light-on-surface">
          Create Event
        </h2>
        <p className="text-xs text-light-on-surface-variant">
          Publish a new event directly to the Encore catalog.
        </p>
      </header>

      <form onSubmit={handleSubmit} className="flex flex-col gap-4">
        {errorMessage && <FormAlert message={errorMessage} />}

        <div className="flex flex-col gap-1">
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
            className="w-full rounded border border-light-outline-variant bg-light-surface-container-lowest px-3 py-2 text-sm text-light-on-surface placeholder:text-light-on-surface-variant/70 focus:border-light-primary focus:outline-none"
          />
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div className="flex flex-col gap-1">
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
              className="w-full rounded border border-light-outline-variant bg-light-surface-container-lowest px-3 py-2 font-mono text-sm uppercase text-light-on-surface placeholder:text-light-on-surface-variant/70 focus:border-light-primary focus:outline-none"
            />
          </div>

          <div className="flex flex-col gap-1">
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
              className="w-full rounded border border-light-outline-variant bg-light-surface-container-lowest px-3 py-2 text-sm text-light-on-surface focus:border-light-primary focus:outline-none"
            >
              {EVENT_CATEGORIES.map(({ value, badge }) => (
                <option key={value} value={value}>
                  {badge}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="flex flex-col gap-1">
          <label
            htmlFor="create-date"
            className="text-xs font-semibold text-light-on-surface"
          >
            Date &amp; time
          </label>
          <input
            id="create-date"
            type="datetime-local"
            required
            disabled={isSubmitting}
            value={form.date}
            onChange={(e) =>
              setForm((prev) => ({ ...prev, date: e.target.value }))
            }
            className="w-full rounded border border-light-outline-variant bg-light-surface-container-lowest px-3 py-2 text-sm text-light-on-surface focus:border-light-primary focus:outline-none"
          />
        </div>

        <div className="flex flex-col gap-1">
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
            className="w-full rounded border border-light-outline-variant bg-light-surface-container-lowest px-3 py-2 text-sm text-light-on-surface placeholder:text-light-on-surface-variant/70 focus:border-light-primary focus:outline-none"
          />
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div className="flex flex-col gap-1">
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
              className="w-full rounded border border-light-outline-variant bg-light-surface-container-lowest px-3 py-2 text-sm text-light-on-surface tabular-nums placeholder:text-light-on-surface-variant/70 focus:border-light-primary focus:outline-none"
            />
          </div>

          <div className="flex flex-col gap-1">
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
              className="w-full rounded border border-light-outline-variant bg-light-surface-container-lowest px-3 py-2 text-sm text-light-on-surface tabular-nums placeholder:text-light-on-surface-variant/70 focus:border-light-primary focus:outline-none"
            />
          </div>
        </div>

        <button
          type="submit"
          disabled={isSubmitting}
          className="mt-1 inline-flex w-full items-center justify-center gap-2 rounded-full bg-light-primary px-6 py-2.5 text-sm font-semibold text-light-on-primary transition-colors hover:bg-light-primary-container disabled:cursor-not-allowed disabled:opacity-70"
        >
          {isSubmitting ? (
            <>
              <Loader2 className="size-4 animate-spin" aria-hidden="true" />
              <span>Creating...</span>
            </>
          ) : (
            <span>Create Event</span>
          )}
        </button>
      </form>
    </section>
  );
}
