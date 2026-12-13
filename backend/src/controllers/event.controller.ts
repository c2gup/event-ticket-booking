import type { Request, Response } from "express";
import { createEvent } from "../services/event.service.js";
import type { CreateEventInput } from "../validators/event.validator.js";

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
