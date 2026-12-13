import { MapPin } from 'lucide-react';
import type { EventItem } from '../../types';
import {
  EVENT_CATEGORY_META,
  formatEventDate,
  formatTicketPrice,
} from '../../utils/event-formatters';

interface EventCardProps {
  event: EventItem;
  onBookClick: (event: EventItem) => void;
}

export function EventCard({ event, onBookClick }: EventCardProps) {
  const meta = EVENT_CATEGORY_META[event.category];
  const CategoryIcon = meta.icon;
  const isSoldOut = event.availableSeats <= 0;
  const isLowSeats = !isSoldOut && event.availableSeats <= 15;

  return (
    <article className="flex h-full flex-col overflow-hidden rounded border border-light-outline-variant bg-light-surface-container-lowest transition-colors hover:border-light-primary">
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
          <h3 className="font-title text-xl font-semibold text-balance text-light-on-surface">
            {event.name}
          </h3>
          <p className="mt-0.5 inline-flex items-center gap-1.5 text-xs text-light-on-surface-variant">
            <MapPin className="size-3.5 shrink-0 text-light-outline" aria-hidden="true" />
            <span>{event.venue}</span>
          </p>
        </header>

        <footer className="mt-auto flex items-center justify-between gap-4 border-t border-light-outline-variant pt-4">
          <div className="flex flex-col">
            <span className="text-base font-semibold text-light-on-surface tabular-nums">
              {formatTicketPrice(event.ticketPrice)}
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
            disabled={isSoldOut}
            onClick={() => onBookClick(event)}
            className="inline-flex items-center justify-center rounded-full bg-light-primary px-5 py-2 text-sm font-semibold text-light-on-primary transition-colors hover:bg-light-primary-container disabled:cursor-not-allowed disabled:bg-light-surface-container-highest disabled:text-light-outline"
          >
            {isSoldOut ? 'Sold Out' : 'Book Tickets'}
          </button>
        </footer>
      </div>
    </article>
  );
}
