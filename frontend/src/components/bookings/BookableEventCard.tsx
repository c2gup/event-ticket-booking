import { useState } from 'react';
import { Loader2, MapPin, Minus, Plus } from 'lucide-react';
import { parseApiError } from '../../api/api-error';
import { bookEventTickets } from '../../api/bookings.api';
import type { Booking, EventItem } from '../../types';
import {
  EVENT_CATEGORY_META,
  formatEventDate,
  formatTicketPrice,
} from '../../utils/event-formatters';
import { FormAlert } from '../common/FormAlert';

interface BookableEventCardProps {
  event: EventItem;
  onBooked: (booking: Booking<string>, event: EventItem) => void;
}

export function BookableEventCard({
  event,
  onBooked,
}: BookableEventCardProps) {
  const [quantity, setQuantity] = useState(1);
  const [isBooking, setIsBooking] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const meta = EVENT_CATEGORY_META[event.category];
  const CategoryIcon = meta.icon;
  const isSoldOut = event.availableSeats <= 0;
  const isLowSeats = !isSoldOut && event.availableSeats < 15;
  const maxSelectable = Math.max(1, event.availableSeats);
  const effectiveQty = Math.min(quantity, maxSelectable);

  const handleBook = async () => {
    if (isSoldOut || isBooking) return;

    setErrorMessage(null);
    setIsBooking(true);
    try {
      const created = await bookEventTickets(event._id, {
        tickets: effectiveQty,
      });
      setQuantity(1);
      onBooked(created, event);
    } catch (error) {
      setErrorMessage(parseApiError(error).message);
    } finally {
      setIsBooking(false);
    }
  };

  return (
    <article className="flex h-full flex-col overflow-hidden rounded border border-light-outline-variant bg-light-surface-container-lowest">
      <div
        className={`relative aspect-[16/10] overflow-hidden bg-gradient-to-br ${meta.gradientClass}`}
      >
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-[radial-gradient(rgba(255,255,255,0.14)_1px,transparent_1px)] [background-size:18px_18px] opacity-35"
        />
        <div
          aria-hidden="true"
          className="absolute right-4 bottom-3 text-white/20"
        >
          <CategoryIcon className="size-20 stroke-[1.25]" />
        </div>
        <span className="absolute top-3 left-3 rounded-sm border border-light-outline-variant bg-light-surface-container-lowest px-2.5 py-1 text-xs font-semibold text-light-on-surface">
          {meta.badge}
        </span>
        <span className="absolute top-3 right-3 rounded-sm bg-black/45 px-2 py-1 font-mono text-xs font-medium text-white backdrop-blur-xs">
          {event.eventCode}
        </span>
      </div>

      <div className="flex flex-1 flex-col gap-4 p-6">
        <header className="flex flex-col gap-1">
          <p className="font-mono text-xs font-medium text-light-primary tabular-nums">
            {formatEventDate(event.date)}
          </p>
          <h3 className="font-title text-xl font-semibold text-light-on-surface">
            {event.name}
          </h3>
          <p className="inline-flex items-center gap-1.5 text-xs text-light-on-surface-variant">
            <MapPin className="size-3.5 shrink-0 text-light-outline" aria-hidden="true" />
            <span>{event.venue}</span>
          </p>
        </header>

        {errorMessage && <FormAlert message={errorMessage} />}

        <div className="flex items-center justify-between rounded bg-light-surface-container-low px-3 py-2">
          <span className="text-xs font-semibold text-light-on-surface">
            Seats
          </span>
          <div className="inline-flex items-center gap-2">
            <button
              type="button"
              disabled={effectiveQty <= 1 || isSoldOut || isBooking}
              onClick={() => setQuantity((prev) => Math.max(1, prev - 1))}
              aria-label={`Decrease seats for ${event.name}`}
              className="flex size-7 items-center justify-center rounded-full border border-light-outline-variant bg-light-surface-container-lowest text-light-on-surface transition-colors hover:border-light-primary disabled:opacity-40"
            >
              <Minus className="size-3.5" aria-hidden="true" />
            </button>
            <span className="w-6 text-center font-mono text-xs font-semibold text-light-on-surface tabular-nums">
              {isSoldOut ? 0 : effectiveQty}
            </span>
            <button
              type="button"
              disabled={
                effectiveQty >= maxSelectable || isSoldOut || isBooking
              }
              onClick={() =>
                setQuantity((prev) => Math.min(maxSelectable, prev + 1))
              }
              aria-label={`Increase seats for ${event.name}`}
              className="flex size-7 items-center justify-center rounded-full border border-light-outline-variant bg-light-surface-container-lowest text-light-on-surface transition-colors hover:border-light-primary disabled:opacity-40"
            >
              <Plus className="size-3.5" aria-hidden="true" />
            </button>
          </div>
        </div>

        <footer className="mt-auto flex items-center justify-between gap-4 border-t border-light-outline-variant pt-4">
          <div className="flex flex-col">
            <span className="text-base font-semibold text-light-on-surface tabular-nums">
              {formatTicketPrice(event.ticketPrice * (isSoldOut ? 1 : effectiveQty))}
            </span>
            <span
              className={`font-mono text-xs tabular-nums ${
                isSoldOut
                  ? 'font-medium text-light-error'
                  : isLowSeats
                    ? 'font-medium text-light-secondary'
                    : 'text-light-on-surface-variant'
              }`}
            >
              {isSoldOut
                ? 'Sold out'
                : `${event.availableSeats} ${
                    event.availableSeats === 1 ? 'seat' : 'seats'
                  } left`}
            </span>
          </div>

          <button
            type="button"
            disabled={isSoldOut || isBooking}
            onClick={handleBook}
            className="inline-flex items-center justify-center gap-1.5 rounded-full bg-light-primary px-5 py-2 text-sm font-semibold text-light-on-primary transition-colors hover:bg-light-primary-container disabled:cursor-not-allowed disabled:opacity-50"
          >
            {isBooking ? (
              <>
                <Loader2 className="size-4 animate-spin" aria-hidden="true" />
                <span>Booking...</span>
              </>
            ) : isSoldOut ? (
              <span>Sold Out</span>
            ) : (
              <span>Book Tickets</span>
            )}
          </button>
        </footer>
      </div>
    </article>
  );
}
