import { Router } from "express";
import { create, list } from "../controllers/event.controller.js";
import { authenticate, authorizeRoles } from "../middlewares/auth.middleware.js";
import { validateBody } from "../middlewares/validate.middleware.js";
import { createEventSchema } from "../validators/event.validator.js";

const router = Router();

router.get("/", list);

router.post(
  "/",
  authenticate,
  authorizeRoles("admin"),
  validateBody(createEventSchema),
  create
);

export default router;
