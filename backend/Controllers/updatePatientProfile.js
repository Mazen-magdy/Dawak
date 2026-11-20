
import { updatePatientProfileSchema } from "../schemas/patient.schema.js";

const updatePatientProfile = async (req, res) => {
    try {
        /*// Extract patient ID separately from profile data
        const { id, ...profileData } = req.body;*/

        // Get the authenticated user's ID from the verified access token
        const id = req.user.id;

        // Extract profile data from the request body
        const profileData = req.body;

        // Check if patient ID was provided
        if (!id) {
            return res.status(400).json({
                success: false,
                message: "Invalid authenticated user."
            });
        }

        // Validate incoming profile data using Zod
        const result = updatePatientProfileSchema.safeParse(profileData);

        // Return validation errors if the data is invalid
        if (!result.success) {
            return res.status(400).json({
                success: false,
                message: "Invalid profile data.",
                errors: result.error.issues
            });
        }

        // Get only validated data
        const updates = result.data;

        // Check if at least one field was provided
        if (Object.keys(updates).length === 0) {
            return res.status(400).json({
                success: false,
                message: "No fields provided for update."
            });
        }

        // Update the last modification timestamp
        updates.last_modified = new Date().toISOString();

        // Update the patient record in Supabase
        const { data, error } = await req.supabase
            .from("patient")
            .update(updates)
            .eq("id", id)
            .select();

        // Handle Supabase errors
        if (error) {
            return res.status(400).json({
                success: false,
                message: error.message
            });
        }

        // Check if a patient with this ID exists
        if (!data || data.length === 0) {
            return res.status(404).json({
                success: false,
                message: "Patient not found."
            });
        }

        // Return the updated patient data
        return res.status(200).json({
            success: true,
            message: "Patient profile updated successfully.",
            data: data[0]
        });

    } catch (error) {
        // Log unexpected errors for debugging
        console.error("Update patient profile error:", error);

        return res.status(500).json({
            success: false,
            message: "Internal server error."
        });
    }
};

export default updatePatientProfile;
