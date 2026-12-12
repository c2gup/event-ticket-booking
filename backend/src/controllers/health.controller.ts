import type { Request, Response } from "express";

/**
 * Responds with the service health status.
 */
export const getHealth = (_req: Request, res: Response): void => {
  res.status(200).json({
    success: true,
    message: "Server is running",
  });
};
