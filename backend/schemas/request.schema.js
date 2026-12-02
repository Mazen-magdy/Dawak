
import { z } from "zod";

// Validate the data sent when creating a medicine request
const createRequestSchema = z.object({

    // Medicine name (optional if an image is provided)
    name: z.string()
        .trim()
        .min(1, "اسم الدواء لا يمكن أن يكون فارغًا.")
        .optional(),

    // Prescription image URL (optional if a medicine name is provided)
    image: z.string()
        .url("رابط الصورة غير صحيح.")
        .optional()

}).strict().refine(
    // At least one of name or image must be provided
    (data) => data.name || data.image,
    {
        message: "يجب إدخال اسم الدواء أو إرفاق صورة الروشتة.",
        path: ["name"]
    }
);

export default createRequestSchema;
