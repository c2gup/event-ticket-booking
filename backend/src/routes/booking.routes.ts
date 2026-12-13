import { Router } from "express";
import { cancel, getMyBookings } from "../controllers/booking.controller.js";
import { authenticate } from "../middlewares/auth.middleware.js";

const router = Router();

router.get("/me", authenticate, getMyBookings);
router.post("/:id/cancel", authenticate, cancel);

export default router;
