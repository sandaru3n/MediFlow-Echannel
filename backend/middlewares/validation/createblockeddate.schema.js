import { z } from "zod"

const createBlockedDateSchema = z.object({
    blockedOn: z
        .string()
        .regex(/^\d{4}-\d{2}-\d{2}$/, "Invalid date"),

    reason: z
        .string()
        .trim()
        .max(190, "Reason too long")
        .nullish(),
})

export default createBlockedDateSchema
