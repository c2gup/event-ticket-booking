import type { Request, Response } from "express";
import { loginUser, registerUser } from "../services/auth.service.js";
import type { LoginInput, RegisterInput } from "../validators/auth.validator.js";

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

/**
 * Handles user login requests.
 */
export const login = async (req: Request, res: Response): Promise<void> => {
  const result = await loginUser(req.body as LoginInput);

  res.status(200).json({
    success: true,
    message: "Login successful",
    data: result,
  });
};
