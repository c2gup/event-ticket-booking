import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { User } from "../models/user.model.js";
import { AppError } from "../utils/app-error.js";
import type { LoginInput, RegisterInput } from "../validators/auth.validator.js";

export const SALT_ROUNDS = 10;
const JWT_EXPIRES_IN = "7d";

export const getJwtSecret = (): string => {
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

export interface AuthResult {
  user: AuthUserDTO;
  token: string;
}

const signAuthToken = (userId: string, role: AuthUserDTO["role"]): string => {
  return jwt.sign({ userId, role }, getJwtSecret(), {
    expiresIn: JWT_EXPIRES_IN,
  });
};

const toAuthUserDTO = (user: {
  _id: { toString(): string };
  name: string;
  email: string;
  role: AuthUserDTO["role"];
}): AuthUserDTO => ({
  id: user._id.toString(),
  name: user.name,
  email: user.email,
  role: user.role,
});

const isDuplicateKeyError = (error: unknown): boolean => {
  return (
    typeof error === "object" &&
    error !== null &&
    "code" in error &&
    (error as { code?: unknown }).code === 11000
  );
};

/**
 * Registers a new user, hashes their password, and issues a JWT token.
 */
export const registerUser = async (input: RegisterInput): Promise<AuthResult> => {
  const hashedPassword = await bcrypt.hash(input.password, SALT_ROUNDS);

  let createdUser;
  try {
    createdUser = await User.create({
      name: input.name,
      email: input.email,
      password: hashedPassword,
    });
  } catch (error) {
    if (isDuplicateKeyError(error)) {
      throw new AppError(409, "Email already registered");
    }
    throw error;
  }

  const user = toAuthUserDTO(createdUser);
  const token = signAuthToken(user.id, user.role);

  return { user, token };
};

/**
 * Authenticates an existing user by email and password and issues a JWT token.
 */
export const loginUser = async (input: LoginInput): Promise<AuthResult> => {
  const existingUser = await User.findOne({ email: input.email }).select("+password");

  if (!existingUser) {
    throw new AppError(401, "Invalid email or password");
  }

  const isPasswordValid = await bcrypt.compare(input.password, existingUser.password);
  if (!isPasswordValid) {
    throw new AppError(401, "Invalid email or password");
  }

  const user = toAuthUserDTO(existingUser);
  const token = signAuthToken(user.id, user.role);

  return { user, token };
};
