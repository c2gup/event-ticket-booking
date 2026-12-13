import { describe, it, expect } from "@jest/globals";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import request from "supertest";
import app from "../../src/app.js";
import { Booking } from "../../src/models/booking.model.js";
import { Event } from "../../src/models/event.model.js";
import { User } from "../../src/models/user.model.js";
import { getJwtSecret } from "../../src/services/auth.service.js";

describe("POST /api/events/:id/book", () => {
  it("should allow an authenticated user to book event tickets", async () => {
    const hashedPassword = await bcrypt.hash("UserPassword123!", 10);
    const user = await User.create({
      name: "Normal User",
      email: "booker@example.com",
      password: hashedPassword,
      role: "user",
    });

    const token = jwt.sign(
      { userId: user._id.toString(), role: user.role },
      getJwtSecret(),
      { expiresIn: "7d" }
    );

    const upcomingEvent = await Event.create({
      eventCode: "BOOK-101",
      name: "Live Symphony",
      venue: "Grand Hall",
      category: "concert",
      date: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
      ticketPrice: 500,
      totalSeats: 10,
      availableSeats: 10,
    });

    const res = await request(app)
      .post(`/api/events/${upcomingEvent._id.toString()}/book`)
      .set("Authorization", `Bearer ${token}`)
      .send({ tickets: 2 });

    expect(res.status).toBe(201);
    expect(res.body.success).toBe(true);
    expect(res.body.data).toMatchObject({
      user: user._id.toString(),
      event: upcomingEvent._id.toString(),
      tickets: 2,
      totalPrice: 1000,
      status: "confirmed",
    });

    const savedBooking = await Booking.findOne({
      user: user._id,
      event: upcomingEvent._id,
    });
    expect(savedBooking).not.toBeNull();
    expect(savedBooking?.user.toString()).toBe(user._id.toString());
    expect(savedBooking?.event.toString()).toBe(upcomingEvent._id.toString());
    expect(savedBooking?.tickets).toBe(2);
    expect(savedBooking?.totalPrice).toBe(1000);
    expect(savedBooking?.status).toBe("confirmed");

    const updatedEvent = await Event.findById(upcomingEvent._id);
    expect(updatedEvent?.availableSeats).toBe(8);
  });

  it("should reject booking when requested tickets exceed available seats", async () => {
    const hashedPassword = await bcrypt.hash("UserPassword123!", 10);
    const user = await User.create({
      name: "Normal User",
      email: "limited-seats@example.com",
      password: hashedPassword,
      role: "user",
    });

    const token = jwt.sign(
      { userId: user._id.toString(), role: user.role },
      getJwtSecret(),
      { expiresIn: "7d" }
    );

    const upcomingEvent = await Event.create({
      eventCode: "BOOK-102",
      name: "Limited Seat Concert",
      venue: "Small Venue",
      category: "concert",
      date: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
      ticketPrice: 500,
      totalSeats: 5,
      availableSeats: 2,
    });

    const res = await request(app)
      .post(`/api/events/${upcomingEvent._id.toString()}/book`)
      .set("Authorization", `Bearer ${token}`)
      .send({ tickets: 3 });

    expect(res.status).toBe(400);
    expect(res.body.success).toBe(false);
    expect(res.body.message).toMatch(/not enough available seats/i);

    const unchangedEvent = await Event.findById(upcomingEvent._id);
    expect(unchangedEvent?.availableSeats).toBe(2);

    const bookingCount = await Booking.countDocuments();
    expect(bookingCount).toBe(0);
  });

  it("should reject booking when ticket count is less than 1", async () => {
    const hashedPassword = await bcrypt.hash("UserPassword123!", 10);
    const user = await User.create({
      name: "Normal User",
      email: "zero-tickets@example.com",
      password: hashedPassword,
      role: "user",
    });

    const token = jwt.sign(
      { userId: user._id.toString(), role: user.role },
      getJwtSecret(),
      { expiresIn: "7d" }
    );

    const upcomingEvent = await Event.create({
      eventCode: "BOOK-103",
      name: "Theater Show",
      venue: "Playhouse",
      category: "theatre",
      date: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
      ticketPrice: 300,
      totalSeats: 10,
      availableSeats: 10,
    });

    const res = await request(app)
      .post(`/api/events/${upcomingEvent._id.toString()}/book`)
      .set("Authorization", `Bearer ${token}`)
      .send({ tickets: 0 });

    expect(res.status).toBe(400);
    expect(res.body.success).toBe(false);
    expect(res.body.message).toBe("Validation failed");
    expect(Array.isArray(res.body.errors)).toBe(true);
    expect(res.body.errors.length).toBeGreaterThan(0);

    const unchangedEvent = await Event.findById(upcomingEvent._id);
    expect(unchangedEvent?.availableSeats).toBe(10);

    const bookingCount = await Booking.countDocuments();
    expect(bookingCount).toBe(0);
  });

  it("should reject booking for an event that has already started", async () => {
    const hashedPassword = await bcrypt.hash("UserPassword123!", 10);
    const user = await User.create({
      name: "Normal User",
      email: "past-event@example.com",
      password: hashedPassword,
      role: "user",
    });

    const token = jwt.sign(
      { userId: user._id.toString(), role: user.role },
      getJwtSecret(),
      { expiresIn: "7d" }
    );

    const pastEvent = await Event.create({
      eventCode: "BOOK-104",
      name: "Already Started Concert",
      venue: "City Hall",
      category: "concert",
      date: new Date(Date.now() - 24 * 60 * 60 * 1000),
      ticketPrice: 400,
      totalSeats: 10,
      availableSeats: 10,
    });

    const res = await request(app)
      .post(`/api/events/${pastEvent._id.toString()}/book`)
      .set("Authorization", `Bearer ${token}`)
      .send({ tickets: 2 });

    expect(res.status).toBe(400);
    expect(res.body.success).toBe(false);
    expect(res.body.message).toMatch(/past|started/i);

    const unchangedEvent = await Event.findById(pastEvent._id);
    expect(unchangedEvent?.availableSeats).toBe(10);

    const bookingCount = await Booking.countDocuments();
    expect(bookingCount).toBe(0);
  });
});
