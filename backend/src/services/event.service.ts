import { Event } from "../models/event.model.js";
import { AppError } from "../utils/app-error.js";
import type { CreateEventInput } from "../validators/event.validator.js";

const isDuplicateKeyError = (error: unknown): boolean => {
  return (
    typeof error === "object" &&
    error !== null &&
    "code" in error &&
    (error as { code?: unknown }).code === 11000
  );
};

/**
 * Creates a new event with uppercase eventCode and availableSeats initialized to totalSeats.
 */
export const createEvent = async (input: CreateEventInput) => {
  try {
    return await Event.create({
      eventCode: input.eventCode.toUpperCase(),
      name: input.name,
      venue: input.venue,
      category: input.category,
      date: input.date,
      ticketPrice: input.ticketPrice,
      totalSeats: input.totalSeats,
      availableSeats: input.totalSeats,
    });
  } catch (error) {
    if (isDuplicateKeyError(error)) {
      throw new AppError(409, "Event code already exists");
    }
    throw error;
  }
};

/**
 * Retrieves upcoming events with a date strictly in the future, ordered by date ascending.
 */
export const getUpcomingEvents = async () => {
  return Event.find({ date: { $gt: new Date() } }).sort({ date: 1 });
};

const escapeRegex = (value: string): string => {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
};

/**
 * Searches upcoming events by case-insensitive partial name match, ordered by date ascending.
 */
export const searchUpcomingEventsByName = async (name: string) => {
  const trimmedName = name.trim();
  const filter = trimmedName
    ? {
        date: { $gt: new Date() },
        name: { $regex: escapeRegex(trimmedName), $options: "i" },
      }
    : { date: { $gt: new Date() } };

  return Event.find(filter).sort({ date: 1 });
};
