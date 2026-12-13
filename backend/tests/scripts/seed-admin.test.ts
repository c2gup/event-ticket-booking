import { afterEach, describe, it, expect } from "@jest/globals";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import type { JwtPayload } from "jsonwebtoken";
import request from "supertest";
import app from "../../src/app.js";
import { User } from "../../src/models/user.model.js";
import { seedAdmin } from "../../src/scripts/seed-admin.js";
import { getJwtSecret } from "../../src/services/auth.service.js";

describe("Admin Seed Script", () => {
  afterEach(() => {
    delete process.env.ADMIN_NAME;
    delete process.env.ADMIN_EMAIL;
    delete process.env.ADMIN_PASSWORD;
  });

  it("should create an admin account when none exists", async () => {
    process.env.ADMIN_NAME = "Super Admin";
    process.env.ADMIN_EMAIL = "admin@eventbooking.test";
    process.env.ADMIN_PASSWORD = "AdminSecretPassword123!";

    const result = await seedAdmin();

    expect(result.created).toBe(true);
    expect(result.role).toBe("admin");

    const savedAdmin = await User.findOne({ email: "admin@eventbooking.test" }).select(
      "+password"
    );
    expect(savedAdmin).not.toBeNull();
    expect(savedAdmin?.name).toBe("Super Admin");
    expect(savedAdmin?.role).toBe("admin");
    expect(savedAdmin?.password).not.toBe("AdminSecretPassword123!");

    const isPasswordHashed = await bcrypt.compare(
      "AdminSecretPassword123!",
      savedAdmin!.password
    );
    expect(isPasswordHashed).toBe(true);
  });

  it("should be idempotent and not create duplicates when run twice", async () => {
    process.env.ADMIN_NAME = "Super Admin";
    process.env.ADMIN_EMAIL = "admin-twice@eventbooking.test";
    process.env.ADMIN_PASSWORD = "AdminSecretPassword123!";

    const first = await seedAdmin();
    const second = await seedAdmin();

    expect(first.created).toBe(true);
    expect(second.created).toBe(false);

    const count = await User.countDocuments({ email: "admin-twice@eventbooking.test" });
    expect(count).toBe(1);
  });

  it("should not overwrite an existing normal user's role or password", async () => {
    const originalHash = await bcrypt.hash("OriginalUserPass123!", 10);
    await User.create({
      name: "Existing Normal User",
      email: "existing-user@eventbooking.test",
      password: originalHash,
      role: "user",
    });

    process.env.ADMIN_NAME = "Attempted Admin";
    process.env.ADMIN_EMAIL = "existing-user@eventbooking.test";
    process.env.ADMIN_PASSWORD = "NewAdminPassword123!";

    const result = await seedAdmin();

    expect(result.created).toBe(false);
    expect(result.role).toBe("user");

    const persistedUser = await User.findOne({
      email: "existing-user@eventbooking.test",
    }).select("+password");
    expect(persistedUser?.role).toBe("user");
    expect(persistedUser?.password).toBe(originalHash);
  });

  it("should allow the seeded admin to log in and receive a JWT with role admin", async () => {
    process.env.ADMIN_NAME = "Login Admin";
    process.env.ADMIN_EMAIL = "admin-login@eventbooking.test";
    process.env.ADMIN_PASSWORD = "AdminLoginPass123!";

    await seedAdmin();

    const res = await request(app).post("/api/auth/login").send({
      email: "admin-login@eventbooking.test",
      password: "AdminLoginPass123!",
    });

    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.data.user.role).toBe("admin");

    const decoded = jwt.verify(res.body.data.token, getJwtSecret()) as JwtPayload;
    expect(decoded.role).toBe("admin");
  });

  it("should throw a clear error when required admin environment variables are missing", async () => {
    process.env.ADMIN_NAME = "Incomplete Admin";

    await expect(seedAdmin()).rejects.toThrow(/ADMIN_EMAIL.*ADMIN_PASSWORD/);
  });
});
