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

  it("should filter upcoming events by venue, category, date range and price range", async () => {
    const dayMs = 24 * 60 * 60 * 1000;
    const now = Date.now();
    const pastDate = new Date(now - 5 * dayMs);
    const matchEarlyDate = new Date(now + 5 * dayMs);
    const midDate = new Date(now + 10 * dayMs);
    const matchLateDate = new Date(now + 15 * dayMs);
    const outOfRangeDate = new Date(now + 40 * dayMs);

    await Event.create([
      {
        eventCode: "PAST-MATCH",
        name: "Past Rock Show",
        venue: "City Arena",
        category: "concert",
        date: pastDate,
        ticketPrice: 80,
        totalSeats: 200,
        availableSeats: 200,
      },
      {
        eventCode: "MATCH-LATE",
        name: "Indie Rock Live",
        venue: "City Arena",
        category: "concert",
        date: matchLateDate,
        ticketPrice: 100,
        totalSeats: 200,
        availableSeats: 200,
      },
      {
        eventCode: "MATCH-EARLY",
        name: "Jazz Fusion Night",
        venue: "City Arena",
        category: "concert",
        date: matchEarlyDate,
        ticketPrice: 75,
        totalSeats: 200,
        availableSeats: 200,
      },
      {
        eventCode: "WRONG-VENUE",
        name: "Acoustic Set",
        venue: "Grand Theater",
        category: "concert",
        date: midDate,
        ticketPrice: 80,
        totalSeats: 200,
        availableSeats: 200,
      },
      {
        eventCode: "WRONG-CAT",
        name: "Championship Final",
        venue: "City Arena",
        category: "sports",
        date: midDate,
        ticketPrice: 80,
        totalSeats: 200,
        availableSeats: 200,
      },
      {
        eventCode: "TOO-EXPENSIVE",
        name: "VIP Gala Concert",
        venue: "City Arena",
        category: "concert",
        date: midDate,
        ticketPrice: 250,
        totalSeats: 200,
        availableSeats: 200,
      },
      {
        eventCode: "TOO-LATE",
        name: "Next Month Concert",
        venue: "City Arena",
        category: "concert",
        date: outOfRangeDate,
        ticketPrice: 80,
        totalSeats: 200,
        availableSeats: 200,
      },
    ]);

    const startDate = new Date(now - 10 * dayMs).toISOString();
    const endDate = new Date(now + 20 * dayMs).toISOString();

    const res = await request(app)
      .get("/api/events/search")
      .query({
        venue: "City Arena",
        category: "concert",
        startDate,
        endDate,
        minPrice: 50,
        maxPrice: 150,
      });

    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(Array.isArray(res.body.data)).toBe(true);
    expect(res.body.data).toHaveLength(2);
    expect(res.body.data[0].eventCode).toBe("MATCH-EARLY");
    expect(res.body.data[1].eventCode).toBe("MATCH-LATE");
  });
});
