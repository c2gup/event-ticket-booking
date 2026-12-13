import { describe, it, expect } from "@jest/globals";
import express from "express";
import request from "supertest";
import { errorHandler } from "../../src/middlewares/error.middleware.js";

describe("JWT authentication middleware", () => {
  it("should reject requests to protected routes without a JWT token", async () => {
    const { authenticate } = await import("../../src/middlewares/auth.middleware.js");

    const testApp = express();
    testApp.get("/protected", authenticate, (_req, res) => {
      res.status(200).json({ success: true });
    });
    testApp.use(errorHandler);

    const res = await request(testApp).get("/protected");

    expect(res.status).toBe(401);
    expect(res.body.success).toBe(false);
  });
});
