import { describe, it, expect } from "@jest/globals";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import request from "supertest";
import app from "../../src/app.js";
import { Booking } from "../../src/models/booking.model.js";
import { Event } from "../../src/models/event.model.js";
import { User } from "../../src/models/user.model.js";
import { getJwtSecret } from "../../src/services/auth.service.js";

describe("GET /api/bookings/me", () => {
  it("should return only the logged-in user's bookings", async () => {
    const hashedPassword = await bcrypt.hash("UserPassword123!", 10);

    const userA = await User.create({
      name: "User A",
      email: "usera@example.com",
      password: hashedPassword,
      role: "user",
    });

    const userB = await User.create({
      name: "User B",
      email: "userb@example.com",
      password: hashedPassword,
      role: "user",
    });

    const tokenA = jwt.sign(
      { userId: userA._id.toString(), role: userA.role },
      getJwtSecret(),
      { expiresIn: "7d" }
    );

    // Generate valid token for User B as well per fixture setup
    jwt.sign(
      { userId: userB._id.toString(), role: userB.role },
      getJwtSecret(),
      { expiresIn: "7d" }
    );

    const upcomingEvent = await Event.create({
      eventCode: "ME-101",
      name: "Jazz Night",
      venue: "Blue Note",
      category: "concert",
      date: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
      ticketPrice: 200,
      totalSeats: 50,
      availableSeats: 44,
    });

    const bookingA1 = await Booking.create({
      user: userA._id,
      event: upcomingEvent._id,
      tickets: 2,
      totalPrice: 400,
      status: "confirmed",
    });

    const bookingA2 = await Booking.create({
      user: userA._id,
      event: upcomingEvent._id,
      tickets: 1,
      totalPrice: 200,
      status: "confirmed",
    });

    const bookingB = await Booking.create({
      user: userB._id,
      event: upcomingEvent._id,
      tickets: 3,
      totalPrice: 600,
      status: "confirmed",
    });

    const res = await request(app)
      .get("/api/bookings/me")
      .set("Authorization", `Bearer ${tokenA}`);

    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(Array.isArray(res.body.data)).toBe(true);
    expect(res.body.data).toHaveLength(2);

    const returnedIds = res.body.data.map((b: { _id: string }) => b._id);
    expect(returnedIds).toContain(bookingA1._id.toString());
    expect(returnedIds).toContain(bookingA2._id.toString());
    expect(returnedIds).not.toContain(bookingB._id.toString());

    for (const booking of res.body.data) {
      expect(booking.user).toBe(userA._id.toString());
      expect(booking.status).toBe("confirmed");
      expect(booking).toHaveProperty("tickets");
      expect(booking).toHaveProperty("totalPrice");
    }
  });
});
