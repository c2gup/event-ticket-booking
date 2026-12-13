import { Calendar, MapPin, Sparkles } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useAuth } from '../../hooks/useAuth';
import type { EventItem } from '../../types';
import {
  EVENT_CATEGORY_META,
  formatEventDate,
  formatTicketPrice,
} from '../../utils/event-formatters';

interface EventSpotlightCardProps {
  event: EventItem | null;
  isLoading: boolean;
  onBookClick: (event: EventItem) => void;
}

export function EventSpotlightCard({
  event,
  isLoading,
  onBookClick,
}: EventSpotlightCardProps) {
  const { user } = useAuth();
  if (isLoading) {
    return (
      <div
        aria-busy="true"
        aria-label="Loading featured upcoming event"
        className="flex flex-col overflow-hidden rounded-xl border border-light-outline-variant bg-light-surface-container-lowest"
      >
        <div className="aspect-[16/9] animate-pulse bg-light-surface-container" />
        <div className="space-y-3 p-6">
          <div className="h-3.5 w-36 animate-pulse rounded bg-light-surface-container" />
          <div className="h-7 w-3/4 animate-pulse rounded bg-light-surface-container" />
          <div className="h-4 w-1/2 animate-pulse rounded bg-light-surface-container" />
          <div className="flex items-center justify-between border-t border-light-outline-variant pt-4">
            <div className="h-8 w-24 animate-pulse rounded bg-light-surface-container" />
            <div className="h-10 w-32 animate-pulse rounded-full bg-light-surface-container" />
          </div>
        </div>
      </div>
    );
  }

  if (!event) {
    return (
      <article className="flex flex-col overflow-hidden rounded-xl border border-light-outline-variant bg-light-surface-container-lowest">
        <div className="relative flex aspect-[16/9] items-center justify-center bg-gradient-to-br from-[#00363F] via-[#00515E] to-[#0F6B7A] p-6 text-white">
          <div className="text-center">
            <Sparkles className="mx-auto size-10 text-light-inverse-primary" aria-hidden="true" />
            <p className="mt-3 font-headline text-xl font-semibold">
              Upcoming Season Opening Soon
            </p>
            <p className="mt-1 text-xs text-white/80">
              No future events are published yet.
            </p>
          </div>
        </div>
        <div className="flex items-center justify-between gap-4 p-6">
          <p className="text-sm text-light-on-surface-variant">
            {user?.role === 'admin'
              ? 'Publish new upcoming events from your admin dashboard.'
              : 'Check back soon for newly announced live events.'}
          </p>
          {user?.role === 'admin' && (
            <Link
              to="/admin"
              className="inline-flex shrink-0 items-center rounded-full bg-light-primary px-4 py-2 text-sm font-semibold text-light-on-primary transition-colors hover:bg-light-primary-container"
            >
              Create Event
            </Link>
          )}
        </div>
      </article>
    );
  }

  const meta = EVENT_CATEGORY_META[event.category];
  const CategoryIcon = meta.icon;
  const isSoldOut = event.availableSeats <= 0;

  return (
    <article className="flex flex-col overflow-hidden rounded-xl border border-light-outline-variant bg-light-surface-container-lowest">
      <div
        className={`relative aspect-[16/9] overflow-hidden bg-gradient-to-br ${meta.gradientClass}`}
      >
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-[radial-gradient(rgba(255,255,255,0.14)_1px,transparent_1px)] [background-size:20px_20px] opacity-35"
        />
        <div
          aria-hidden="true"
          className="absolute right-6 bottom-4 text-white/20"
        >
          <CategoryIcon className="size-28 stroke-[1.2]" />
        </div>

        <span className="absolute top-3 left-3 rounded-sm border border-light-outline-variant bg-light-surface-container-lowest px-2.5 py-1 text-xs font-semibold text-light-on-surface">
          Featured &middot; {meta.badge}
        </span>
        <span className="absolute top-3 right-3 rounded-sm bg-black/45 px-2.5 py-1 font-mono text-xs font-medium text-white backdrop-blur-xs">
          {event.eventCode}
        </span>
      </div>

      <div className="flex flex-col gap-4 p-6">
        <header className="flex flex-col gap-1">
          <p className="inline-flex items-center gap-1.5 font-mono text-xs font-medium text-light-primary tabular-nums">
            <Calendar className="size-3.5" aria-hidden="true" />
            <span>{formatEventDate(event.date)}</span>
          </p>
          <h2 className="font-headline text-2xl font-semibold text-balance text-light-on-surface">
            {event.name}
          </h2>
          <p className="inline-flex items-center gap-1.5 text-xs text-light-on-surface-variant">
            <MapPin className="size-3.5 shrink-0 text-light-outline" aria-hidden="true" />
            <span>{event.venue}</span>
          </p>
        </header>

        <footer className="flex items-center justify-between gap-4 border-t border-light-outline-variant pt-4">
          <div className="flex flex-col">
            <span className="text-base font-semibold text-light-on-surface tabular-nums">
              {formatTicketPrice(event.ticketPrice)}
            </span>
            <span
              className={`font-mono text-xs tabular-nums ${
                isSoldOut
                  ? 'font-medium text-light-error'
                  : 'text-light-secondary'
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
            className="inline-flex items-center justify-center gap-2 rounded-full bg-light-primary px-5 py-2.5 text-sm font-semibold text-light-on-primary transition-colors hover:bg-light-primary-container disabled:cursor-not-allowed disabled:bg-light-surface-container-highest disabled:text-light-outline"
          >
            {isSoldOut ? 'Sold Out' : 'Book Tickets'}
          </button>
        </footer>
      </div>
    </article>
  );
}
