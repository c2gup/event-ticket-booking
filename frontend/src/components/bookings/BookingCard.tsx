import { Ticket } from 'lucide-react';
import type { PopulatedBooking } from '../../types';
import {
  EVENT_CATEGORY_META,
  formatEventDate,
  formatTicketPrice,
} from '../../utils/event-formatters';

interface BookingCardProps {
  booking: PopulatedBooking;
  nowMs: number;
  onViewTicket: (booking: PopulatedBooking) => void;
  onCancelClick: (booking: PopulatedBooking) => void;
}

export function BookingCard({
  booking,
  nowMs,
  onViewTicket,
  onCancelClick,
}: BookingCardProps) {
  const isConfirmed = booking.status === 'confirmed';
  const event = booking.event;
  const meta = event ? EVENT_CATEGORY_META[event.category] : null;
  const CategoryIcon = meta?.icon ?? Ticket;

  const hasEventStarted = event
    ? new Date(event.date).getTime() <= nowMs
    : true;

  const badgeClass = isConfirmed
    ? 'bg-light-surface-variant text-light-primary'
    : 'bg-light-error-container text-light-on-error-container';

  const eventCodeOrRef =
    event?.eventCode ?? booking._id.slice(-6).toUpperCase();

  return (
    <article className="flex flex-col gap-4 rounded-xl border border-light-outline-variant bg-light-surface-container-lowest p-6 sm:flex-row">
      <div
        aria-hidden="true"
        className={`flex h-28 w-full shrink-0 items-center justify-center rounded-lg bg-gradient-to-br sm:h-auto sm:w-32 ${
          meta?.gradientClass ?? 'from-[#00363F] via-[#00515E] to-[#0F6B7A]'
        } text-white/90`}
      >
        <CategoryIcon className="size-9 stroke-[1.5]" />
      </div>

      <div className="flex min-w-0 flex-1 flex-col justify-between gap-4">
        <div className="flex flex-col gap-1">
          <div className="flex items-center justify-between gap-2">
            <span className="font-mono text-xs text-light-on-surface-variant tabular-nums">
              {eventCodeOrRef}
            </span>
            <span
              className={`rounded-sm px-2.5 py-0.5 text-xs font-semibold ${badgeClass}`}
            >
              {isConfirmed ? 'Confirmed' : 'Cancelled'}
            </span>
          </div>

          <h3 className="truncate font-title text-lg font-semibold text-light-on-surface">
            {event ? event.name : 'Event unavailable'}
          </h3>

          {event && (
            <p className="font-mono text-xs text-light-primary tabular-nums">
              {formatEventDate(event.date)}
            </p>
          )}

          <p className="text-xs text-light-on-surface-variant">
            {event ? `${event.venue} · ` : ''}
            {booking.tickets} {booking.tickets === 1 ? 'seat' : 'seats'} &middot;{' '}
            {formatTicketPrice(booking.totalPrice)}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 border-t border-light-outline-variant pt-3">
          {isConfirmed ? (
            <>
              {event && (
                <button
                  type="button"
                  onClick={() => onViewTicket(booking)}
                  className="rounded-full bg-light-primary px-4 py-1.5 text-xs font-semibold text-light-on-primary transition-colors hover:bg-light-primary-container"
                >
                  View Ticket
                </button>
              )}
              {!hasEventStarted ? (
                <button
                  type="button"
                  onClick={() => onCancelClick(booking)}
                  className="rounded-full border border-light-outline-variant bg-light-surface-container-lowest px-4 py-1.5 text-xs font-semibold text-light-error transition-colors hover:bg-light-error-container"
                >
                  Cancel Booking
                </button>
              ) : (
                <span className="text-xs text-light-on-surface-variant">
                  Event has already started
                </span>
              )}
            </>
          ) : (
            <span className="text-xs text-light-on-surface-variant">
              Reservation cancelled
            </span>
          )}
        </div>
      </div>
    </article>
  );
}
