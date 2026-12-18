
import { updatePharmacyProfileSchema } from "../schemas/pharmacy.schema.js";
import { getUserSupabase } from "./authController.js";
import { emailSchema } from "../schemas/patient.schema.js";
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


// Update pharmacy email and send verification OTP

export const updatePharmacyEmail = async (req, res) => {
    try {
        const { email } = req.body;

        console.log("[Update Pharmacy Email] Request received.");

        // Validate email using Zod
        const emailValidation = emailSchema.safeParse({ email });

        if (!emailValidation.success) {
            console.warn("[Update Pharmacy Email] Email validation failed.");

            return res.status(400).json({
                success: false,
                message: "البريد الإلكتروني غير صحيح.",
            });
        }

        // Check refresh token
        if (!req.refreshToken) {
            console.warn("[Update Pharmacy Email] Refresh token is missing.");

            return res.status(401).json({
                success: false,
                message: "Refresh token is required.",
            });
        }

        // Create a user-specific Supabase client
        const userSupabase = getUserSupabase();

        // Restore the user's session
        const { error: sessionError } =
            await userSupabase.auth.setSession({
                access_token: req.accessToken,
                refresh_token: req.refreshToken,
            });

        if (sessionError) {
            console.error(
                "[Update Pharmacy Email] Session error:",
                sessionError.message
            );

            return res.status(401).json({
                success: false,
                message: "جلسة المستخدم غير صالحة.",
            });
        }

        console.log("[Update Pharmacy Email] Session restored successfully.");

        // Send verification OTP to the new email
        const { error } = await userSupabase.auth.updateUser({
            email,
        });

        if (error) {
            console.error(
                "[Update Pharmacy Email] Email change request failed:",
                error.message
            );

            return res.status(400).json({
                success: false,
                message: "تعذر إرسال رمز التحقق إلى البريد الإلكتروني الجديد.",
            });
        }

        console.log("[Update Pharmacy Email] Verification OTP sent successfully.");

        return res.status(200).json({
            success: true,
            message:
                "تم إرسال رمز التحقق إلى بريدك الإلكتروني الجديد، برجاء مراجعة بريدك.",
        });

    } catch (error) {
        console.error(
            "[Update Pharmacy Email] Server error:",
            error.message
        );

        return res.status(500).json({
            success: false,
            message: "حدث خطأ في السيرفر، حاول مرة أخرى.",
        });
    }
};


// Verify pharmacy email and update the pharmacy table

export const verifyPharmacyEmail = async (req, res) => {
    try {
        const id = req.user.id;
        const { email, otp } = req.body;

        console.log("[Verify Pharmacy Email] Request received.");

        // Validate email and OTP
        const emailValidation = emailSchema.safeParse({ email });

        if (!emailValidation.success || !otp) {
            console.warn("[Verify Pharmacy Email] Invalid email or OTP.");

            return res.status(400).json({
                success: false,
                message: "البريد الإلكتروني أو رمز التحقق غير صحيح.",
            });
        }

        // Check refresh token
        if (!req.refreshToken) {
            console.warn("[Verify Pharmacy Email] Refresh token is missing.");

            return res.status(401).json({
                success: false,
                message: "Refresh token is required.",
            });
        }

        // Create a user-specific Supabase client
        const userSupabase = getUserSupabase();

        // Restore the user's session
        const { error: sessionError } =
            await userSupabase.auth.setSession({
                access_token: req.accessToken,
                refresh_token: req.refreshToken,
            });

        if (sessionError) {
            console.error(
                "[Verify Pharmacy Email] Session error:",
                sessionError.message
            );

            return res.status(401).json({
                success: false,
                message: "جلسة المستخدم غير صالحة.",
            });
        }

        console.log("[Verify Pharmacy Email] Session restored successfully.");

        // Verify OTP sent to the new email
        const { data, error: verifyError } =
            await userSupabase.auth.verifyOtp({
                email,
                token: otp,
                type: "email_change",
            });

        if (verifyError) {
            console.error(
                "[Verify Pharmacy Email] OTP verification failed:",
                verifyError.message
            );

            return res.status(400).json({
                success: false,
                message: "رمز التحقق غير صحيح أو منتهي الصلاحية.",
            });
        }

        console.log("[Verify Pharmacy Email] OTP verified successfully.");

        // Confirm that Supabase Auth updated the email
        if (data.user.email !== email) {
            console.error(
                "[Verify Pharmacy Email] Auth email mismatch:",
                data.user.email
            );

            return res.status(400).json({
                success: false,
                message: "تم التحقق لكن لم يتم تحديث البريد الإلكتروني في Auth.",
            });
        }

        console.log("[Verify Pharmacy Email] Auth email updated successfully.");

        // Update pharmacy table using the admin client
        const { error: updateError } = await req.supabase
            .from("pharmacy")
            .update({
                email,
                last_modified: new Date().toISOString(),
            })
            .eq("id", id);

        if (updateError) {
            console.error(
                "[Verify Pharmacy Email] Pharmacy table update failed:",
                updateError.message
            );

            return res.status(500).json({
                success: false,
                message: "تم تأكيد البريد الإلكتروني ولكن تعذر تحديث بيانات الصيدلية.",
            });
        }

        console.log("[Verify Pharmacy Email] Pharmacy email updated successfully.");

        return res.status(200).json({
            success: true,
            message: "تم تأكيد البريد الإلكتروني وتحديثه بنجاح.",
        });

    } catch (error) {
        console.error(
            "[Verify Pharmacy Email] Server error:",
            error.message
        );

        return res.status(500).json({
            success: false,
            message: "حدث خطأ في السيرفر، حاول مرة أخرى.",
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
