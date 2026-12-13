import { z } from "zod";

export const createEventSchema = z.object({
  eventCode: z.string().trim().min(1, "Event code is required").toUpperCase(),
  name: z.string().trim().min(1, "Event name is required"),
  venue: z.string().trim().min(1, "Venue is required"),
  category: z.enum(["concert", "conference", "sports", "theatre"]),
  date: z.coerce.date(),
  ticketPrice: z.number().min(0, "Ticket price must be non-negative"),
  totalSeats: z
    .number()
    .int("Total seats must be a whole number")
    .min(0, "Total seats must be non-negative"),
});

export type CreateEventInput = z.infer<typeof createEventSchema>;

export const updateEventSchema = createEventSchema.omit({ eventCode: true }).partial();

export type UpdateEventInput = z.infer<typeof updateEventSchema>;

export const addSeatsSchema = z.object({
  seats: z
    .number()
    .int("Seats must be a whole number")
    .min(1, "At least 1 seat must be added"),
});

export type AddSeatsInput = z.infer<typeof addSeatsSchema>;
