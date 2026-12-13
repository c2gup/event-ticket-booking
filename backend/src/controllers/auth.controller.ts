import type { Request, Response } from "express";
import { registerUser } from "../services/auth.service.js";
import type { RegisterInput } from "../validators/auth.validator.js";

/**
 * Handles user registration requests.
 */
export const register = async (req: Request, res: Response): Promise<void> => {
  const result = await registerUser(req.body as RegisterInput);

  res.status(201).json({
    success: true,
    message: "User registered successfully",
    data: result,
  });
};
