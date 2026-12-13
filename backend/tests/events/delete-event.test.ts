import { describe, it, expect } from "@jest/globals";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import request from "supertest";
import app from "../../src/app.js";
import { Event } from "../../src/models/event.model.js";
import { User } from "../../src/models/user.model.js";
import { getJwtSecret } from "../../src/services/auth.service.js";

describe("DELETE /api/events/:id", () => {
  it("should allow an admin to delete an existing event", async () => {
    const hashedPassword = await bcrypt.hash("AdminPassword123!", 10);
    const adminUser = await User.create({
      name: "Admin User",
      email: "admin-delete@example.com",
      password: hashedPassword,
      role: "admin",
    });

    const token = jwt.sign(
      { userId: adminUser._id.toString(), role: adminUser.role },
      getJwtSecret(),
      { expiresIn: "7d" }
    );

    const existingEvent = await Event.create({
      eventCode: "DEL-101",
      name: "Event To Delete",
      venue: "City Arena",
      category: "theatre",
      date: new Date("2027-09-10T18:00:00.000Z"),
      ticketPrice: 40,
      totalSeats: 150,
      availableSeats: 150,
    });

    const res = await request(app)
      .delete(`/api/events/${existingEvent._id.toString()}`)
      .set("Authorization", `Bearer ${token}`);

    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.message).toEqual(expect.any(String));

    const deletedInDb = await Event.findById(existingEvent._id);
    expect(deletedInDb).toBeNull();
  });
});
