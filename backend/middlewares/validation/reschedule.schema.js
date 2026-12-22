import { z } from "zod"

const rescheduleSchema = z.object({
    slotStart: z
        .string()
        .min(1, "Slot is required")
        .refine((v) => !Number.isNaN(new Date(v).getTime()), "Invalid slot"),
})

export default rescheduleSchema
