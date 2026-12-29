import { z } from "zod"

const createAvailabilitySchema = z.object({
    weekday: z
        .number()
        .int("Weekday must be a whole number")
        .min(0, "Invalid weekday")
        .max(6, "Invalid weekday"),

    startTime: z
        .string()
        .regex(/^([01]\d|2[0-3]):[0-5]\d$/, "Invalid start time"),

    endTime: z
        .string()
        .regex(/^([01]\d|2[0-3]):[0-5]\d$/, "Invalid end time"),

    slotMinutes: z
        .number()
        .int("Slot minutes must be a whole number")
        .min(5, "Slot minutes must be at least 5")
        .max(120, "Slot minutes cannot be more than 120"),
})

export default createAvailabilitySchema
