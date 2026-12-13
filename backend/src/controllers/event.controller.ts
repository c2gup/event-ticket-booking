import type { Request, Response } from "express";
import {
  addEventSeats,
  createEvent,
  deleteEvent,
  getUpcomingEvents,
  searchUpcomingEvents,
  updateEvent,
} from "../services/event.service.js";
import type {
  AddSeatsInput,
  CreateEventInput,
  SearchEventsQuery,
  UpdateEventInput,
} from "../validators/event.validator.js";

/**
 * Handles event creation requests.
 */
export const create = async (req: Request, res: Response): Promise<void> => {
  const event = await createEvent(req.body as CreateEventInput);

  res.status(201).json({
    success: true,
    message: "Event created successfully",
    data: event,
  });
};

/**
 * Handles listing upcoming events.
 */
export const list = async (_req: Request, res: Response): Promise<void> => {
  const events = await getUpcomingEvents();

  res.status(200).json({
    success: true,
    data: events,
  });
};

/**
 * Handles searching upcoming events by query filters.
 */
export const search = async (_req: Request, res: Response): Promise<void> => {
  const filters = (res.locals.query ?? {}) as SearchEventsQuery;
  const events = await searchUpcomingEvents(filters);

  res.status(200).json({
    success: true,
    data: events,
  });
};

/**
 * Handles updating an existing event by ID.
 */
export const update = async (req: Request, res: Response): Promise<void> => {
  const eventId = typeof req.params.id === "string" ? req.params.id : "";
  const updatedEvent = await updateEvent(eventId, req.body as UpdateEventInput);

  res.status(200).json({
    success: true,
    data: updatedEvent,
  });
};

/**
 * Handles deleting an existing event by ID.
 */
export const remove = async (req: Request, res: Response): Promise<void> => {
  const eventId = typeof req.params.id === "string" ? req.params.id : "";
  await deleteEvent(eventId);

  res.status(200).json({
    success: true,
    message: "Event deleted successfully",
  });
};

/**
 * Handles adding seats to an existing event.
 */
export const addSeats = async (req: Request, res: Response): Promise<void> => {
  const eventId = typeof req.params.id === "string" ? req.params.id : "";
  const { seats } = req.body as AddSeatsInput;
  const updatedEvent = await addEventSeats(eventId, seats);

  res.status(200).json({
    success: true,
    data: updatedEvent,
  });
};
