import path from "node:path";
import { fileURLToPath } from "node:url";
import bcrypt from "bcryptjs";
import dotenv from "dotenv";
import mongoose from "mongoose";
import connectDB from "../config/db.js";
import { User } from "../models/user.model.js";
import { SALT_ROUNDS } from "../services/auth.service.js";

export interface SeedAdminResult {
  created: boolean;
  email: string;
  role: "user" | "admin";
  message: string;
}

const getAdminSeedConfig = () => {
  const name = process.env.ADMIN_NAME?.trim();
  const email = process.env.ADMIN_EMAIL?.trim().toLowerCase();
  const password = process.env.ADMIN_PASSWORD;

  const missing: string[] = [];
  if (!name) missing.push("ADMIN_NAME");
  if (!email) missing.push("ADMIN_EMAIL");
  if (!password || password.trim() === "") missing.push("ADMIN_PASSWORD");

  if (missing.length > 0) {
    throw new Error(
      `Missing required admin seed environment variable(s): ${missing.join(", ")}`
    );
  }

  return {
    name: name!,
    email: email!,
    password: password!,
  };
};

const isDuplicateKeyError = (error: unknown): boolean => {
  return (
    typeof error === "object" &&
    error !== null &&
    "code" in error &&
    (error as { code?: unknown }).code === 11000
  );
};

/**
 * Idempotently seeds an admin user from ADMIN_NAME, ADMIN_EMAIL, and ADMIN_PASSWORD.
 * Does not create duplicates and does not overwrite an existing user's role or password.
 */
export const seedAdmin = async (): Promise<SeedAdminResult> => {
  const { name, email, password } = getAdminSeedConfig();

  const existingUser = await User.findOne({ email });
  if (existingUser) {
    return {
      created: false,
      email: existingUser.email,
      role: existingUser.role,
      message: `User with email ${existingUser.email} already exists (role: ${existingUser.role}); skipped without modifying.`,
    };
  }

  const hashedPassword = await bcrypt.hash(password, SALT_ROUNDS);

  try {
    const createdAdmin = await User.create({
      name,
      email,
      password: hashedPassword,
      role: "admin",
    });

    return {
      created: true,
      email: createdAdmin.email,
      role: createdAdmin.role,
      message: `Admin user ${createdAdmin.email} created successfully.`,
    };
  } catch (error) {
    if (isDuplicateKeyError(error)) {
      const concurrentUser = await User.findOne({ email });
      return {
        created: false,
        email,
        role: concurrentUser?.role ?? "admin",
        message: `User with email ${email} already exists; skipped without modifying.`,
      };
    }
    throw error;
  }
};

const runCli = async (): Promise<void> => {
  dotenv.config();

  let exitCode = 0;
  try {
    // Validate required admin env vars before opening a database connection.
    getAdminSeedConfig();
    await connectDB();

    const result = await seedAdmin();
    console.log(result.message);
  } catch (error) {
    exitCode = 1;
    const message = error instanceof Error ? error.message : String(error);
    console.error("Admin seeding failed:", message);
  } finally {
    if (mongoose.connection.readyState !== 0) {
      await mongoose.disconnect();
    }
    process.exit(exitCode);
  }
};

const isExecutedDirectly = (): boolean => {
  const entryPath = process.argv[1];
  if (!entryPath) {
    return false;
  }
  return path.resolve(entryPath) === path.resolve(fileURLToPath(import.meta.url));
};

if (isExecutedDirectly()) {
  void runCli();
}
