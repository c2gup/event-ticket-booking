import type { EventItem } from '../../types';

interface AdminMetricsProps {
  events: EventItem[];
}

export function AdminMetrics({ events }: AdminMetricsProps) {
  const totalEvents = events.length;
  const totalAvailableSeats = events.reduce(
    (sum, ev) => sum + ev.availableSeats,
    0
  );
  const lowCapacityCount = events.filter((ev) => ev.availableSeats < 15).length;

  return (
    <section
      aria-label="Event inventory summary"
      className="grid grid-cols-1 gap-6 sm:grid-cols-3"
    >
      <article className="flex flex-col gap-1 rounded-xl border border-light-outline-variant bg-light-surface-container-lowest p-6">
        <span className="text-xs font-semibold text-light-on-surface-variant">
          Upcoming Events
        </span>
        <span className="font-headline text-3xl font-semibold text-light-on-surface tabular-nums md:text-[34px] md:leading-[40px]">
          {totalEvents}
        </span>
        <span className="text-xs text-light-on-surface-variant">
          Active listings on Encore
        </span>
      </article>

      <article className="flex flex-col gap-1 rounded-xl border border-light-outline-variant bg-light-surface-container-lowest p-6">
        <span className="text-xs font-semibold text-light-on-surface-variant">
          Available Seats
        </span>
        <span className="font-headline text-3xl font-semibold text-light-primary tabular-nums md:text-[34px] md:leading-[40px]">
          {totalAvailableSeats}
        </span>
        <span className="text-xs text-light-on-surface-variant">
          Remaining across all events
        </span>
      </article>

      <article className="flex flex-col gap-1 rounded-xl border border-light-outline-variant bg-light-surface-container-lowest p-6">
        <span className="text-xs font-semibold text-light-on-surface-variant">
          Low Capacity Alerts
        </span>
        <span className="font-headline text-3xl font-semibold text-light-secondary tabular-nums md:text-[34px] md:leading-[40px]">
          {lowCapacityCount}
        </span>
        <span className="text-xs text-light-on-surface-variant">
          Events with fewer than 15 seats
        </span>
      </article>
    </section>
  );
}
