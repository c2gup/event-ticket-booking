/**
 * @openapi
 * /:
 *   get:
 *     summary: Root API status
 *     description: Returns a welcome message confirming the Event Booking API is running.
 *     tags:
 *       - Status
 *     responses:
 *       200:
 *         description: Event Booking API is running
 *         content:
 *           application/json:
 *             schema:
 *               $ref: "#/components/schemas/ApiStatusResponse"
 */
export {};
//# sourceMappingURL=root.docs.js.map