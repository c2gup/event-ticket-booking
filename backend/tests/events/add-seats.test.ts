import { describe, it, expect } from "@jest/globals";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import request from "supertest";
import app from "../../src/app.js";
import { Event } from "../../src/models/event.model.js";
import { User } from "../../src/models/user.model.js";
import { getJwtSecret } from "../../src/services/auth.service.js";

describe("POST /api/events/:id/add-seats", () => {
  it("should allow an admin to add seats to an existing event", async () => {
    const hashedPassword = await bcrypt.hash("AdminPassword123!", 10);
    const adminUser = await User.create({
      name: "Admin User",
      email: "admin-seats@example.com",
      password: hashedPassword,
      role: "admin",
    });

    const token = jwt.sign(
      { userId: adminUser._id.toString(), role: adminUser.role },
      getJwtSecret(),
      { expiresIn: "7d" }
    );

    const existingEvent = await Event.create({
      eventCode: "SEAT-101",
      name: "Expandable Event",
      venue: "City Arena",
      category: "concert",
      date: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
      ticketPrice: 100,
      totalSeats: 10,
      availableSeats: 5,
    });

    const res = await request(app)
      .post(`/api/events/${existingEvent._id.toString()}/add-seats`)
      .set("Authorization", `Bearer ${token}`)
      .send({ seats: 5 });

    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.data).toMatchObject({
      _id: existingEvent._id.toString(),
      totalSeats: 15,
      availableSeats: 10,
    });

    const updatedInDb = await Event.findById(existingEvent._id);
    expect(updatedInDb).not.toBeNull();
    expect(updatedInDb?.totalSeats).toBe(15);
    expect(updatedInDb?.availableSeats).toBe(10);
  });
});
