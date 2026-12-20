import { z } from "zod"

const patientRegisterSchema = z.object({
    firstName: z
        .string()
        .trim()
        .min(2, "First name too short")
        .max(100, "First name too long")
        .regex(/^[A-Za-z\s'-]+$/, "Invalid first name"),

    lastName: z
        .string()
        .trim()
        .min(2, "Last name too short")
        .max(100, "Last name too long")
        .regex(/^[A-Za-z\s'-]+$/, "Invalid last name"),

    email: z
        .string()
        .trim()
        .min(1, "Email is required")
        .email("Invalid email format")
        .max(255),

    phone: z
        .string()
        .trim()
        .min(10, "Phone number too short")
        .max(20, "Phone number too long")
        .regex(/^[\d\s+()-]+$/, "Invalid phone number"),

    password: z
        .string()
        .min(1, "Password is required")
        .min(6, "Password must be at least 6 characters"),
})

export default patientRegisterSchema
