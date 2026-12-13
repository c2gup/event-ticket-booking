/**
 * @openapi
 * /api/events:
 *   get:
 *     summary: List upcoming events
 *     description: Returns all upcoming events (date strictly in the future), sorted by date ascending.
 *     tags:
 *       - Events
 *     responses:
 *       200:
 *         description: Upcoming events retrieved successfully
 *         content:
 *           application/json:
 *             schema:
 *               $ref: "#/components/schemas/EventListResponse"
 *   post:
 *     summary: Create a new event
 *     description: Creates a new event. Requires an authenticated admin user. Stores eventCode in uppercase and initializes availableSeats equal to totalSeats.
 *     tags:
 *       - Events
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: "#/components/schemas/CreateEventRequest"
 *     responses:
 *       201:
 *         description: Event created successfully
 *         content:
 *           application/json:
 *             schema:
 *               $ref: "#/components/schemas/CreateEventResponse"
 *       400:
 *         description: Validation failed
 *         content:
 *           application/json:
 *             schema:
 *               $ref: "#/components/schemas/ValidationErrorResponse"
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
 *         description: Forbidden — admin role required
 *         content:
 *           application/json:
 *             schema:
 *               $ref: "#/components/schemas/ErrorResponse"
 *             example:
 *               success: false
 *               message: "Forbidden: insufficient permissions"
 *       409:
 *         description: Duplicate eventCode
 *         content:
 *           application/json:
 *             schema:
 *               $ref: "#/components/schemas/ErrorResponse"
 *             example:
 *               success: false
 *               message: Event code already exists
 * /api/events/search:
 *   get:
 *     summary: Search upcoming events by name
 *     description: Searches upcoming events (date strictly in the future) by case-insensitive partial name match, ordered by date ascending.
 *     tags:
 *       - Events
 *     parameters:
 *       - in: query
 *         name: name
 *         required: false
 *         schema:
 *           type: string
 *         description: Case-insensitive partial event name to search for.
 *         example: Rock
 *     responses:
 *       200:
 *         description: Matching upcoming events retrieved successfully
 *         content:
 *           application/json:
 *             schema:
 *               $ref: "#/components/schemas/EventListResponse"
 * /api/events/{id}:
 *   put:
 *     summary: Update an existing event
 *     description: Updates supported fields of an existing event while keeping eventCode immutable and preserving seat consistency (totalSeats cannot be less than already booked seats). Requires an authenticated admin user.
 *     tags:
 *       - Events
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: MongoDB ObjectId of the event to update.
 *         example: 675b9e8f1c2d3e4f5a6b7c90
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: "#/components/schemas/UpdateEventRequest"
 *     responses:
 *       200:
 *         description: Event updated successfully
 *         content:
 *           application/json:
 *             schema:
 *               $ref: "#/components/schemas/EventResponse"
 *       400:
 *         description: Validation failed, invalid event ID, or totalSeats less than already booked seats
 *         content:
 *           application/json:
 *             schema:
 *               oneOf:
 *                 - $ref: "#/components/schemas/ValidationErrorResponse"
 *                 - $ref: "#/components/schemas/ErrorResponse"
 *             examples:
 *               validationError:
 *                 summary: Payload validation failure
 *                 value:
 *                   success: false
 *                   message: Validation failed
 *                   errors: []
 *               seatConsistencyError:
 *                 summary: Total seats lower than booked seats
 *                 value:
 *                   success: false
 *                   message: Total seats cannot be less than already booked seats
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
 *         description: Forbidden — admin role required
 *         content:
 *           application/json:
 *             schema:
 *               $ref: "#/components/schemas/ErrorResponse"
 *             example:
 *               success: false
 *               message: "Forbidden: insufficient permissions"
 *       404:
 *         description: Event not found
 *         content:
 *           application/json:
 *             schema:
 *               $ref: "#/components/schemas/ErrorResponse"
 *             example:
 *               success: false
 *               message: Event not found
 *   delete:
 *     summary: Delete an existing event
 *     description: Deletes an existing event if it has no confirmed bookings. Requires an authenticated admin user.
 *     tags:
 *       - Events
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: MongoDB ObjectId of the event to delete.
 *         example: 675b9e8f1c2d3e4f5a6b7c90
 *     responses:
 *       200:
 *         description: Event deleted successfully
 *         content:
 *           application/json:
 *             schema:
 *               $ref: "#/components/schemas/SuccessMessageResponse"
 *             example:
 *               success: true
 *               message: Event deleted successfully
 *       400:
 *         description: Invalid event ID
 *         content:
 *           application/json:
 *             schema:
 *               $ref: "#/components/schemas/ErrorResponse"
 *             example:
 *               success: false
 *               message: Invalid event ID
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
 *         description: Forbidden — admin role required
 *         content:
 *           application/json:
 *             schema:
 *               $ref: "#/components/schemas/ErrorResponse"
 *             example:
 *               success: false
 *               message: "Forbidden: insufficient permissions"
 *       404:
 *         description: Event not found
 *         content:
 *           application/json:
 *             schema:
 *               $ref: "#/components/schemas/ErrorResponse"
 *             example:
 *               success: false
 *               message: Event not found
 *       409:
 *         description: Event has confirmed bookings and cannot be deleted
 *         content:
 *           application/json:
 *             schema:
 *               $ref: "#/components/schemas/ErrorResponse"
 *             example:
 *               success: false
 *               message: Cannot delete event with confirmed bookings
 * /api/events/{id}/add-seats:
 *   post:
 *     summary: Add seats to an existing event
 *     description: Atomically increases both totalSeats and availableSeats for an existing event without affecting existing bookings. Requires an authenticated admin user.
 *     tags:
 *       - Events
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: MongoDB ObjectId of the event.
 *         example: 675b9e8f1c2d3e4f5a6b7c90
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: "#/components/schemas/AddSeatsRequest"
 *     responses:
 *       200:
 *         description: Seats added and updated event returned
 *         content:
 *           application/json:
 *             schema:
 *               $ref: "#/components/schemas/EventResponse"
 *       400:
 *         description: Invalid event ID or payload validation failure
 *         content:
 *           application/json:
 *             schema:
 *               oneOf:
 *                 - $ref: "#/components/schemas/ValidationErrorResponse"
 *                 - $ref: "#/components/schemas/ErrorResponse"
 *             examples:
 *               validationError:
 *                 summary: Payload validation failure
 *                 value:
 *                   success: false
 *                   message: Validation failed
 *                   errors: []
 *               invalidEventId:
 *                 summary: Invalid MongoDB event ID
 *                 value:
 *                   success: false
 *                   message: Invalid event ID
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
 *         description: Forbidden — admin role required
 *         content:
 *           application/json:
 *             schema:
 *               $ref: "#/components/schemas/ErrorResponse"
 *             example:
 *               success: false
 *               message: "Forbidden: insufficient permissions"
 *       404:
 *         description: Event not found
 *         content:
 *           application/json:
 *             schema:
 *               $ref: "#/components/schemas/ErrorResponse"
 *             example:
 *               success: false
 *               message: Event not found
 */
export {};
