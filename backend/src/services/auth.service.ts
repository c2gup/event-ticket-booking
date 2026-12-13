import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { User } from "../models/user.model.js";
import type { RegisterInput } from "../validators/auth.validator.js";

const SALT_ROUNDS = 10;

const getJwtSecret = (): string => {
  const secret = process.env.JWT_SECRET;
  if (secret) {
    return secret;
  }
  if (process.env.NODE_ENV === "production") {
    throw new Error("JWT_SECRET environment variable is not defined");
  }
  return "dev-jwt-secret";
};

export interface AuthUserDTO {
  id: string;
  name: string;
  email: string;
  role: "user" | "admin";
}

export interface RegisterResult {
  user: AuthUserDTO;
  token: string;
}

/**
 * Registers a new user, hashes their password, and issues a JWT token.
 */
export const registerUser = async (input: RegisterInput): Promise<RegisterResult> => {
  const hashedPassword = await bcrypt.hash(input.password, SALT_ROUNDS);

  const createdUser = await User.create({
    name: input.name,
    email: input.email,
    password: hashedPassword,
  });

  const token = jwt.sign(
    { userId: createdUser._id.toString(), role: createdUser.role },
    getJwtSecret(),
    { expiresIn: "7d" }
  );

  return {
    user: {
      id: createdUser._id.toString(),
      name: createdUser.name,
      email: createdUser.email,
      role: createdUser.role,
    },
    token,
  };
};
