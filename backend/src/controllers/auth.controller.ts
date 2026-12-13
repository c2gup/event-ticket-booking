import type { Request, Response } from "express";
import { registerSchema } from "../validators/auth.validator.js";
import { registerUser } from "../services/auth.service.js";

/**
 * Handles user registration requests.
 */
export const register = async (req: Request, res: Response): Promise<void> => {
  const parsed = registerSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({
      success: false,
      message: "Validation failed",
      errors: parsed.error.issues,
    });
    return;
  }

  const result = await registerUser(parsed.data);

  res.status(201).json({
    success: true,
    message: "User registered successfully",
    data: result,
  });
};
