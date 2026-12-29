import { z } from "zod"

const deleteBlockedDateSchema = z.object({
    id: z
        .string()
        .min(1, "Blocked date id is required"),
})

export default deleteBlockedDateSchema
