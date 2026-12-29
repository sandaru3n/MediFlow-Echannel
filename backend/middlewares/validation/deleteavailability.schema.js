import { z } from "zod"

const deleteAvailabilitySchema = z.object({
    id: z
        .string()
        .min(1, "Availability id is required"),
})

export default deleteAvailabilitySchema
