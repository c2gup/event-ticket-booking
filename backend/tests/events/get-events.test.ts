import { describe, it, expect } from "@jest/globals";
import request from "supertest";
import app from "../../src/app.js";
import { Event } from "../../src/models/event.model.js";

describe("GET /api/events", () => {
  it("should return only upcoming events", async () => {
    const now = Date.now();
    const futureDate = new Date(now + 7 * 24 * 60 * 60 * 1000);
    const pastDate = new Date(now - 7 * 24 * 60 * 60 * 1000);

    await Event.create([
      {
        eventCode: "FUTURE-101",
        name: "Upcoming Music Fest",
        venue: "Main Stadium",
        category: "concert",
        date: futureDate,
        ticketPrice: 75,
        totalSeats: 500,
        availableSeats: 500,
      },
      {
        eventCode: "PAST-101",
        name: "Past Tech Meetup",
        venue: "Old Hall",
        category: "conference",
        date: pastDate,
        ticketPrice: 20,
        totalSeats: 100,
        availableSeats: 100,
      },
    ]);

    const res = await request(app).get("/api/events");

    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(Array.isArray(res.body.data)).toBe(true);

    const eventCodes = res.body.data.map(
      (event: { eventCode: string }) => event.eventCode
    );
    expect(eventCodes).toContain("FUTURE-101");
    expect(eventCodes).not.toContain("PAST-101");
  });
});
