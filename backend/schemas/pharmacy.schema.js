
import { z } from "zod";

export const updatePharmacyProfileSchema = z.object({

    // Basic information
    name: z.string().min(2, "Pharmacy name must be at least 2 characters").optional(),

    description: z.string().optional(),

    // Contact information
    phone: z.string().optional(),

    // Address
    address: z.string().optional(),

    latitude: z.number()
        .min(-90, "Invalid latitude")
        .max(90, "Invalid latitude")
        .optional(),

    longitude: z.number()
        .min(-180, "Invalid longitude")
        .max(180, "Invalid longitude")
        .optional(),

    // Profile image URL
    image: z.string().url("Invalid image URL").optional(),

    // Social media and website links
    links: z.record(z.string(), z.unknown()).optional(),

}).strict();
