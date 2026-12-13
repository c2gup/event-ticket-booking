import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type FormEvent,
} from 'react';
import {
  AlertCircle,
  Calendar,
  CalendarX2,
  MapPin,
  Search,
  SlidersHorizontal,
  Ticket,
  X,
} from 'lucide-react';
import { Link } from 'react-router-dom';
import { parseApiError } from '../api/api-error';
import {
  getUpcomingEvents,
  searchUpcomingEvents,
} from '../api/events.api';
import { BookTicketModal } from '../components/events/BookTicketModal';
import { EventCard } from '../components/events/EventCard';
import { EventSpotlightCard } from '../components/events/EventSpotlightCard';
import type {
  Booking,
  EventCategory,
  EventItem,
  SearchEventsQuery,
} from '../types';
import {
  EVENT_CATEGORIES,
  getUpcomingWeekendRange,
} from '../utils/event-formatters';

type CategoryFilter = 'all' | EventCategory;
type SortOption = 'date' | 'price-asc' | 'seats-asc';

interface FilterState {
  name: string;
  venue: string;
  category: CategoryFilter;
  startDate: string;
  endDate: string;
  minPrice: string;
  maxPrice: string;
}

const INITIAL_FILTERS: FilterState = {
  name: '',
  venue: '',
  category: 'all',
  startDate: '',
  endDate: '',
  minPrice: '',
  maxPrice: '',
};

const toSearchQuery = (filters: FilterState): SearchEventsQuery => {
  const query: SearchEventsQuery = {};
  if (filters.name.trim()) query.name = filters.name.trim();
  if (filters.venue.trim()) query.venue = filters.venue.trim();
  if (filters.category !== 'all') query.category = filters.category;
  if (filters.startDate) query.startDate = filters.startDate;
  if (filters.endDate) query.endDate = filters.endDate;
  if (filters.minPrice !== '') {
    const parsedMin = Number(filters.minPrice);
    if (!Number.isNaN(parsedMin)) query.minPrice = parsedMin;
  }
  if (filters.maxPrice !== '') {
    const parsedMax = Number(filters.maxPrice);
    if (!Number.isNaN(parsedMax)) query.maxPrice = parsedMax;
  }
  return query;
};

const hasActiveSearchFilters = (filters: FilterState): boolean => {
  return Boolean(
    filters.name.trim() ||
      filters.venue.trim() ||
      filters.category !== 'all' ||
      filters.startDate ||
      filters.endDate ||
      filters.minPrice !== '' ||
      filters.maxPrice !== ''
  );
};

