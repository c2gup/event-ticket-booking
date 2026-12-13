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
 */
export {};
