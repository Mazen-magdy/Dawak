
import { updatePatientProfileSchema } from "../schemas/patient.schema.js";
import { supabaseAuth } from "../Controllers/authController.js";
import { z } from "zod";

export const updatePatientProfile = async (req, res) => {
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
        console.log(profileData)
        // Validate incoming profile data using Zod
        const result = updatePatientProfileSchema.safeParse(profileData);
        console.log("parsed, ", result);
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


export const updatePatientEmail = async (req, res) => {
    try {
        const id = req.user.id;
        const { email } = req.body;

        // Validate email
        const emailSchema = z.string().email();

        if (!emailSchema.safeParse(email).success) {
            return res.status(400).json({
                success: false,
                message: "Please provide a valid email address."
            });
        }

        // Update email in Supabase Auth
        const { data: authData, error: authError } =
            await req.supabase.auth.admin.updateUserById(id, {
                email: email,
                email_confirm: true
            });
        console.log(authData)
        console.log(authError)
        if (authError) {
            return res.status(400).json({
                success: false,
                message: authError.message
            });
        }

        // Update patient table
        const { data: patientData, error: patientError } =
            await req.supabase
                .from("patient")
                .update({
                    email: email,
                    last_modified: new Date().toISOString()
                })
                .eq("id", id)
                .select()
                .single();

        if (patientError) {
            console.error("Patient email update error:", patientError);

            return res.status(500).json({
                success: false,
                message: "Auth email updated, but patient email update failed."
            });
        }

        return res.status(200).json({
            success: true,
            message: "Email updated successfully.",
            data: {
                patient: patientData,
                auth_email: authData.user.email
            }
        });

    } catch (error) {
        console.error("Update patient email error:", error);

        return res.status(500).json({
            success: false,
            message: "Internal server error."
        });
    }
};



export const updatePatientPassword = async (req, res) => {
    try {
        const id = req.user.id;
        const { currentPassword, newPassword } = req.body;

        // Validate input
        if (!currentPassword || !newPassword) {
            return res.status(400).json({
                success: false,
                message: "Current password and new password are required."
            });
        }

        if (typeof currentPassword !== "string" ||
            typeof newPassword !== "string" ||
            newPassword.length < 8) {
            return res.status(400).json({
                success: false,
                message: "New password must contain at least 8 characters."
            });
        }

        if (currentPassword === newPassword) {
            return res.status(400).json({
                success: false,
                message: "New password must be different from the current password."
            });
        }

        // Verify current password
        const { data: userData, error: verifyError } =
            await supabaseAuth.auth.signInWithPassword({
                email: req.user.email,
                password: currentPassword
            });

        if (verifyError || !userData.user || userData.user.id !== id) {
            return res.status(400).json({
                success: false,
                message: "Current password is incorrect."
            });
        }

        // Update password
        const { data, error } =
            await supabaseAuth.auth.admin.updateUserById(id, {
                password: newPassword
            });

        if (error) {
            return res.status(400).json({
                success: false,
                message: error.message
            });
        }

        return res.status(200).json({
            success: true,
            message: "Password updated successfully."
        });

    } catch (error) {
        console.error("Update patient password error:", error);

        return res.status(500).json({
            success: false,
            message: "Internal server error."
        });
    }
};