
import { z } from "zod";

// Validation rules for updating patient profile
export const updatePatientProfileSchema = z.object({

    // Patient name: non-empty string, allowing spaces between words
    name: z.string()
        .trim().min(2, "Name cannot be empty").optional(),

    // Egyptian phone number: 11 digits starting with 010, 011, 012, or 015
    phone: z.string()
        .regex(/^01[0125][0-9]{8}$/, "Invalid Egyptian phone number")
        .optional(),

    // Profile image URL or null
    img: z.string().nullable().optional(),

    // Patient address or null
    address: z.string().nullable().optional(),

    // Latitude: valid range is -90 to 90 degrees
    latitude: z.number()
        .min(-90).max(90).nullable().optional(),

    // Longitude: valid range is -180 to 180 degrees
    longitude: z.number()
        .min(-180).max(180).nullable().optional()

// Reject fields that are not allowed in profile updates
}).strict();

export const emailSchema = z.object({
    // Email: must be a valid email format
    email: z.string().email("البريد الإلكتروني غير صحيح")
});
