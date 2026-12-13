/**
 * @openapi
 * components:
 *   schemas:
 *     Booking:
 *       type: object
 *       required:
 *         - _id
 *         - user
 *         - event
 *         - tickets
 *         - totalPrice
 *         - bookedAt
 *         - status
 *       properties:
 *         _id:
 *           type: string
 *           example: 675b9e8f1c2d3e4f5a6b7ca0
 *         user:
 *           type: string
 *           example: 675b9e8f1c2d3e4f5a6b7c8d
 *         event:
 *           type: string
 *           example: 675b9e8f1c2d3e4f5a6b7c90
 *         tickets:
 *           type: integer
 *           minimum: 1
 *           example: 2
 *         totalPrice:
 *           type: number
 *           minimum: 0
 *           example: 1000
 *         bookedAt:
 *           type: string
 *           format: date-time
 *           example: 2026-12-13T14:50:00.000Z
 *         status:
 *           type: string
 *           enum:
 *             - confirmed
 *             - cancelled
 *           example: confirmed
 *         createdAt:
 *           type: string
 *           format: date-time
 *         updatedAt:
 *           type: string
 *           format: date-time
 *     BookEventRequest:
 *       type: object
 *       required:
 *         - tickets
 *       properties:
 *         tickets:
 *           type: integer
 *           minimum: 1
 *           example: 2
 *     BookEventResponse:
 *       type: object
 *       required:
 *         - success
 *         - message
 *         - data
 *       properties:
 *         success:
 *           type: boolean
 *           example: true
 *         message:
 *           type: string
 *           example: Booking confirmed
 *         data:
 *           $ref: "#/components/schemas/Booking"
 */
export {};
