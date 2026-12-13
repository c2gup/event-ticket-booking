import mongoose from "mongoose";
import { Booking } from "../models/booking.model.js";
import { Event } from "../models/event.model.js";
import { AppError } from "../utils/app-error.js";
import type { CreateEventInput, UpdateEventInput } from "../validators/event.validator.js";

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

/**
 * Updates supported fields of an existing event while preserving seat consistency.
 */
export const updateEvent = async (eventId: string, input: UpdateEventInput) => {
  if (!mongoose.isValidObjectId(eventId)) {
    throw new AppError(400, "Invalid event ID");
  }

  const event = await Event.findById(eventId);
  if (!event) {
    throw new AppError(404, "Event not found");
  }

  if (input.totalSeats !== undefined) {
    const bookedSeats = event.totalSeats - event.availableSeats;
    if (input.totalSeats < bookedSeats) {
      throw new AppError(400, "Total seats cannot be less than already booked seats");
    }
    event.totalSeats = input.totalSeats;
    event.availableSeats = input.totalSeats - bookedSeats;
  }

  if (input.name !== undefined) event.name = input.name;
  if (input.venue !== undefined) event.venue = input.venue;
  if (input.category !== undefined) event.category = input.category;
  if (input.date !== undefined) event.date = input.date;
  if (input.ticketPrice !== undefined) event.ticketPrice = input.ticketPrice;

  return event.save();
};

/**
 * Deletes an event by ID if it exists and has no confirmed bookings.
 */
export const deleteEvent = async (eventId: string): Promise<void> => {
  if (!mongoose.isValidObjectId(eventId)) {
    throw new AppError(400, "Invalid event ID");
  }

  const event = await Event.findById(eventId);
  if (!event) {
    throw new AppError(404, "Event not found");
  }

  const hasConfirmedBookings = await Booking.exists({
    event: event._id,
    status: "confirmed",
  });
  if (hasConfirmedBookings) {
    throw new AppError(409, "Cannot delete event with confirmed bookings");
  }

  await event.deleteOne();
};

/**
 * Atomically increases totalSeats and availableSeats for an existing event.
 */
export const addEventSeats = async (eventId: string, seats: number) => {
  if (!mongoose.isValidObjectId(eventId)) {
    throw new AppError(400, "Invalid event ID");
  }

  const updatedEvent = await Event.findByIdAndUpdate(
    eventId,
    { $inc: { totalSeats: seats, availableSeats: seats } },
    { returnDocument: "after" }
  );

  if (!updatedEvent) {
    throw new AppError(404, "Event not found");
  }

  return updatedEvent;
};
