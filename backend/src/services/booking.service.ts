import mongoose from "mongoose";
import { Booking } from "../models/booking.model.js";
import { Event } from "../models/event.model.js";
import { AppError } from "../utils/app-error.js";

/**
 * Books event tickets atomically, preventing overselling and rolling back seats if booking creation fails.
 */
export const bookEventTickets = async (
  userId: string,
  eventId: string,
  tickets: number
) => {
  if (!mongoose.isValidObjectId(eventId)) {
    throw new AppError(400, "Invalid event ID");
  }

  const now = new Date();
  const updatedEvent = await Event.findOneAndUpdate(
    {
      _id: eventId,
      date: { $gt: now },
      availableSeats: { $gte: tickets },
    },
    { $inc: { availableSeats: -tickets } },
    { returnDocument: "after" }
  );

  if (!updatedEvent) {
    const existingEvent = await Event.findById(eventId);
    if (!existingEvent) {
      throw new AppError(404, "Event not found");
    }
    if (existingEvent.date <= now) {
      throw new AppError(400, "Cannot book tickets for a past or started event");
    }
    throw new AppError(400, "Not enough available seats");
  }

  try {
    return await Booking.create({
      user: userId,
      event: updatedEvent._id,
      tickets,
      totalPrice: updatedEvent.ticketPrice * tickets,
      status: "confirmed",
    });
  } catch (error) {
    // Restore deducted seats when booking creation fails on standalone MongoDB without transactions.
    await Event.findByIdAndUpdate(updatedEvent._id, {
      $inc: { availableSeats: tickets },
    });
    throw error;
  }
};

/**
 * Retrieves all bookings (confirmed and cancelled) for a given user, newest first, with event details populated.
 */
export const getUserBookings = async (userId: string) => {
  return Booking.find({ user: userId })
    .populate("event", "eventCode name venue category date ticketPrice")
    .sort({ bookedAt: -1 });
};
