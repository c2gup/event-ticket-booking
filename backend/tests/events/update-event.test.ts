import { describe, it, expect } from "@jest/globals";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import request from "supertest";
import app from "../../src/app.js";
import { Event } from "../../src/models/event.model.js";
import { User } from "../../src/models/user.model.js";
import { getJwtSecret } from "../../src/services/auth.service.js";

describe("PUT /api/events/:id", () => {
  it("should allow an admin to update an existing event", async () => {
    const hashedPassword = await bcrypt.hash("AdminPassword123!", 10);
    const adminUser = await User.create({
      name: "Admin User",
      email: "admin-update@example.com",
      password: hashedPassword,
      role: "admin",
    });

    const token = jwt.sign(
      { userId: adminUser._id.toString(), role: adminUser.role },
      getJwtSecret(),
      { expiresIn: "7d" }
    );

    const existingEvent = await Event.create({
      eventCode: "UPD-101",
      name: "Original Event Name",
      venue: "City Arena",
      category: "concert",
      date: new Date("2027-08-20T19:00:00.000Z"),
      ticketPrice: 50,
      totalSeats: 200,
      availableSeats: 200,
    });

    const updates = {
      name: "Updated Event Name",
      ticketPrice: 75,
    };

    const res = await request(app)
      .put(`/api/events/${existingEvent._id.toString()}`)
      .set("Authorization", `Bearer ${token}`)
      .send(updates);

    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.data).toMatchObject({
      _id: existingEvent._id.toString(),
      eventCode: existingEvent.eventCode,
      name: updates.name,
      ticketPrice: updates.ticketPrice,
    });

    const updatedInDb = await Event.findById(existingEvent._id);
    expect(updatedInDb).not.toBeNull();
    expect(updatedInDb?.name).toBe(updates.name);
    expect(updatedInDb?.ticketPrice).toBe(updates.ticketPrice);
  });
});
