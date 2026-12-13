import { describe, it, expect } from "@jest/globals";
import request from "supertest";
import app from "../../src/app.js";
import { User } from "../../src/models/user.model.js";

describe("POST /api/auth/register", () => {
  it("should register a new user and return 201 with user data and a token", async () => {
    const payload = {
      name: "John Doe",
      email: "john@example.com",
      password: "Password123!",
    };

    const res = await request(app).post("/api/auth/register").send(payload);

    expect(res.status).toBe(201);
    expect(res.body.success).toBe(true);
    expect(res.body.data.token).toEqual(expect.any(String));
    expect(res.body.data.user).toMatchObject({
      name: payload.name,
      email: payload.email,
      role: "user",
    });
    expect(res.body.data.user.password).toBeUndefined();

    const savedUser = await User.findOne({ email: payload.email }).select("+password");
    expect(savedUser).not.toBeNull();
    expect(savedUser?.password).not.toBe(payload.password);
  });

  it("should return 400 when required fields are missing", async () => {
    const res = await request(app).post("/api/auth/register").send({});

    expect(res.status).toBe(400);
    expect(res.body.success).toBe(false);
    expect(Array.isArray(res.body.errors)).toBe(true);
    expect(res.body.errors.length).toBeGreaterThan(0);
  });
});
