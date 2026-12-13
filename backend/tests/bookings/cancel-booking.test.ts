import { describe, it, expect } from "@jest/globals";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import mongoose from "mongoose";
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

  it("should return 403 when a user tries to cancel another user's booking", async () => {
    const hashedPassword = await bcrypt.hash("UserPassword123!", 10);
    const owner = await User.create({
      name: "Booking Owner",
      email: "owner-other@example.com",
      password: hashedPassword,
      role: "user",
    });
    const otherUser = await User.create({
      name: "Other User",
      email: "other-user@example.com",
      password: hashedPassword,
      role: "user",
    });

    const otherToken = jwt.sign(
      { userId: otherUser._id.toString(), role: otherUser.role },
      getJwtSecret(),
      { expiresIn: "7d" }
    );

    const upcomingEvent = await Event.create({
      eventCode: "CAN-102",
      name: "Rock Night",
      venue: "Arena",
      category: "concert",
      date: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
      ticketPrice: 500,
      totalSeats: 10,
      availableSeats: 8,
    });

    const booking = await Booking.create({
      user: owner._id,
      event: upcomingEvent._id,
      tickets: 2,
      totalPrice: 1000,
      status: "confirmed",
    });

    const res = await request(app)
      .post(`/api/bookings/${booking._id.toString()}/cancel`)
      .set("Authorization", `Bearer ${otherToken}`);

    expect(res.status).toBe(403);
    expect(res.body.success).toBe(false);

    const persistedBooking = await Booking.findById(booking._id);
    expect(persistedBooking?.status).toBe("confirmed");

    const persistedEvent = await Event.findById(upcomingEvent._id);
    expect(persistedEvent?.availableSeats).toBe(8);
  });

  it("should return 400 when cancelling a booking after its event has started", async () => {
    const hashedPassword = await bcrypt.hash("UserPassword123!", 10);
    const user = await User.create({
      name: "Booking Owner",
      email: "past-cancel@example.com",
      password: hashedPassword,
      role: "user",
    });

    const token = jwt.sign(
      { userId: user._id.toString(), role: user.role },
      getJwtSecret(),
      { expiresIn: "7d" }
    );

    const pastEvent = await Event.create({
      eventCode: "CAN-103",
      name: "Started Event",
      venue: "Hall",
      category: "conference",
      date: new Date(Date.now() - 24 * 60 * 60 * 1000),
      ticketPrice: 500,
      totalSeats: 10,
      availableSeats: 8,
    });

    const booking = await Booking.create({
      user: user._id,
      event: pastEvent._id,
      tickets: 2,
      totalPrice: 1000,
      status: "confirmed",
    });

    const res = await request(app)
      .post(`/api/bookings/${booking._id.toString()}/cancel`)
      .set("Authorization", `Bearer ${token}`);

    expect(res.status).toBe(400);
    expect(res.body.success).toBe(false);

    const persistedBooking = await Booking.findById(booking._id);
    expect(persistedBooking?.status).toBe("confirmed");

    const persistedEvent = await Event.findById(pastEvent._id);
    expect(persistedEvent?.availableSeats).toBe(8);
  });

  it("should return 409 when trying to cancel an already cancelled booking", async () => {
    const hashedPassword = await bcrypt.hash("UserPassword123!", 10);
    const user = await User.create({
      name: "Booking Owner",
      email: "double-cancel@example.com",
      password: hashedPassword,
      role: "user",
    });

    const token = jwt.sign(
      { userId: user._id.toString(), role: user.role },
      getJwtSecret(),
      { expiresIn: "7d" }
    );

    const upcomingEvent = await Event.create({
      eventCode: "CAN-104",
      name: "Symphony",
      venue: "Opera House",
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

    const firstRes = await request(app)
      .post(`/api/bookings/${booking._id.toString()}/cancel`)
      .set("Authorization", `Bearer ${token}`);
    expect(firstRes.status).toBe(200);

    const secondRes = await request(app)
      .post(`/api/bookings/${booking._id.toString()}/cancel`)
      .set("Authorization", `Bearer ${token}`);

    expect(secondRes.status).toBe(409);
    expect(secondRes.body.success).toBe(false);

    const persistedEvent = await Event.findById(upcomingEvent._id);
    expect(persistedEvent?.availableSeats).toBe(10);
  });

  it("should return 400 for an invalid booking ID", async () => {
    const hashedPassword = await bcrypt.hash("UserPassword123!", 10);
    const user = await User.create({
      name: "Booking Owner",
      email: "invalid-id-cancel@example.com",
      password: hashedPassword,
      role: "user",
    });

    const token = jwt.sign(
      { userId: user._id.toString(), role: user.role },
      getJwtSecret(),
      { expiresIn: "7d" }
    );

    const upcomingEvent = await Event.create({
      eventCode: "CAN-105",
      name: "Theater Play",
      venue: "Stage",
      category: "theatre",
      date: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
      ticketPrice: 200,
      totalSeats: 10,
      availableSeats: 8,
    });

    const existingBooking = await Booking.create({
      user: user._id,
      event: upcomingEvent._id,
      tickets: 2,
      totalPrice: 400,
      status: "confirmed",
    });

    const res = await request(app)
      .post("/api/bookings/not-a-valid-id/cancel")
      .set("Authorization", `Bearer ${token}`);

    expect(res.status).toBe(400);
    expect(res.body.success).toBe(false);

    const persistedBooking = await Booking.findById(existingBooking._id);
    expect(persistedBooking?.status).toBe("confirmed");

    const persistedEvent = await Event.findById(upcomingEvent._id);
    expect(persistedEvent?.availableSeats).toBe(8);
  });

  it("should return 404 for a non-existent booking ID", async () => {
    const hashedPassword = await bcrypt.hash("UserPassword123!", 10);
    const user = await User.create({
      name: "Booking Owner",
      email: "notfound-cancel@example.com",
      password: hashedPassword,
      role: "user",
    });

    const token = jwt.sign(
      { userId: user._id.toString(), role: user.role },
      getJwtSecret(),
      { expiresIn: "7d" }
    );

    const nonExistentId = new mongoose.Types.ObjectId().toString();
    const res = await request(app)
      .post(`/api/bookings/${nonExistentId}/cancel`)
      .set("Authorization", `Bearer ${token}`);

    expect(res.status).toBe(404);
    expect(res.body.success).toBe(false);
  });

  it("should return 401 when authentication is missing", async () => {
    const validFormatId = new mongoose.Types.ObjectId().toString();
    const res = await request(app).post(`/api/bookings/${validFormatId}/cancel`);

    expect(res.status).toBe(401);
    expect(res.body.success).toBe(false);
  });
});
