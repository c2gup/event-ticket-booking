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

const emptyStringToUndefined = (value: unknown): unknown => {
  return typeof value === "string" && value.trim() === "" ? undefined : value;
};

export const searchEventsQuerySchema = z
  .object({
    name: z.preprocess(emptyStringToUndefined, z.string().trim().optional()),
    venue: z.preprocess(emptyStringToUndefined, z.string().trim().optional()),
    category: z.preprocess(
      emptyStringToUndefined,
      z.enum(["concert", "conference", "sports", "theatre"]).optional()
    ),
    startDate: z.preprocess(emptyStringToUndefined, z.coerce.date().optional()),
    endDate: z.preprocess(emptyStringToUndefined, z.coerce.date().optional()),
    minPrice: z.preprocess(
      emptyStringToUndefined,
      z.coerce.number().min(0, "minPrice must be non-negative").optional()
    ),
    maxPrice: z.preprocess(
      emptyStringToUndefined,
      z.coerce.number().min(0, "maxPrice must be non-negative").optional()
    ),
  })
  .refine(
    (data) => !data.startDate || !data.endDate || data.startDate <= data.endDate,
    {
      message: "startDate must be less than or equal to endDate",
      path: ["startDate"],
    }
  )
  .refine(
    (data) =>
      data.minPrice === undefined ||
      data.maxPrice === undefined ||
      data.minPrice <= data.maxPrice,
    {
      message: "minPrice must be less than or equal to maxPrice",
      path: ["minPrice"],
    }
  );

export type SearchEventsQuery = z.infer<typeof searchEventsQuerySchema>;
