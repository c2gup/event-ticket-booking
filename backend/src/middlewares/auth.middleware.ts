import type { NextFunction, Request, RequestHandler, Response } from "express";
import jwt from "jsonwebtoken";
import type { JwtPayload } from "jsonwebtoken";
import { getJwtSecret } from "../services/auth.service.js";
import type { AuthUserDTO } from "../services/auth.service.js";
import { AppError } from "../utils/app-error.js";

export interface AuthenticatedUser {
  userId: string;
  role: AuthUserDTO["role"];
}

declare global {
  namespace Express {
    interface Request {
      user?: AuthenticatedUser | undefined;
    }
  }
}

/**
 * Verifies the Bearer JWT from the Authorization header and attaches `req.user`.
 */
export const authenticate = (
  req: Request,
  _res: Response,
  next: NextFunction
): void => {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith("Bearer ")) {
    throw new AppError(401, "Authentication token is required");
  }

  const token = authHeader.slice("Bearer ".length).trim();
  if (!token) {
    throw new AppError(401, "Authentication token is required");
  }

  try {
    const decoded = jwt.verify(token, getJwtSecret()) as JwtPayload;
    if (
      typeof decoded !== "object" ||
      decoded === null ||
      typeof decoded.userId !== "string" ||
      (decoded.role !== "user" && decoded.role !== "admin")
    ) {
      throw new AppError(401, "Invalid or expired token");
    }

    req.user = {
      userId: decoded.userId,
      role: decoded.role,
    };
    next();
  } catch (error) {
    if (error instanceof AppError) {
      throw error;
    }
    throw new AppError(401, "Invalid or expired token");
  }
};

/**
 * Restricts route access to users with one of the allowed roles.
 */
export const authorizeRoles = (
  ...allowedRoles: AuthUserDTO["role"][]
): RequestHandler => {
  return (req: Request, _res: Response, next: NextFunction): void => {
    if (!req.user) {
      throw new AppError(401, "Authentication required");
    }
    if (!allowedRoles.includes(req.user.role)) {
      throw new AppError(403, "Forbidden: insufficient permissions");
    }
    next();
  };
};
