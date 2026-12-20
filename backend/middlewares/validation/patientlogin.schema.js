import { z } from "zod"

const patientLoginSchema = z.object({
    email: z
        .string()
        .trim()
        .min(1, "Email is required")
        .email("Invalid email format")
        .max(255),

    password: z
        .string()
        .min(1, "Password is required"),
})

export default patientLoginSchema
