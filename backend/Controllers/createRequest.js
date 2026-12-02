
import createRequestSchema from "../schemas/request.schema.js";

// Controller responsible for creating a new medicine request
const createRequest = async (req, res) => {
    try {
        // Get the data sent from the frontend
        const requestData = req.body;
        console.log("Request Body: ", requestData);

        // Validate the received data using Zod
        const result = createRequestSchema.safeParse(requestData);

        // If validation fails, return an error to the frontend
        if (!result.success) {
            return res.status(400).json({
                success: false,
                message: "بيانات الطلب غير صحيحة.",
                errors: result.error.issues
            });
        }

        // Insert the validated request into the database
        const { data, error } = await req.supabase
            .from("request")
            .insert({
                ...result.data,
                status: "pending",
                patient_id: req.user.id,
                visited_pharmacies: []
            })
            .select()
            .single();

        // Handle database errors
        if (error) {
            console.error("Create request error:", error);

            return res.status(500).json({
                success: false,
                message: "تعذر إنشاء الطلب حاليًا، حاول مرة أخرى."
            });
        }

        // Get all active pharmacies
        const { data: pharmacies, error: pharmaciesError } = await req.supabase
            .from("pharmacy")
            .select("id")
            .eq("status", "active");

        // Check if pharmacies were fetched successfully
        if (pharmaciesError) {
            console.error("Fetch pharmacies error:", pharmaciesError);
        } else {

            // Send the new request to each active pharmacy
            pharmacies.forEach((pharmacy) => {
                console.log("Request sent to: ", "pharmacy_" + pharmacy.id);
                req.io
                    .to(`pharmacy_${pharmacy.id}`)
                    .emit("new_request", data);
            });

        }

        // Send success response with the created request
        return res.status(201).json({
            success: true,
            message: "تم إنشاء طلب الدواء بنجاح.",
            request: data
        });

    } catch (error) {
        console.error("Create request error:", error);

        return res.status(500).json({
            success: false,
            message: "حدث خطأ في السيرفر، حاول مرة أخرى."
        });
    }
};

export default createRequest;
