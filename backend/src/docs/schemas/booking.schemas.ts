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
 *     PopulatedEventSummary:
 *       type: object
 *       required:
 *         - _id
 *         - eventCode
 *         - name
 *         - venue
 *         - category
 *         - date
 *         - ticketPrice
 *       properties:
 *         _id:
 *           type: string
 *           example: 675b9e8f1c2d3e4f5a6b7c90
 *         eventCode:
 *           type: string
 *           example: ME-101
 *         name:
 *           type: string
 *           example: Jazz Night
 *         venue:
 *           type: string
 *           example: Blue Note
 *         category:
 *           type: string
 *           enum:
 *             - concert
 *             - conference
 *             - sports
 *             - theatre
 *           example: concert
 *         date:
 *           type: string
 *           format: date-time
 *           example: 2027-06-15T19:00:00.000Z
 *         ticketPrice:
 *           type: number
 *           minimum: 0
 *           example: 200
 *     BookingWithEvent:
 *       allOf:
 *         - $ref: "#/components/schemas/Booking"
 *         - type: object
 *           properties:
 *             event:
 *               $ref: "#/components/schemas/PopulatedEventSummary"
 *     MyBookingsResponse:
 *       type: object
 *       required:
 *         - success
 *         - data
 *       properties:
 *         success:
 *           type: boolean
 *           example: true
 *         data:
 *           type: array
 *           items:
 *             $ref: "#/components/schemas/BookingWithEvent"
 *     BookingResponse:
 *       type: object
 *       required:
 *         - success
 *         - data
 *       properties:
 *         success:
 *           type: boolean
 *           example: true
 *         data:
 *           $ref: "#/components/schemas/Booking"
 */
export {};
