import {
  Mic2,
  Music,
  Theater,
  Trophy,
  type LucideIcon,
} from 'lucide-react';
import type { EventCategory } from '../types';

export interface CategoryMeta {
  value: EventCategory;
  label: string;
  badge: string;
  gradientClass: string;
  icon: LucideIcon;
}

export const EVENT_CATEGORY_META: Record<EventCategory, CategoryMeta> = {
  concert: {
    value: 'concert',
    label: 'Concerts',
    badge: 'Concert',
    gradientClass: 'from-[#00363F] via-[#00515E] to-[#0F6B7A]',
    icon: Music,
  },
  conference: {
    value: 'conference',
    label: 'Conferences',
    badge: 'Conference',
    gradientClass: 'from-[#181C1E] via-[#0F4C5C] to-[#00515E]',
    icon: Mic2,
  },
  sports: {
    value: 'sports',
    label: 'Sports',
    badge: 'Sports',
    gradientClass: 'from-[#571A00] via-[#A73A00] to-[#0F4C5C]',
    icon: Trophy,
  },
  theatre: {
    value: 'theatre',
    label: 'Theatre',
    badge: 'Theatre',
    gradientClass: 'from-[#2B1B3D] via-[#5B2333] to-[#00515E]',
    icon: Theater,
  },
};

export const EVENT_CATEGORIES: CategoryMeta[] = [
  EVENT_CATEGORY_META.concert,
  EVENT_CATEGORY_META.conference,
  EVENT_CATEGORY_META.sports,
  EVENT_CATEGORY_META.theatre,
];

export const formatEventDate = (isoDate: string): string => {
  const date = new Date(isoDate);
  if (Number.isNaN(date.getTime())) {
    return isoDate;
  }

  const weekday = new Intl.DateTimeFormat('en-US', {
    weekday: 'short',
  })
    .format(date)
    .toUpperCase();

  const monthDay = new Intl.DateTimeFormat('en-US', {
    month: 'short',
    day: 'numeric',
  })
    .format(date)
    .toUpperCase();

  const time = new Intl.DateTimeFormat('en-US', {
    hour: 'numeric',
    minute: '2-digit',
  }).format(date);

  return `${weekday}, ${monthDay} · ${time}`;
};

export const formatTicketPrice = (price: number): string => {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    minimumFractionDigits: Number.isInteger(price) ? 0 : 2,
    maximumFractionDigits: 2,
  }).format(price);
};

export const getUpcomingWeekendRange = (): {
  startDate: string;
  endDate: string;
} => {
  const now = new Date();
  const day = now.getDay(); // 0 = Sun ... 5 = Fri, 6 = Sat

  const start = new Date(now);
  if (day < 5) {
    start.setDate(now.getDate() + (5 - day));
    start.setHours(0, 0, 0, 0);
  }

  const end = new Date(start);
  const daysToSunday = day === 0 ? 0 : 7 - (day >= 5 ? day : 5);
  end.setDate(start.getDate() + daysToSunday);
  end.setHours(23, 59, 59, 999);

  return {
    startDate: start.toISOString(),
    endDate: end.toISOString(),
  };
};

export const toDateTimeLocalValue = (isoDate: string): string => {
  const date = new Date(isoDate);
  if (Number.isNaN(date.getTime())) {
    return '';
  }

  const pad = (n: number) => String(n).padStart(2, '0');
  const year = date.getFullYear();
  const month = pad(date.getMonth() + 1);
  const day = pad(date.getDate());
  const hours = pad(date.getHours());
  const minutes = pad(date.getMinutes());

  return `${year}-${month}-${day}T${hours}:${minutes}`;
};

export const toLocalDatePart = (isoDate: string): string => {
  const value = toDateTimeLocalValue(isoDate);
  return value ? value.split('T')[0] ?? '' : '';
};

export const toLocalTimePart = (isoDate: string): string => {
  const value = toDateTimeLocalValue(isoDate);
  return value ? value.split('T')[1] ?? '' : '';
};

export const getDefaultFutureDatePart = (): string => {
  const tomorrow = new Date();
  tomorrow.setDate(tomorrow.getDate() + 1);
  return toLocalDatePart(tomorrow.toISOString());
};

export const combineLocalDateAndTimeToIso = (
  datePart: string,
  timePart: string
): string | null => {
  if (!datePart || !timePart) {
    return null;
  }
  const parsed = new Date(`${datePart}T${timePart}`);
  if (Number.isNaN(parsed.getTime())) {
    return null;
  }
  return parsed.toISOString();
};

export const toIsoDateString = (localValue: string): string => {
  const parsed = new Date(localValue);
  if (Number.isNaN(parsed.getTime())) {
    return localValue;
  }
  return parsed.toISOString();
};
