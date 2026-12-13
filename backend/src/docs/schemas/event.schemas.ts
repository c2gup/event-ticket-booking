/**
 * @openapi
 * components:
 *   schemas:
 *     Event:
 *       type: object
 *       required:
 *         - _id
 *         - eventCode
 *         - name
 *         - venue
 *         - category
 *         - date
 *         - ticketPrice
 *         - totalSeats
 *         - availableSeats
 *       properties:
 *         _id:
 *           type: string
 *           example: 675b9e8f1c2d3e4f5a6b7c90
 *         eventCode:
 *           type: string
 *           example: EVT-101
 *         name:
 *           type: string
 *           example: Summer Rock Concert
 *         venue:
 *           type: string
 *           example: City Arena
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
 *           example: 49.99
 *         totalSeats:
 *           type: integer
 *           minimum: 0
 *           example: 200
 *         availableSeats:
 *           type: integer
 *           minimum: 0
 *           example: 200
 *         createdAt:
 *           type: string
 *           format: date-time
 *         updatedAt:
 *           type: string
 *           format: date-time
 *     CreateEventRequest:
 *       type: object
 *       required:
 *         - eventCode
 *         - name
 *         - venue
 *         - category
 *         - date
 *         - ticketPrice
 *         - totalSeats
 *       properties:
 *         eventCode:
 *           type: string
 *           minLength: 1
 *           description: Stored in uppercase.
 *           example: EVT-101
 *         name:
 *           type: string
 *           minLength: 1
 *           example: Summer Rock Concert
 *         venue:
 *           type: string
 *           minLength: 1
 *           example: City Arena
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
 *           example: 49.99
 *         totalSeats:
 *           type: integer
 *           minimum: 0
 *           example: 200
 *     UpdateEventRequest:
 *       type: object
 *       description: Partial update payload (eventCode is immutable).
 *       properties:
 *         name:
 *           type: string
 *           minLength: 1
 *           example: Updated Summer Rock Concert
 *         venue:
 *           type: string
 *           minLength: 1
 *           example: National Stadium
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
 *           example: 2027-07-01T20:00:00.000Z
 *         ticketPrice:
 *           type: number
 *           minimum: 0
 *           example: 75
 *         totalSeats:
 *           type: integer
 *           minimum: 0
 *           description: Cannot be less than already booked seats.
 *           example: 250
 *     CreateEventResponse:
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
 *           example: Event created successfully
 *         data:
 *           $ref: "#/components/schemas/Event"
 *     EventResponse:
 *       type: object
 *       required:
 *         - success
 *         - data
 *       properties:
 *         success:
 *           type: boolean
 *           example: true
 *         data:
 *           $ref: "#/components/schemas/Event"
 *     EventListResponse:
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
 *             $ref: "#/components/schemas/Event"
 *     AddSeatsRequest:
 *       type: object
 *       required:
 *         - seats
 *       properties:
 *         seats:
 *           type: integer
 *           minimum: 1
 *           example: 5
 */
export {};
