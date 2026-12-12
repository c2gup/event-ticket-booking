/**
 * @openapi
 * /api/health:
 *   get:
 *     summary: Check server health
 *     description: Returns the current health status of the backend server.
 *     tags:
 *       - Health
 *     responses:
 *       200:
 *         description: Server is running
 *         content:
 *           application/json:
 *             schema:
 *               $ref: "#/components/schemas/HealthResponse"
 */
export {};
//# sourceMappingURL=health.docs.js.map