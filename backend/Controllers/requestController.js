
import createRequestSchema from "../schemas/request.schema.js";
import { createResponseSchema } from "../schemas/response.schema.js";
import { notifyPharmacies, notifyPatient } from "../services/oneSignal.service.js";
import cron from 'node-cron';
// Controller responsible for creating a new medicine request
export const createRequest = async (req, res) => {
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

        // Get all active pharmacies xx cahnge to get nearest 10 pharmacies add the incoming segment into a function that iterates 5 iterations each takes 5 minutes 
        // const { data: pharmacies, error: pharmaciesError } = await req.supabase
        //     .from("pharmacy")
        //     .select("id")
        //     .eq("status", "active");

        // perform first iteration immediately
        const { data: pharmacies, error: pharmaciesError } = await req.supabase.rpc('get_next_pharmacies_for_request', {
            p_request_id: data.id,
        });
        // Check if pharmacies were fetched successfully
        if (pharmaciesError) {
            console.error("Fetch pharmacies error:", pharmaciesError);
        } else if (pharmacies?.length) {

            // Send the new request to each active pharmacy
            pharmacies.forEach((pharmacy) => {
                console.log("Request sent to: ", "pharmacy_" + pharmacy.id);
                req.io
                    .to(`pharmacy_${pharmacy.id}`)
                    .emit("new_request", data);
            });

            await notifyPharmacies({
                pharmacyIds: pharmacies.map((pharmacy) => pharmacy.id),
                title: "طلب دواء جديد",
                message: "يوجد طلب دواء جديد من أحد المرضى. اضغط للاطلاع على التفاصيل.",
                data: {
                    type: "new_request",
                    request_id: String(data.id),
                },
            });
        }

        // const { data: pharmacies, error: pharmaciesError } = await supabase.rpc('get_next_pharmacies_for_request', {
        //     p_request_id: requestId,
        // });
        // // Check if pharmacies were fetched successfully
        // if (pharmaciesError) {
        //     console.error("Fetch pharmacies error:", pharmaciesError);
        // } else {

        //     // Send the new request to each active pharmacy
        //     pharmacies.forEach((pharmacy) => {
        //         console.log("Request sent to: ", "pharmacy_" + pharmacy.id);
        //         req.io
        //             .to(`pharmacy_${pharmacy.id}`)
        //             .emit("new_request", data);
        //     });

        // }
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




export const createResponse = async (req, res) => {
    try {
        const requestData = req.body;

        // Validate response data
        const result = createResponseSchema.safeParse(requestData);

        if (!result.success) {
            return res.status(400).json({
                success: false,
                message: "بيانات الرد غير صحيحة.",
                errors: result.error.issues
            });
        }

        // Get authenticated pharmacy
        const { data: pharmacy, error: pharmacyError } = await req.supabase
            .from("pharmacy")
            .select("id, name")
            .eq("id", req.user.id)
            .single();

        if (pharmacyError || !pharmacy) {
            console.error("Fetch pharmacy error:", pharmacyError);

            return res.status(404).json({
                success: false,
                message: "لم يتم العثور على بيانات الصيدلية."
            });
        }

        // Get the medicine request and its patient ID
        const { data: medicineRequest, error: requestError } = await req.supabase
            .from("request")
            .select("id, patient_id")
            .eq("id", result.data.request_id)
            .single();

        if (requestError || !medicineRequest) {
            return res.status(404).json({
                success: false,
                message: "الطلب غير موجود."
            });
        }

        const { data: existingResponse, error: existingResponseError } =
            await req.supabase
                .from("response")
                .select("id")
                .eq("request_id", medicineRequest.id)
                .eq("pharmacy_id", pharmacy.id)
                .limit(1)
                .maybeSingle();

        if (existingResponseError) {
            console.error("Check existing pharmacy response error:", existingResponseError);
            return res.status(500).json({
                success: false,
                message: "تعذر التحقق من الرد السابق."
            });
        }

        if (existingResponse) {
            return res.status(409).json({
                success: false,
                message: "لقد تم الرد على هذا الطلب بالفعل."
            });
        }

        // Insert response into Supabase
        const { data, error } = await req.supabase
            .from("response")
            .insert({
                ...result.data,
                pharmacy_id: pharmacy.id
            })
            .select()
            .single();

        if (error) {
            console.error("Create response error:", error);

            if (error.code === "23505") {
                return res.status(409).json({
                    success: false,
                    message: "لقد تم الرد على هذا الطلب بالفعل."
                });
            }

            return res.status(500).json({
                success: false,
                message: "تعذر إرسال الرد حاليًا، حاول مرة أخرى."
            });
        }

        // Prepare socket notification
        const notificationData = {
            ...data,
            pharmacy: {
                id: pharmacy.id,
                name: pharmacy.name
            },
            request_id: medicineRequest.id
        };

        // Notify the patient through Socket.IO
        req.io
            .to(`patient_${medicineRequest.patient_id}`)
            .emit("new_response", notificationData);

        console.log(
            `Response sent to patient_${medicineRequest.patient_id}`
        );


        await notifyPatient({
            patientId: medicineRequest.patient_id,
            title: "تم الرد على طلبك",
            message: `قامت صيدلية ${pharmacy.name} بالرد على طلب الدواء الخاص بك. اضغط لمعرفة التفاصيل.`,
            data: {
                type: "request_response",
                request_id: String(medicineRequest.id),
            },
        });
        // Return success response
        return res.status(201).json({
            success: true,
            message: "تم إرسال عرض الصيدلية بنجاح.",
            response: data
        });

    } catch (error) {
        console.error("Create response error:", error);

        return res.status(500).json({
            success: false,
            message: "حدث خطأ في السيرفر، حاول مرة أخرى."
        });
    }
};
