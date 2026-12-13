import type { NextFunction, Request, RequestHandler, Response } from "express";
import type { ZodType } from "zod";

const validateSource = <T>(
  schema: ZodType<T>,
  getData: (req: Request) => unknown,
  onSuccess: (req: Request, res: Response, data: T) => void
): RequestHandler => {
  return (req: Request, res: Response, next: NextFunction): void => {
    const parsed = schema.safeParse(getData(req));
    if (!parsed.success) {
      res.status(400).json({
        success: false,
        message: "Validation failed",
        errors: parsed.error.issues,
      });
      return;
    }

    onSuccess(req, res, parsed.data);
    next();
  };
};

/**
 * Validates `req.body` against a Zod schema and replaces it with parsed data.
 */
export const validateBody = <T>(schema: ZodType<T>): RequestHandler => {
  return validateSource(schema, (req) => req.body, (req, _res, data) => {
    req.body = data;
  });
};

/**
 * Validates `req.query` against a Zod schema and stores parsed data in `res.locals.query`.
 */
export const validateQuery = <T>(schema: ZodType<T>): RequestHandler => {
  return validateSource(schema, (req) => req.query, (_req, res, data) => {
    res.locals.query = data;
  });
};
