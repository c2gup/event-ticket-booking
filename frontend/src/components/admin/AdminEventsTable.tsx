import { CalendarX2, Pencil, Search, Trash2 } from 'lucide-react';
import type { EventItem } from '../../types';
import {
  EVENT_CATEGORY_META,
  formatEventDate,
  formatTicketPrice,
} from '../../utils/event-formatters';

interface AdminEventsTableProps {
  events: EventItem[];
  searchQuery: string;
  onSearchChange: (nextQuery: string) => void;
  isLoading: boolean;
  onViewDetails: (event: EventItem) => void;
  onAddSeats: (event: EventItem) => void;
  onEdit: (event: EventItem) => void;
  onDelete: (event: EventItem) => void;
}

export function AdminEventsTable({
  events,
  searchQuery,
  onSearchChange,
  isLoading,
  onViewDetails,
  onAddSeats,
  onEdit,
  onDelete,
}: AdminEventsTableProps) {
  const normalizedQuery = searchQuery.trim().toLowerCase();
  const filteredEvents = events.filter((ev) => {
    if (!normalizedQuery) return true;
    return `${ev.name} ${ev.venue} ${ev.category} ${ev.eventCode}`
      .toLowerCase()
      .includes(normalizedQuery);
  });

  return (
    <section className="flex w-full flex-col overflow-hidden rounded-xl border border-light-outline-variant bg-light-surface-container-lowest">
      <header className="flex flex-col justify-between gap-4 border-b border-light-outline-variant p-6 sm:flex-row sm:items-center">
        <div>
          <h2
            id="manage-events-heading"
            className="font-headline text-2xl font-semibold text-light-on-surface"
          >
            Manage All Events
          </h2>
          <p className="mt-0.5 text-xs text-light-on-surface-variant">
            Inspect event details, add seats, edit listings, or remove events.
          </p>
        </div>

        <div className="relative flex items-center">
          <Search
            className="pointer-events-none absolute left-3 size-4 text-light-on-surface-variant"
            aria-hidden="true"
          />
          <input
            id="admin-search"
            type="search"
            value={searchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
            aria-label="Filter managed events"
            placeholder="Filter events..."
            className="w-full rounded-full border border-light-outline-variant bg-light-surface-container-low py-1.5 pr-4 pl-9 text-sm text-light-on-surface placeholder:text-light-on-surface-variant focus:border-light-primary focus:outline-none sm:w-56"
          />
        </div>
      </header>

      {isLoading ? (
        <div className="space-y-3 p-6" aria-busy="true" aria-label="Loading events">
          {[0, 1, 2, 3].map((row) => (
            <div
              key={row}
              className="h-14 animate-pulse rounded-lg bg-light-surface-container-low"
            />
          ))}
        </div>
      ) : filteredEvents.length === 0 ? (
        <div className="flex flex-col items-center gap-2 p-8 text-center">
          <CalendarX2
            className="size-9 text-light-on-surface-variant"
            aria-hidden="true"
          />
          <p className="text-base font-semibold text-light-on-surface">
            {normalizedQuery ? 'No matching events' : 'No upcoming events yet'}
          </p>
          <p className="text-xs text-light-on-surface-variant">
            {normalizedQuery
              ? 'Try another search term or clear the filter.'
              : 'Click "Add Event" above to publish your first upcoming event.'}
          </p>
        </div>
      ) : (
        <div
          tabIndex={0}
          role="region"
          aria-labelledby="manage-events-heading"
          className="overflow-x-auto"
        >
          <table className="w-full border-collapse text-left">
            <thead>
              <tr className="border-b border-light-outline-variant bg-light-surface-container-low">
                <th
                  scope="col"
                  className="px-6 py-3 text-xs font-semibold text-light-on-surface-variant"
                >
                  Event
                </th>
                <th
                  scope="col"
                  className="px-4 py-3 text-xs font-semibold text-light-on-surface-variant"
                >
                  Date &amp; Venue
                </th>
                <th
                  scope="col"
                  className="px-4 py-3 text-xs font-semibold text-light-on-surface-variant"
                >
                  Price
                </th>
                <th
                  scope="col"
                  className="px-4 py-3 text-xs font-semibold text-light-on-surface-variant"
                >
                  Seats Left
                </th>
                <th
                  scope="col"
                  className="px-6 py-3 text-right text-xs font-semibold text-light-on-surface-variant"
                >
                  Actions
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-light-outline-variant">
              {filteredEvents.map((ev) => {
                const meta = EVENT_CATEGORY_META[ev.category];
                const CategoryIcon = meta.icon;
                const isLowSeats = ev.availableSeats < 15;

                return (
                  <tr
                    key={ev._id}
                    className="transition-colors hover:bg-light-surface-container-low"
                  >
                    <th scope="row" className="px-6 py-3.5 font-normal">
                      <div className="flex items-center gap-3">
                        <span
                          aria-hidden="true"
                          className={`inline-flex h-9 w-11 shrink-0 items-center justify-center rounded-sm bg-gradient-to-br ${meta.gradientClass} text-white`}
                        >
                          <CategoryIcon className="size-4.5" />
                        </span>
                        <div className="flex min-w-0 flex-col">
                          <span className="truncate text-sm font-semibold text-light-on-surface">
                            {ev.name}
                          </span>
                          <span className="text-xs text-light-on-surface-variant">
                            <span className="font-mono">{ev.eventCode}</span>{' '}
                            &middot; {meta.badge}
                          </span>
                        </div>
                      </div>
                    </th>

                    <td className="px-4 py-3.5">
                      <div className="flex flex-col">
                        <span className="font-mono text-xs font-medium whitespace-nowrap text-light-primary tabular-nums">
                          {formatEventDate(ev.date)}
                        </span>
                        <span className="text-xs text-light-on-surface-variant">
                          {ev.venue}
                        </span>
                      </div>
                    </td>

                    <td className="px-4 py-3.5 text-sm font-semibold text-light-on-surface tabular-nums">
                      {formatTicketPrice(ev.ticketPrice)}
                    </td>

                    <td className="px-4 py-3.5">
                      <span
                        className={`font-mono text-xs font-medium whitespace-nowrap tabular-nums ${
                          isLowSeats
                            ? 'text-light-secondary'
                            : 'text-light-on-surface'
                        }`}
                      >
                        {ev.availableSeats} / {ev.totalSeats}
                      </span>
                    </td>

                    <td className="px-6 py-3.5 text-right">
                      <div className="inline-flex items-center justify-end gap-1.5">
                        <button
                          type="button"
                          onClick={() => onViewDetails(ev)}
                          className="inline-flex items-center rounded-full border border-light-outline-variant bg-light-surface-container-lowest px-2.5 py-1 text-xs font-semibold whitespace-nowrap text-light-on-surface transition-colors hover:border-light-primary"
                        >
                          Details
                        </button>
                        <button
                          type="button"
                          onClick={() => onAddSeats(ev)}
                          className="inline-flex items-center rounded-full border border-light-outline-variant bg-light-surface-container-lowest px-2.5 py-1 text-xs font-semibold whitespace-nowrap text-light-primary transition-colors hover:border-light-primary"
                        >
                          + Seats
                        </button>
                        <button
                          type="button"
                          onClick={() => onEdit(ev)}
                          aria-label={`Edit ${ev.name}`}
                          className="inline-flex size-8 items-center justify-center rounded-full text-light-on-surface-variant transition-colors hover:bg-light-surface-variant hover:text-light-on-surface"
                        >
                          <Pencil className="size-4" aria-hidden="true" />
                        </button>
                        <button
                          type="button"
                          onClick={() => onDelete(ev)}
                          aria-label={`Delete ${ev.name}`}
                          className="inline-flex size-8 items-center justify-center rounded-full text-light-on-surface-variant transition-colors hover:bg-light-error-container hover:text-light-on-error-container"
                        >
                          <Trash2 className="size-4" aria-hidden="true" />
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}