export function EventsPage() {
  const [filters, setFilters] = useState<FilterState>(INITIAL_FILTERS);
  const [sortBy, setSortBy] = useState<SortOption>('date');
  const [showAdvancedFilters, setShowAdvancedFilters] = useState(false);

  const [allUpcomingEvents, setAllUpcomingEvents] = useState<EventItem[]>([]);
  const [events, setEvents] = useState<EventItem[]>([]);
  const [isInitialLoading, setIsInitialLoading] = useState(true);
  const [isFiltering, setIsFiltering] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const [selectedEventForBooking, setSelectedEventForBooking] =
    useState<EventItem | null>(null);
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const toastTimerRef = useRef<number | null>(null);
  const requestSeqRef = useRef(0);

  const fetchEvents = useCallback(
    async (nextFilters: FilterState, isFirstLoad = false) => {
      const requestId = ++requestSeqRef.current;
      if (isFirstLoad) {
        setIsInitialLoading(true);
      } else {
        setIsFiltering(true);
      }
      setErrorMessage(null);

      try {
        const useSearchEndpoint = hasActiveSearchFilters(nextFilters);
        const data = useSearchEndpoint
          ? await searchUpcomingEvents(toSearchQuery(nextFilters))
          : await getUpcomingEvents();

        if (requestId !== requestSeqRef.current) return;

        setEvents(data);
        if (!useSearchEndpoint) {
          setAllUpcomingEvents(data);
        }
      } catch (error) {
        if (requestId !== requestSeqRef.current) return;
        const parsed = parseApiError(error);
        setErrorMessage(parsed.message);
      } finally {
        if (requestId === requestSeqRef.current) {
          setIsInitialLoading(false);
          setIsFiltering(false);
        }
      }
    },
    []
  );

  useEffect(() => {
    let isCancelled = false;

    getUpcomingEvents()
      .then((data) => {
        if (isCancelled) return;
        setEvents(data);
        setAllUpcomingEvents(data);
      })
      .catch((error: unknown) => {
        if (isCancelled) return;
        const parsed = parseApiError(error);
        setErrorMessage(parsed.message);
      })
      .finally(() => {
        if (!isCancelled) {
          setIsInitialLoading(false);
        }
      });

    return () => {
      isCancelled = true;
      if (toastTimerRef.current !== null) {
        window.clearTimeout(toastTimerRef.current);
      }
    };
  }, []);

  const featuredEvent = useMemo(() => {
    if (allUpcomingEvents.length > 0) return allUpcomingEvents[0];
    if (events.length > 0) return events[0];
    return null;
  }, [allUpcomingEvents, events]);

  const quickVenues = useMemo(() => {
    const uniqueVenues: string[] = [];
    for (const item of allUpcomingEvents) {
      if (item.venue && !uniqueVenues.includes(item.venue)) {
        uniqueVenues.push(item.venue);
      }
      if (uniqueVenues.length === 2) break;
    }
    return uniqueVenues;
  }, [allUpcomingEvents]);

  const sortedEvents = useMemo(() => {
    const copy = [...events];
    if (sortBy === 'price-asc') {
      copy.sort((a, b) => a.ticketPrice - b.ticketPrice);
    } else if (sortBy === 'seats-asc') {
      copy.sort((a, b) => a.availableSeats - b.availableSeats);
    } else {
      copy.sort((a, b) => a.date.localeCompare(b.date));
    }
    return copy;
  }, [events, sortBy]);

  const applyAndFetchFilters = (updater: (prev: FilterState) => FilterState) => {
    const nextFilters = updater(filters);
    setFilters(nextFilters);
    void fetchEvents(nextFilters);
  };

  const handleSearchSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    void fetchEvents(filters);
  };

  const handleWeekendQuickFilter = () => {
    const weekend = getUpcomingWeekendRange();
    const isSameWeekend =
      Boolean(filters.startDate) &&
      filters.startDate.slice(0, 10) === weekend.startDate.slice(0, 10) &&
      filters.endDate.slice(0, 10) === weekend.endDate.slice(0, 10);

    applyAndFetchFilters((prev) => ({
      ...prev,
      startDate: isSameWeekend ? '' : weekend.startDate,
      endDate: isSameWeekend ? '' : weekend.endDate,
    }));
  };

  const handleResetFilters = () => {
    setFilters(INITIAL_FILTERS);
    void fetchEvents(INITIAL_FILTERS);
  };

  const handleBookingConfirmed = (
    booking: Booking<string>,
    bookedEvent: EventItem
  ) => {
    setSelectedEventForBooking(null);

    const updateSeatCount = (list: EventItem[]) =>
      list.map((item) =>
        item._id === bookedEvent._id
          ? {
              ...item,
              availableSeats: Math.max(0, item.availableSeats - booking.tickets),
            }
          : item
      );

    setEvents(updateSeatCount);
    setAllUpcomingEvents(updateSeatCount);

    setToastMessage(
      `Confirmed ${booking.tickets} ${
        booking.tickets === 1 ? 'ticket' : 'tickets'
      } for ${bookedEvent.name}.`
    );
    if (toastTimerRef.current !== null) {
      window.clearTimeout(toastTimerRef.current);
    }
    toastTimerRef.current = window.setTimeout(() => {
      setToastMessage(null);
    }, 5000);
  };

  const activeFiltersExist = hasActiveSearchFilters(filters);

  return (
    <div className="flex flex-1 flex-col">
      {/* Editorial Hero & Search */}
      <section className="border-b border-light-outline-variant bg-light-surface-container-low">
        <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 md:py-12 lg:px-8">
          <div className="grid grid-cols-1 items-center gap-8 lg:grid-cols-12 lg:gap-10">
            <div className="flex flex-col gap-6 lg:col-span-7">
              <div className="flex flex-col gap-4">
                <h1 className="font-display text-3xl leading-tight font-semibold tracking-tight text-balance text-light-on-surface md:text-5xl md:leading-[1.12]">
                  Live culture, curated nightly.
                </h1>
                <p className="max-w-prose text-base leading-relaxed text-pretty text-light-on-surface-variant">
                  Browse upcoming concerts, conferences, sports matchups, and
                  theatre performances with real-time seat availability.
                </p>
              </div>

              <search>
                <form
                  onSubmit={handleSearchSubmit}
                  role="search"
                  className="flex w-full max-w-xl items-center rounded-full border border-light-outline-variant bg-light-surface-container-lowest py-1.5 pr-1.5 pl-4 transition-colors focus-within:border-light-primary"
                >
                  <Search
                    className="mr-2 size-4.5 shrink-0 text-light-on-surface-variant"
                    aria-hidden="true"
                  />
                  <input
                    id="event-search-input"
                    name="name"
                    type="search"
                    value={filters.name}
                    onChange={(e) => {
                      const nextName = e.target.value;
                      setFilters((prev) => ({ ...prev, name: nextName }));
                      if (nextName === '' && filters.name !== '') {
                        void fetchEvents({ ...filters, name: '' });
                      }
                    }}
                    aria-label="Search upcoming events by name"
                    placeholder="Search upcoming events by name..."
                    className="min-w-0 flex-1 border-none bg-transparent p-0 text-sm text-light-on-surface placeholder:text-light-on-surface-variant focus:ring-0 focus:outline-none"
                  />
                  <button
                    type="submit"
                    className="inline-flex shrink-0 items-center justify-center rounded-full bg-light-primary px-5 py-2 text-sm font-semibold text-light-on-primary transition-colors hover:bg-light-primary-container"
                  >
                    Find Events
                  </button>
                </form>
              </search>

              <div className="flex flex-wrap items-center gap-2">
                <span className="mr-1 text-xs font-semibold text-light-on-surface-variant">
                  Quick filters:
                </span>
                {quickVenues.map((venue) => {
                  const isActive = filters.venue === venue;
                  return (
                    <button
                      key={venue}
                      type="button"
                      aria-pressed={isActive}
                      onClick={() =>
                        applyAndFetchFilters((prev) => ({
                          ...prev,
                          venue: isActive ? '' : venue,
                        }))
                      }
                      className={`inline-flex items-center gap-1.5 rounded-full border px-3.5 py-1 text-xs font-semibold transition-colors ${
                        isActive
                          ? 'border-light-primary bg-light-primary text-light-on-primary'
                          : 'border-light-outline-variant bg-light-surface-container-lowest text-light-on-surface hover:border-light-primary'
                      }`}
                    >
                      <MapPin className="size-3.5" aria-hidden="true" />
                      <span>{venue}</span>
                    </button>
                  );
                })}
                <button
                  type="button"
                  aria-pressed={Boolean(filters.startDate && filters.endDate)}
                  onClick={handleWeekendQuickFilter}
                  className={`inline-flex items-center gap-1.5 rounded-full border px-3.5 py-1 text-xs font-semibold transition-colors ${
                    filters.startDate && filters.endDate
                      ? 'border-light-primary bg-light-primary text-light-on-primary'
                      : 'border-light-outline-variant bg-light-surface-container-lowest text-light-on-surface hover:border-light-primary'
                  }`}
                >
                  <Calendar className="size-3.5" aria-hidden="true" />
                  <span>This Weekend</span>
                </button>
              </div>
            </div>

            <div className="lg:col-span-5">
              <EventSpotlightCard
                event={featuredEvent}
                isLoading={isInitialLoading}
                onBookClick={setSelectedEventForBooking}
              />
            </div>
          </div>
        </div>
      </section>

      {/* Upcoming Events Discovery Grid */}
      <section
        id="events"
        className="mx-auto flex w-full max-w-7xl flex-col gap-6 px-4 py-8 sm:px-6 md:py-12 lg:px-8"
      >
        {/* Category Chips + Sort + Advanced Filters Toggle */}
        <div className="flex flex-col justify-between gap-4 border-b border-light-outline-variant pb-5 lg:flex-row lg:items-center">
          <div
            className="flex flex-wrap items-center gap-2"
            role="group"
            aria-label="Filter events by category"
          >
            <button
              type="button"
              aria-pressed={filters.category === 'all'}
              onClick={() =>
                applyAndFetchFilters((prev) => ({ ...prev, category: 'all' }))
              }
              className={`inline-flex items-center gap-1.5 rounded-full px-4 py-1.5 text-xs font-semibold transition-colors ${
                filters.category === 'all'
                  ? 'bg-light-primary text-light-on-primary'
                  : 'border border-light-outline-variant bg-light-surface-container-lowest text-light-on-surface hover:border-light-primary hover:bg-light-surface-container-low'
              }`}
            >
              All Events
            </button>

            {EVENT_CATEGORIES.map(({ value, label }) => {
              const isSelected = filters.category === value;
              return (
                <button
                  key={value}
                  type="button"
                  aria-pressed={isSelected}
                  onClick={() =>
                    applyAndFetchFilters((prev) => ({
                      ...prev,
                      category: isSelected ? 'all' : value,
                    }))
                  }
                  className={`inline-flex items-center gap-1.5 rounded-full px-4 py-1.5 text-xs font-semibold transition-colors ${
                    isSelected
                      ? 'bg-light-primary text-light-on-primary'
                      : 'border border-light-outline-variant bg-light-surface-container-lowest text-light-on-surface hover:border-light-primary hover:bg-light-surface-container-low'
                  }`}
                >
                  {label}
                </button>
              );
            })}
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 lg:justify-end">
            <span className="font-mono text-xs text-light-on-surface-variant tabular-nums">
              {isInitialLoading
                ? 'Loading events...'
                : `${sortedEvents.length} ${
                    sortedEvents.length === 1
                      ? 'upcoming event'
                      : 'upcoming events'
                  }`}
            </span>

            <button
              type="button"
              aria-expanded={showAdvancedFilters}
              onClick={() => setShowAdvancedFilters((prev) => !prev)}
              className={`inline-flex items-center gap-1.5 rounded-full border px-3.5 py-1.5 text-xs font-semibold transition-colors ${
                showAdvancedFilters
                  ? 'border-light-primary bg-light-primary/10 text-light-primary'
                  : 'border-light-outline-variant bg-light-surface-container-lowest text-light-on-surface hover:border-light-primary'
              }`}
            >
              <SlidersHorizontal className="size-3.5" aria-hidden="true" />
              <span>Filters</span>
            </button>

            <select
              id="sort-select"
              aria-label="Sort events"
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as SortOption)}
              className="rounded-full border border-light-outline-variant bg-light-surface-container-lowest py-1.5 pr-8 pl-4 text-xs font-semibold text-light-on-surface focus:border-light-primary focus:outline-none"
            >
              <option value="date">Soonest first</option>
              <option value="price-asc">Price: Low to high</option>
              <option value="seats-asc">Fewest seats left</option>
            </select>
          </div>
        </div>

        {/* Collapsible Backend Multi-Filter Bar (venue, date range, price range) */}
        {showAdvancedFilters && (
          <form
            onSubmit={handleSearchSubmit}
            className="grid grid-cols-1 gap-4 rounded-xl border border-light-outline-variant bg-light-surface-container-lowest p-4 sm:grid-cols-2 lg:grid-cols-6"
          >
            <div className="space-y-1">
              <label
                htmlFor="filter-venue"
                className="block text-xs font-semibold text-light-on-surface-variant"
              >
                Venue
              </label>
              <input
                id="filter-venue"
                type="text"
                placeholder="e.g. Arena"
                value={filters.venue}
                onChange={(e) =>
                  setFilters((prev) => ({ ...prev, venue: e.target.value }))
                }
                className="w-full rounded-lg border border-light-outline-variant bg-light-surface px-3 py-2 text-sm text-light-on-surface"
              />
            </div>

            <div className="space-y-1">
              <label
                htmlFor="filter-start-date"
                className="block text-xs font-semibold text-light-on-surface-variant"
              >
                From date
              </label>
              <input
                id="filter-start-date"
                type="date"
                value={filters.startDate ? filters.startDate.slice(0, 10) : ''}
                onChange={(e) =>
                  setFilters((prev) => ({
                    ...prev,
                    startDate: e.target.value
                      ? new Date(`${e.target.value}T00:00:00.000Z`).toISOString()
                      : '',
                  }))
                }
                className="w-full rounded-lg border border-light-outline-variant bg-light-surface px-3 py-2 text-sm text-light-on-surface"
              />
            </div>

            <div className="space-y-1">
              <label
                htmlFor="filter-end-date"
                className="block text-xs font-semibold text-light-on-surface-variant"
              >
                To date
              </label>
              <input
                id="filter-end-date"
                type="date"
                value={filters.endDate ? filters.endDate.slice(0, 10) : ''}
                onChange={(e) =>
                  setFilters((prev) => ({
                    ...prev,
                    endDate: e.target.value
                      ? new Date(`${e.target.value}T23:59:59.999Z`).toISOString()
                      : '',
                  }))
                }
                className="w-full rounded-lg border border-light-outline-variant bg-light-surface px-3 py-2 text-sm text-light-on-surface"
              />
            </div>

            <div className="space-y-1">
              <label
                htmlFor="filter-min-price"
                className="block text-xs font-semibold text-light-on-surface-variant"
              >
                Min price ($)
              </label>
              <input
                id="filter-min-price"
                type="number"
                min={0}
                placeholder="0"
                value={filters.minPrice}
                onChange={(e) =>
                  setFilters((prev) => ({ ...prev, minPrice: e.target.value }))
                }
                className="w-full rounded-lg border border-light-outline-variant bg-light-surface px-3 py-2 text-sm text-light-on-surface"
              />
            </div>

            <div className="space-y-1">
              <label
                htmlFor="filter-max-price"
                className="block text-xs font-semibold text-light-on-surface-variant"
              >
                Max price ($)
              </label>
              <input
                id="filter-max-price"
                type="number"
                min={0}
                placeholder="500"
                value={filters.maxPrice}
                onChange={(e) =>
                  setFilters((prev) => ({ ...prev, maxPrice: e.target.value }))
                }
                className="w-full rounded-lg border border-light-outline-variant bg-light-surface px-3 py-2 text-sm text-light-on-surface"
              />
            </div>

            <div className="flex items-end gap-2">
              <button
                type="submit"
                className="flex-1 rounded-full bg-light-primary px-4 py-2 text-xs font-semibold text-light-on-primary transition-colors hover:bg-light-primary-container"
              >
                Apply
              </button>
              {activeFiltersExist && (
                <button
                  type="button"
                  onClick={handleResetFilters}
                  className="rounded-full border border-light-outline-variant px-3 py-2 text-xs font-semibold text-light-on-surface transition-colors hover:bg-light-surface-container-low"
                >
                  Clear
                </button>
              )}
            </div>
          </form>
        )}

        {/* API Error State */}
        {errorMessage && (
          <div
            role="alert"
            className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-light-error/30 bg-light-error-container/60 px-5 py-4 text-sm text-light-on-error-container"
          >
            <div className="flex items-center gap-2.5 font-medium">
              <AlertCircle className="size-5 shrink-0" aria-hidden="true" />
              <span>{errorMessage}</span>
            </div>
            <button
              type="button"
              onClick={() => void fetchEvents(filters)}
              className="rounded-full bg-light-error px-4 py-1.5 text-xs font-semibold text-light-on-error transition-opacity hover:opacity-90"
            >
              Retry
            </button>
          </div>
        )}

        {/* Event Grid / Loading Skeletons / Empty State */}
        {isInitialLoading || isFiltering ? (
          <div
            aria-busy="true"
            aria-label="Loading upcoming events"
            className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3"
          >
            {[0, 1, 2].map((idx) => (
              <div
                key={idx}
                className="flex flex-col overflow-hidden rounded border border-light-outline-variant bg-light-surface-container-lowest"
              >
                <div className="aspect-[16/10] animate-pulse bg-light-surface-container" />
                <div className="space-y-3 p-6">
                  <div className="h-3 w-32 animate-pulse rounded bg-light-surface-container" />
                  <div className="h-6 w-3/4 animate-pulse rounded bg-light-surface-container" />
                  <div className="h-4 w-1/2 animate-pulse rounded bg-light-surface-container" />
                  <div className="flex items-center justify-between border-t border-light-outline-variant pt-4">
                    <div className="h-8 w-20 animate-pulse rounded bg-light-surface-container" />
                    <div className="h-9 w-28 animate-pulse rounded-full bg-light-surface-container" />
                  </div>
                </div>
              </div>
            ))}
          </div>
        ) : sortedEvents.length === 0 ? (
          <div className="flex flex-col items-center gap-4 rounded-xl border border-light-outline-variant bg-light-surface-container-lowest p-10 text-center">
            <CalendarX2
              className="size-10 text-light-on-surface-variant"
              aria-hidden="true"
            />
            <h2 className="font-headline text-2xl font-semibold text-light-on-surface">
              {activeFiltersExist
                ? 'No upcoming events match your search'
                : 'No upcoming events available right now'}
            </h2>
            <p className="max-w-md text-sm text-light-on-surface-variant">
              {activeFiltersExist
                ? 'Try clearing your search filters or switching back to all categories.'
                : 'Check back soon for new upcoming concerts, conferences, sports, and theatre shows.'}
            </p>
            {activeFiltersExist && (
              <button
                type="button"
                onClick={handleResetFilters}
                className="inline-flex items-center justify-center rounded-full bg-light-primary px-5 py-2 text-sm font-semibold text-light-on-primary transition-colors hover:bg-light-primary-container"
              >
                Reset Filters
              </button>
            )}
          </div>
        ) : (
          <div className="grid grid-cols-1 items-stretch gap-6 md:grid-cols-2 lg:grid-cols-3">
            {sortedEvents.map((event) => (
              <EventCard
                key={event._id}
                event={event}
                onBookClick={setSelectedEventForBooking}
              />
            ))}
          </div>
        )}
      </section>

      <BookTicketModal
        event={selectedEventForBooking}
        onClose={() => setSelectedEventForBooking(null)}
        onBooked={handleBookingConfirmed}
      />

      {toastMessage && (
        <div
          role="status"
          className="fixed right-6 bottom-6 z-40 flex max-w-md items-center gap-3 rounded-xl border border-light-outline-variant bg-light-inverse-surface px-4 py-3 text-sm text-light-inverse-on-surface shadow-xl"
        >
          <Ticket
            className="size-5 shrink-0 text-light-inverse-primary"
            aria-hidden="true"
          />
          <div className="min-w-0 flex-1">
            <p className="font-medium">{toastMessage}</p>
            <Link
              to="/my-bookings"
              className="mt-0.5 inline-block text-xs font-semibold text-light-inverse-primary underline underline-offset-2"
            >
              View in My Bookings
            </Link>
          </div>
          <button
            type="button"
            onClick={() => setToastMessage(null)}
            aria-label="Dismiss notification"
            className="rounded-full p-1 text-light-inverse-on-surface/70 hover:text-light-inverse-on-surface"
          >
            <X className="size-4" aria-hidden="true" />
          </button>
        </div>
      )}
    </div>
  );
}
