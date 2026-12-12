import mongoose, { Schema, model } from "mongoose";

const bookingSchema = new Schema(
    {
        user: {
            type: Schema.Types.ObjectId,
            ref: "User",
            required: true,
        },
        event: {
            type: Schema.Types.ObjectId,
            ref: "Event",
            required: true,
        },
        tickets: {
            type: Number,
            required: true,
            min: 1,
            validate: {
                validator: Number.isInteger,
                message: "Tickets must be a whole number",
            },
        },
        totalPrice: {
            type: Number,
            required: true,
            min: 0,
        },
        bookedAt: {
            type: Date,
            default: Date.now,
        },
        status: {
            type: String,
            enum: ["confirmed", "cancelled"],
            default: "confirmed",
        },
    },
    { timestamps: true }
);

export const Booking = model("Booking", bookingSchema);