import { Router } from "express";
import { book } from "../controllers/booking.controller.js";
import { create, list, remove, search, update } from "../controllers/event.controller.js";
import { authenticate, authorizeRoles } from "../middlewares/auth.middleware.js";
import { validateBody } from "../middlewares/validate.middleware.js";
import { bookEventSchema } from "../validators/booking.validator.js";
import { createEventSchema, updateEventSchema } from "../validators/event.validator.js";

const router = Router();

router.get("/", list);
router.get("/search", search);

router.post(
  "/",
  authenticate,
  authorizeRoles("admin"),
  validateBody(createEventSchema),
  create
);

router.put(
  "/:id",
  authenticate,
  authorizeRoles("admin"),
  validateBody(updateEventSchema),
  update
);

router.delete(
  "/:id",
  authenticate,
  authorizeRoles("admin"),
  remove
);

router.post(
  "/:id/book",
  authenticate,
  validateBody(bookEventSchema),
  book
);

export default router;
