import mongoose, { Schema, model } from "mongoose";

const eventSchema = new Schema(
    {
        eventCode: {
            type: String,
            required: true,
            unique: true,
            trim: true,
            uppercase: true,
        },
        name: {
            type: String,
            required: true,
            trim: true,
        },
        venue: {
            type: String,
            required: true,
            trim: true,
        },
        category: {
            type: String,
            enum: ["concert", "conference", "sports", "theatre"],
            required: true,
        },
        date: {
            type: Date,
            required: true,
        },
        ticketPrice: {
            type: Number,
            required: true,
            min: 0,
        },
        totalSeats: {
            type: Number,
            required: true,
            min: 0,
        },
        availableSeats: {
            type: Number,
            required: true,
            min: 0,
        },
    },
    { timestamps: true }
);

export const Event = model("Event", eventSchema);