import { z } from "zod"

const bookingSchema = z.object({
    doctorId: z
        .string()
        .min(1, "Doctor is required"),

    slotStart: z
        .string()
        .min(1, "Slot is required")
        .refine((v) => !Number.isNaN(new Date(v).getTime()), "Invalid slot"),

    fullName: z
        .string()
        .trim()
        .min(2, "Full name too short")
        .max(120, "Full name too long"),

    phone: z
        .string()
        .trim()
        .min(10, "Phone number too short")
        .max(20, "Phone number too long")
        .regex(/^[\d\s+()-]+$/, "Invalid phone number"),

    email: z
        .string()
        .trim()
        .email("Invalid email format")
        .nullish()
        .or(z.literal("")),

    notes: z
        .string()
        .trim()
        .max(500, "Notes too long")
        .nullish(),
})

export default bookingSchema
