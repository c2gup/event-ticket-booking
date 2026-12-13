/**
 * @openapi
 * /api/events/{id}/book:
 *   post:
 *     summary: Book tickets for an upcoming event
 *     description: Atomically books one or more tickets for an upcoming event, deducts availableSeats, calculates totalPrice, and creates a confirmed booking. Requires an authenticated user (user or admin).
 *     tags:
 *       - Bookings
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: MongoDB ObjectId of the event to book.
 *         example: 675b9e8f1c2d3e4f5a6b7c90
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: "#/components/schemas/BookEventRequest"
 *     responses:
 *       201:
 *         description: Booking confirmed
 *         content:
 *           application/json:
 *             schema:
 *               $ref: "#/components/schemas/BookEventResponse"
 *       400:
 *         description: Validation failed, invalid event ID, past/started event, or insufficient available seats
 *         content:
 *           application/json:
 *             schema:
 *               oneOf:
 *                 - $ref: "#/components/schemas/ValidationErrorResponse"
 *                 - $ref: "#/components/schemas/ErrorResponse"
 *             examples:
 *               validationError:
 *                 summary: Invalid ticket count
 *                 value:
 *                   success: false
 *                   message: Validation failed
 *                   errors: []
 *               insufficientSeats:
 *                 summary: Not enough available seats
 *                 value:
 *                   success: false
 *                   message: Not enough available seats
 *               pastEvent:
 *                 summary: Event already started or in the past
 *                 value:
 *                   success: false
 *                   message: Cannot book tickets for a past or started event
 *       401:
 *         description: Authentication required or token invalid/expired
 *         content:
 *           application/json:
 *             schema:
 *               $ref: "#/components/schemas/ErrorResponse"
 *             example:
 *               success: false
 *               message: Authentication token is required
 *       404:
 *         description: Event not found
 *         content:
 *           application/json:
 *             schema:
 *               $ref: "#/components/schemas/ErrorResponse"
 *             example:
 *               success: false
 *               message: Event not found
 * /api/bookings/me:
 *   get:
 *     summary: Get authenticated user's bookings
 *     description: Returns all confirmed and cancelled bookings belonging to the authenticated user, sorted newest first with populated event summary details.
 *     tags:
 *       - Bookings
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: User bookings retrieved successfully
 *         content:
 *           application/json:
 *             schema:
 *               $ref: "#/components/schemas/MyBookingsResponse"
 *       401:
 *         description: Authentication required or token invalid/expired
 *         content:
 *           application/json:
 *             schema:
 *               $ref: "#/components/schemas/ErrorResponse"
 *             example:
 *               success: false
 *               message: Authentication token is required
 * /api/bookings/{id}/cancel:
 *   post:
 *     summary: Cancel a confirmed booking
 *     description: Atomically cancels a confirmed booking owned by the authenticated user before the associated event starts and restores the booked tickets to the event's availableSeats.
 *     tags:
 *       - Bookings
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: MongoDB ObjectId of the booking to cancel.
 *         example: 675b9e8f1c2d3e4f5a6b7ca0
 *     responses:
 *       200:
 *         description: Booking cancelled successfully
 *         content:
 *           application/json:
 *             schema:
 *               $ref: "#/components/schemas/BookingResponse"
 *       400:
 *         description: Invalid booking ID or associated event has already started
 *         content:
 *           application/json:
 *             schema:
 *               $ref: "#/components/schemas/ErrorResponse"
 *             examples:
 *               invalidBookingId:
 *                 summary: Invalid MongoDB booking ID
 *                 value:
 *                   success: false
 *                   message: Invalid booking ID
 *               eventAlreadyStarted:
 *                 summary: Event has already started
 *                 value:
 *                   success: false
 *                   message: Cannot cancel booking for an event that has already started
 *       401:
 *         description: Authentication required or token invalid/expired
 *         content:
 *           application/json:
 *             schema:
 *               $ref: "#/components/schemas/ErrorResponse"
 *             example:
 *               success: false
 *               message: Authentication token is required
 *       403:
 *         description: Forbidden — user does not own this booking
 *         content:
 *           application/json:
 *             schema:
 *               $ref: "#/components/schemas/ErrorResponse"
 *             example:
 *               success: false
 *               message: "Forbidden: you do not own this booking"
 *       404:
 *         description: Booking or associated event not found
 *         content:
 *           application/json:
 *             schema:
 *               $ref: "#/components/schemas/ErrorResponse"
 *             example:
 *               success: false
 *               message: Booking not found
 *       409:
 *         description: Booking is already cancelled
 *         content:
 *           application/json:
 *             schema:
 *               $ref: "#/components/schemas/ErrorResponse"
 *             example:
 *               success: false
 *               message: Booking is already cancelled
 */
export {};
