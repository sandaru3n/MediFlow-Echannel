import { z } from "zod"

const updatePatientSchema = z.object({
    firstName: z
        .string()
        .trim()
        .min(2, "First name too short")
        .max(100, "First name too long")
        .regex(/^[A-Za-z\s'-]+$/, "Invalid first name")
        .optional(),

    lastName: z
        .string()
        .trim()
        .min(2, "Last name too short")
        .max(100, "Last name too long")
        .regex(/^[A-Za-z\s'-]+$/, "Invalid last name")
        .optional(),

    email: z
        .string()
        .trim()
        .min(1, "Email is required")
        .email("Invalid email format")
        .max(255)
        .optional(),

    phone: z
        .string()
        .trim()
        .min(10, "Phone number too short")
        .max(20, "Phone number too long")
        .regex(/^[\d\s+()-]+$/, "Invalid phone number")
        .optional(),

    language: z
        .enum(["en", "si", "ta"], { message: "Invalid language" })
        .optional(),
}).refine((data) => Object.values(data).some((value) => value !== undefined), {
    message: "At least one field is required",
})

export default updatePatientSchema
