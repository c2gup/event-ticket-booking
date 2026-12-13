import { describe, it, expect } from "@jest/globals";
import bcrypt from "bcryptjs";
import request from "supertest";
import app from "../../src/app.js";
import { User } from "../../src/models/user.model.js";

describe("POST /api/auth/login", () => {
  it("should login an existing user with valid credentials and return a JWT", async () => {
    const plainPassword = "Password123!";
    const hashedPassword = await bcrypt.hash(plainPassword, 10);

    const createdUser = await User.create({
      name: "John Doe",
      email: "john@example.com",
      password: hashedPassword,
    });

    const res = await request(app).post("/api/auth/login").send({
      email: createdUser.email,
      password: plainPassword,
    });

    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.data.token).toEqual(expect.any(String));
    expect(res.body.data.token.split(".")).toHaveLength(3);
    expect(res.body.data.user).toMatchObject({
      id: createdUser._id.toString(),
      name: createdUser.name,
      email: createdUser.email,
      role: createdUser.role,
    });
    expect(res.body.data.user).not.toHaveProperty("password");
  });

  it("should return 401 when login credentials are invalid", async () => {
    const hashedPassword = await bcrypt.hash("CorrectPassword123!", 10);

    const createdUser = await User.create({
      name: "Jane Doe",
      email: "jane@example.com",
      password: hashedPassword,
    });

    const res = await request(app).post("/api/auth/login").send({
      email: createdUser.email,
      password: "WrongPassword123!",
    });

    expect(res.status).toBe(401);
    expect(res.body.success).toBe(false);
    expect(res.body.data).toBeUndefined();
    expect(res.body.token).toBeUndefined();
  });
});
