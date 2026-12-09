import { z } from "zod";

export const createResponseSchema = z.object({
    request_id: z.number().int().positive(),

    price: z.number().int().nonnegative(),

    amount: z.number().int().positive(),

    notes: z.string().trim().optional().nullable(),

    status: z.boolean().optional().default(true)
});