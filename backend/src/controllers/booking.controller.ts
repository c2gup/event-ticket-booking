import type { Request, Response } from "express";
import {
  bookEventTickets,
  cancelBooking,
  getUserBookings,
} from "../services/booking.service.js";
import { AppError } from "../utils/app-error.js";
import type { BookEventInput } from "../validators/booking.validator.js";

/**
 * Handles ticket booking requests for an event.
 */
export const book = async (req: Request, res: Response): Promise<void> => {
  if (!req.user) {
    throw new AppError(401, "Authentication required");
  }

  const eventId = typeof req.params.id === "string" ? req.params.id : "";
  const { tickets } = req.body as BookEventInput;

  const booking = await bookEventTickets(req.user.userId, eventId, tickets);

  res.status(201).json({
    success: true,
    message: "Booking confirmed",
    data: booking,
  });
};

/**
 * Handles retrieving all bookings belonging to the authenticated user.
 */
export const getMyBookings = async (req: Request, res: Response): Promise<void> => {
  if (!req.user) {
    throw new AppError(401, "Authentication required");
  }

  const bookings = await getUserBookings(req.user.userId);

  res.status(200).json({
    success: true,
    data: bookings,
  });
};

/**
 * Handles cancelling an existing booking owned by the authenticated user.
 */
export const cancel = async (req: Request, res: Response): Promise<void> => {
  if (!req.user) {
    throw new AppError(401, "Authentication required");
  }

  const bookingId = typeof req.params.id === "string" ? req.params.id : "";
  const updatedBooking = await cancelBooking(req.user.userId, bookingId);

  res.status(200).json({
    success: true,
    data: updatedBooking,
  });
};
