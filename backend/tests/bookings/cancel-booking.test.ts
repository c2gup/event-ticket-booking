import { describe, it, expect } from "@jest/globals";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import request from "supertest";
import app from "../../src/app.js";
import { Booking } from "../../src/models/booking.model.js";
import { Event } from "../../src/models/event.model.js";
import { User } from "../../src/models/user.model.js";
import { getJwtSecret } from "../../src/services/auth.service.js";

describe("POST /api/bookings/:id/cancel", () => {
  it("should allow the booking owner to cancel a confirmed booking and restore event seats", async () => {
    const hashedPassword = await bcrypt.hash("UserPassword123!", 10);
    const user = await User.create({
      name: "Booking Owner",
      email: "owner-cancel@example.com",
      password: hashedPassword,
      role: "user",
    });

    const token = jwt.sign(
      { userId: user._id.toString(), role: user.role },
      getJwtSecret(),
      { expiresIn: "7d" }
    );

    const upcomingEvent = await Event.create({
      eventCode: "CAN-101",
      name: "Acoustic Evening",
      venue: "Town Hall",
      category: "concert",
      date: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
      ticketPrice: 500,
      totalSeats: 10,
      availableSeats: 8,
    });

    const booking = await Booking.create({
      user: user._id,
      event: upcomingEvent._id,
      tickets: 2,
      totalPrice: 1000,
      status: "confirmed",
    });

    const res = await request(app)
      .post(`/api/bookings/${booking._id.toString()}/cancel`)
      .set("Authorization", `Bearer ${token}`);

    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.data).toMatchObject({
      _id: booking._id.toString(),
      status: "cancelled",
    });

    const updatedBooking = await Booking.findById(booking._id);
    expect(updatedBooking?.status).toBe("cancelled");

    const updatedEvent = await Event.findById(upcomingEvent._id);
    expect(updatedEvent?.availableSeats).toBe(10);
    expect(updatedEvent?.totalSeats).toBe(10);
  });
});
