import { z } from "zod";

export const bookEventSchema = z.object({
  tickets: z
    .number()
    .int("Tickets must be a whole number")
    .min(1, "At least 1 ticket must be booked"),
});

export type BookEventInput = z.infer<typeof bookEventSchema>;
