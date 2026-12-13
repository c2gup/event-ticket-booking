import { Router } from "express";
import { getMyBookings } from "../controllers/booking.controller.js";
import { authenticate } from "../middlewares/auth.middleware.js";

const router = Router();

router.get("/me", authenticate, getMyBookings);

export default router;
