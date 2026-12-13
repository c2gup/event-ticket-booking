import { describe, it, expect } from "@jest/globals";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import request from "supertest";
import app from "../../src/app.js";
import { Event } from "../../src/models/event.model.js";
import { User } from "../../src/models/user.model.js";
import { getJwtSecret } from "../../src/services/auth.service.js";

describe("POST /api/events", () => {
  it("should allow an admin to create a new event", async () => {
    const hashedPassword = await bcrypt.hash("AdminPassword123!", 10);
    const adminUser = await User.create({
      name: "Admin User",
      email: "admin@example.com",
      password: hashedPassword,
      role: "admin",
    });

    const token = jwt.sign(
      { userId: adminUser._id.toString(), role: adminUser.role },
      getJwtSecret(),
      { expiresIn: "7d" }
    );

    const payload = {
      eventCode: "EVT-101",
      name: "Summer Rock Concert",
      venue: "City Arena",
      category: "concert",
      date: "2027-06-15T19:00:00.000Z",
      ticketPrice: 49.99,
      totalSeats: 200,
    };

    const res = await request(app)
      .post("/api/events")
      .set("Authorization", `Bearer ${token}`)
      .send(payload);

    expect(res.status).toBe(201);
    expect(res.body.success).toBe(true);
    expect(res.body.data).toMatchObject({
      eventCode: payload.eventCode,
      name: payload.name,
      venue: payload.venue,
      category: payload.category,
      ticketPrice: payload.ticketPrice,
      totalSeats: payload.totalSeats,
      availableSeats: payload.totalSeats,
    });

    const savedEvent = await Event.findOne({ eventCode: payload.eventCode });
    expect(savedEvent).not.toBeNull();
    expect(savedEvent?.name).toBe(payload.name);
    expect(savedEvent?.availableSeats).toBe(payload.totalSeats);
  });

  it("should return 403 when a normal user tries to create an event", async () => {
    const hashedPassword = await bcrypt.hash("UserPassword123!", 10);
    const normalUser = await User.create({
      name: "Normal User",
      email: "user@example.com",
      password: hashedPassword,
      role: "user",
    });

    const token = jwt.sign(
      { userId: normalUser._id.toString(), role: normalUser.role },
      getJwtSecret(),
      { expiresIn: "7d" }
    );

    const payload = {
      eventCode: "EVT-102",
      name: "Unauthorized Event",
      venue: "Small Hall",
      category: "conference",
      date: "2027-07-10T10:00:00.000Z",
      ticketPrice: 25,
      totalSeats: 100,
    };

    const res = await request(app)
      .post("/api/events")
      .set("Authorization", `Bearer ${token}`)
      .send(payload);

    expect(res.status).toBe(403);
    expect(res.body.success).toBe(false);

    const eventCount = await Event.countDocuments();
    expect(eventCount).toBe(0);
  });

  it("should return 409 when an event with the same eventCode already exists", async () => {
    const hashedPassword = await bcrypt.hash("AdminPassword123!", 10);
    const adminUser = await User.create({
      name: "Admin User",
      email: "admin-dup@example.com",
      password: hashedPassword,
      role: "admin",
    });

    const token = jwt.sign(
      { userId: adminUser._id.toString(), role: adminUser.role },
      getJwtSecret(),
      { expiresIn: "7d" }
    );

    await Event.create({
      eventCode: "TECH2026",
      name: "Tech Conference 2026",
      venue: "Convention Center",
      category: "conference",
      date: new Date("2026-11-10T09:00:00.000Z"),
      ticketPrice: 120,
      totalSeats: 300,
      availableSeats: 300,
    });

    const res = await request(app)
      .post("/api/events")
      .set("Authorization", `Bearer ${token}`)
      .send({
        eventCode: "TECH2026",
        name: "Duplicate Tech Event",
        venue: "Other Venue",
        category: "conference",
        date: "2026-12-01T10:00:00.000Z",
        ticketPrice: 99,
        totalSeats: 150,
      });

    expect(res.status).toBe(409);
    expect(res.body.success).toBe(false);

    const events = await Event.find({ eventCode: "TECH2026" });
    expect(events).toHaveLength(1);
  });
});
