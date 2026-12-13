import type { PopulatedBooking } from '../../types';
import { formatEventDate } from '../../utils/event-formatters';

interface BookingsMetricsProps {
  bookings: PopulatedBooking[];
  nowMs: number;
}

export function BookingsMetrics({ bookings, nowMs }: BookingsMetricsProps) {
  const confirmedBookings = bookings.filter((b) => b.status === 'confirmed');
  const confirmedCount = confirmedBookings.length;
  const totalSeatsReserved = confirmedBookings.reduce(
    (sum, b) => sum + b.tickets,
    0
  );

  const nextBooking = confirmedBookings
    .filter((b) => b.event && new Date(b.event.date).getTime() > nowMs)
    .sort((a, b) => {
      const aDate = a.event?.date ?? '';
      const bDate = b.event?.date ?? '';
      return aDate.localeCompare(bDate);
    })[0];

  const nextEventDate = nextBooking?.event
    ? new Intl.DateTimeFormat('en-US', {
        weekday: 'short',
        month: 'short',
        day: 'numeric',
      }).format(new Date(nextBooking.event.date))
    : 'None scheduled';

  const nextEventSubtext = nextBooking?.event
    ? `${nextBooking.event.name} · ${
        formatEventDate(nextBooking.event.date).split('·')[1]?.trim() ?? ''
      }`
    : 'Book an event below';

  return (
    <section
      aria-label="Booking summary"
      className="grid grid-cols-1 gap-6 sm:grid-cols-3"
    >
      <article className="flex flex-col gap-1 rounded-xl border border-light-outline-variant bg-light-surface-container-lowest p-6">
        <span className="text-xs font-semibold text-light-on-surface-variant">
          Confirmed Bookings
        </span>
        <span className="font-headline text-3xl font-semibold text-light-primary tabular-nums md:text-[34px] md:leading-[40px]">
          {confirmedCount}
        </span>
        <span className="text-xs text-light-on-surface-variant">
          Active reservations
        </span>
      </article>

      <article className="flex flex-col gap-1 rounded-xl border border-light-outline-variant bg-light-surface-container-lowest p-6">
        <span className="text-xs font-semibold text-light-on-surface-variant">
          Total Seats Reserved
        </span>
        <span className="font-headline text-3xl font-semibold text-light-on-surface tabular-nums md:text-[34px] md:leading-[40px]">
          {totalSeatsReserved}
        </span>
        <span className="text-xs text-light-on-surface-variant">
          Across confirmed passes
        </span>
      </article>

      <article className="flex flex-col gap-1 rounded-xl border border-light-outline-variant bg-light-surface-container-lowest p-6">
        <span className="text-xs font-semibold text-light-on-surface-variant">
          Next Event
        </span>
        <span className="font-headline text-2xl font-semibold text-light-on-surface tabular-nums">
          {nextEventDate}
        </span>
        <span className="truncate text-xs text-light-on-surface-variant">
          {nextEventSubtext}
        </span>
      </article>
    </section>
  );
}
