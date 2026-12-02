
import { updatePharmacyProfileSchema } from "../schemas/pharmacy.schema.js";
import { supabaseAuth } from "../Controllers/authController.js";
import { z } from "zod";

// Update pharmacy profile
export const updatePharmacyProfile = async (req, res) => {
    try {

        console.log("Request body:", req.body);
        console.log("Request params:", req.params);
        console.log("Request user:", req.user);


        const id = req.user.id;
        const profileData = req.body;

        if (!id) {
            return res.status(400).json({
                success: false,
                message: "Invalid authenticated user."
            });
        }

        // Validate incoming data
        const result = updatePharmacyProfileSchema.safeParse(profileData);

        if (!result.success) {
            return res.status(400).json({
                success: false,
                message: "Invalid profile data.",
                errors: result.error.issues
            });
        }

        const updates = result.data;

        if (Object.keys(updates).length === 0) {
            return res.status(400).json({
                success: false,
                message: "No fields provided for update."
            });
        }

        updates.last_modified = new Date().toISOString();

        // Update pharmacy record
        const { data, error } = await req.supabase
            .from("pharmacy")
            .update(updates)
            .eq("id", id)
            .select()
            .single();

        if (error) {
            return res.status(400).json({
                success: false,
                message: error.message
            });
        }

        if (!data) {
            return res.status(404).json({
                success: false,
                message: "Pharmacy not found."
            });
        }

        return res.status(200).json({
            success: true,
            message: "Pharmacy profile updated successfully.",
            data
        });

    } catch (error) {
        console.error("Update pharmacy profile error:", error);

        return res.status(500).json({
            success: false,
            message: "Internal server error."
        });
    }
};


// Update pharmacy email
export const updatePharmacyEmail = async (req, res) => {
    try {
        const id = req.user.id;
        const { email } = req.body;

        if (!id) {
            return res.status(400).json({
                success: false,
                message: "Invalid authenticated user."
            });
        }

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
                email,
                email_confirm: true
            });

        if (authError) {
            return res.status(400).json({
                success: false,
                message: authError.message
            });
        }

        // Update pharmacy table
        const { data: pharmacyData, error: pharmacyError } =
            await req.supabase
                .from("pharmacy")
                .update({
                    email,
                    last_modified: new Date().toISOString()
                })
                .eq("id", id)
                .select()
                .single();

        if (pharmacyError) {
            console.error("Pharmacy email update error:", pharmacyError);

            return res.status(500).json({
                success: false,
                message: "Auth email updated, but pharmacy email update failed."
            });
        }

        return res.status(200).json({
            success: true,
            message: "Email updated successfully.",
            data: {
                pharmacy: pharmacyData,
                auth_email: authData.user.email
            }
        });

    } catch (error) {
        console.error("Update pharmacy email error:", error);

        return res.status(500).json({
            success: false,
            message: "Internal server error."
        });
    }
};


// Update pharmacy password
export const updatePharmacyPassword = async (req, res) => {
    try {
        const id = req.user.id;
        const { currentPassword, newPassword } = req.body;

        if (!id) {
            return res.status(400).json({
                success: false,
                message: "Invalid authenticated user."
            });
        }

        // Validate input
        if (!currentPassword || !newPassword) {
            return res.status(400).json({
                success: false,
                message: "Current password and new password are required."
            });
        }

        if (
            typeof currentPassword !== "string" ||
            typeof newPassword !== "string" ||
            newPassword.length < 8
        ) {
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

        if (
            verifyError ||
            !userData.user ||
            userData.user.id !== id
        ) {
            return res.status(400).json({
                success: false,
                message: "Current password is incorrect."
            });
        }

        // Update password using admin client
        const { error } =
            await req.supabase.auth.admin.updateUserById(id, {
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
        console.error("Update pharmacy password error:", error);

        return res.status(500).json({
            success: false,
            message: "Internal server error."
        });
    }
};
