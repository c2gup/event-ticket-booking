import { describe, it, expect } from "@jest/globals";
import bcrypt from "bcryptjs";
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

  it("should return 409 when registering with an already existing email", async () => {
    const payload = {
      name: "Jane Doe",
      email: "jane@example.com",
      password: "Password123!",
    };

    const firstRes = await request(app).post("/api/auth/register").send(payload);
    expect(firstRes.status).toBe(201);

    const secondRes = await request(app).post("/api/auth/register").send({
      name: "Jane Second",
      email: payload.email,
      password: "AnotherPassword123!",
    });

    expect(secondRes.status).toBe(409);
    expect(secondRes.body.success).toBe(false);

    const users = await User.find({ email: payload.email });
    expect(users).toHaveLength(1);
  });

  it("should store the user's password as a bcrypt hash", async () => {
    const plainPassword = "SecurePassword123!";
    const payload = {
      name: "Alice Smith",
      email: "alice@example.com",
      password: plainPassword,
    };

    const res = await request(app).post("/api/auth/register").send(payload);
    expect(res.status).toBe(201);

    const savedUser = await User.findOne({ email: payload.email }).select("+password");
    expect(savedUser).not.toBeNull();
    expect(savedUser?.password).toBeDefined();
    expect(savedUser?.password).not.toBe(plainPassword);

    const isValidHash = await bcrypt.compare(plainPassword, savedUser!.password);
    expect(isValidHash).toBe(true);
  });

  it("should never expose the password in the registration response", async () => {
    const plainPassword = "HiddenPassword123!";
    const payload = {
      name: "Bob Johnson",
      email: "bob@example.com",
      password: plainPassword,
    };

    const res = await request(app).post("/api/auth/register").send(payload);
    expect(res.status).toBe(201);

    const savedUser = await User.findOne({ email: payload.email }).select("+password");
    expect(savedUser).not.toBeNull();

    expect(res.body.data.user).not.toHaveProperty("password");
    const serializedBody = JSON.stringify(res.body);
    expect(serializedBody).not.toContain(plainPassword);
    expect(serializedBody).not.toContain(savedUser!.password);
  });
});
