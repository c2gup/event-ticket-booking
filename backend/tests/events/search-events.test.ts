import { describe, it, expect } from "@jest/globals";
import request from "supertest";
import app from "../../src/app.js";
import { Event } from "../../src/models/event.model.js";

describe("GET /api/events/search", () => {
  it("should search events by name", async () => {
    const futureDate = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000);

    await Event.create([
      {
        eventCode: "ROCK-2027",
        name: "Summer Rock Concert",
        venue: "City Arena",
        category: "concert",
        date: futureDate,
        ticketPrice: 60,
        totalSeats: 300,
        availableSeats: 300,
      },
      {
        eventCode: "TECH-2027",
        name: "Annual Tech Conference",
        venue: "Convention Center",
        category: "conference",
        date: futureDate,
        ticketPrice: 120,
        totalSeats: 500,
        availableSeats: 500,
      },
    ]);

    const res = await request(app).get("/api/events/search?name=Rock");

    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(Array.isArray(res.body.data)).toBe(true);
    expect(res.body.data).toHaveLength(1);
    expect(res.body.data[0].eventCode).toBe("ROCK-2027");
    expect(res.body.data[0].name).toContain("Rock Concert");
  });
});
