import { z } from "zod"

const patientLoginSchema = z.object({
    phone: z
        .string()
        .trim()
        .min(1, "Phone number is required")
        .min(10, "Phone number too short")
        .max(20, "Phone number too long")
        .regex(/^[\d\s+()-]+$/, "Invalid phone number"),

    password: z
        .string()
        .min(1, "Password is required"),
})

export default patientLoginSchema
