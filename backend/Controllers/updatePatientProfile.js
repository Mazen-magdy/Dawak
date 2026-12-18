import {
  updatePatientProfileSchema,
  emailSchema,
} from "../schemas/patient.schema.js";
import { supabaseAuth } from "../Controllers/authController.js";
import { getUserSupabase } from "./authController.js";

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
        message: "Invalid authenticated user.",
      });
    }
    console.log(profileData);
    // Validate incoming profile data using Zod
    const result = updatePatientProfileSchema.safeParse(profileData);
    console.log("parsed, ", result);
    // Return validation errors if the data is invalid
    if (!result.success) {
      return res.status(400).json({
        success: false,
        message: "Invalid profile data.",
        errors: result.error.issues,
      });
    }

    // Get only validated data
    const updates = result.data;

    // Check if at least one field was provided
    if (Object.keys(updates).length === 0) {
      return res.status(400).json({
        success: false,
        message: "No fields provided for update.",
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
        message: error.message,
      });
    }

    // Check if a patient with this ID exists
    if (!data || data.length === 0) {
      return res.status(404).json({
        success: false,
        message: "Patient not found.",
      });
    }

    // Return the updated patient data
    return res.status(200).json({
      success: true,
      message: "Patient profile updated successfully.",
      data: data[0],
    });
  } catch (error) {
    // Log unexpected errors for debugging
    console.error("Update patient profile error:", error);

    return res.status(500).json({
      success: false,
      message: "Internal server error.",
    });
  }
};

// Update patient email and send verification OTP

export const updatePatientEmail = async (req, res) => {
  try {
    const id = req.user.id;
    const { email } = req.body;

    console.log("Patient email change started.");

    // Validate email using Zod
    const emailValidation = emailSchema.safeParse({ email });
    if (!emailValidation.success) {
      return res.status(400).json({
        success: false,
        message: "البريد الإلكتروني غير صحيح.",
      });
    }

    if (!req.refreshToken) {
      return res.status(401).json({
        success: false,
        message: "Refresh token is required.",
      });
    }

    const userSupabase = getUserSupabase();

    const { data: sessionData, error: sessionError } =
      await userSupabase.auth.setSession({
        access_token: req.accessToken,
        refresh_token: req.refreshToken,
      });

    if (sessionError) {
      console.error("Session error:", sessionError.message);

      return res.status(401).json({
        success: false,
        message: "Authentication session is invalid.",
      });
    }

    const { error } = await userSupabase.auth.updateUser({
      email,
    });

    if (error) {
      console.error("Patient email change request failed:", error.message);

      return res.status(400).json({
        success: false,
        message: "تعذر إرسال رمز التحقق إلى البريد الإلكتروني الجديد.",
      });
    }

    console.log("Patient email verification OTP sent.");

    return res.status(200).json({
      success: true,
      message:
        "تم إرسال رمز التحقق إلى بريدك الإلكتروني الجديد، برجاء مراجعة بريدك.",
    });
  } catch (error) {
    console.error("Unexpected error in updatePatientEmail:", error);

    return res.status(500).json({
      success: false,
      message: "حدث خطأ في السيرفر، حاول مرة أخرى.",
    });
  }
};

// Verify patient email using OTP and update the patient table

export const verifyPatientEmail = async (req, res) => {
  try {
    const id = req.user.id;
    const { email, otp } = req.body;

    console.log("Patient email verification started.");

    // Validate the new email
    const emailValidation = emailSchema.safeParse({ email });

    if (!emailValidation.success || !otp) {
      return res.status(400).json({
        success: false,
        message: "البريد الإلكتروني أو رمز التحقق غير صحيح.",
      });
    }

    // Create a user-specific Supabase client
    const userSupabase = getUserSupabase();

    // Restore the user's session
    if (!req.refreshToken) {
      return res.status(401).json({
        success: false,
        message: "Refresh token is required.",
      });
    }

    const { error: sessionError } = await userSupabase.auth.setSession({
      access_token: req.accessToken,
      refresh_token: req.refreshToken,
    });

    if (sessionError) {
      console.error("Session error:", sessionError.message);
      return res.status(401).json({
        success: false,
        message: "Authentication session is invalid.",
      });
    }

    // Verify the OTP sent to the new email
    const { data, error: verifyError } = await userSupabase.auth.verifyOtp({
      email,
      token: otp,
      type: "email_change",
    });

    if (verifyError) {
      console.error("Patient email verification failed:", verifyError.message);
      return res.status(400).json({
        success: false,
        message: "رمز التحقق غير صحيح أو منتهي الصلاحية.",
      });
    }

    // Confirm that Supabase Auth updated the email
    if (data.user.email !== email) {
      console.error("Auth email was not updated:", data.user.email);

      return res.status(400).json({
        success: false,
        message: "تم التحقق لكن لم يتم تحديث البريد الإلكتروني في Auth.",
      });
    }

    // Update the patient table using the admin client
    const { error: updateError } = await req.supabase
      .from("patient")
      .update({
        email,
        last_modified: new Date().toISOString(),
      })
      .eq("id", id);

    if (updateError) {
      console.error("Patient table email update failed:", updateError.message);
      return res.status(500).json({
        success: false,
        message: "تم تأكيد البريد الإلكتروني ولكن تعذر تحديث بيانات المريض.",
      });
    }

    console.log("Patient email updated successfully.");

    return res.status(200).json({
      success: true,
      message: "تم تأكيد البريد الإلكتروني وتحديثه بنجاح.",
    });
  } catch (error) {
    console.error("Unexpected error in verifyPatientEmail:", error);
    return res.status(500).json({
      success: false,
      message: "حدث خطأ في السيرفر، حاول مرة أخرى.",
    });
  }
};


// Update patient password

export const updatePatientPassword = async (req, res) => {
  try {
    const id = req.user.id;
    const { currentPassword, newPassword } = req.body;

    // Validate input
    if (!currentPassword || !newPassword) {
      return res.status(400).json({
        success: false,
        message: "Current password and new password are required.",
      });
    }

    if (
      typeof currentPassword !== "string" ||
      typeof newPassword !== "string" ||
      newPassword.length < 8
    ) {
      return res.status(400).json({
        success: false,
        message: "New password must contain at least 8 characters.",
      });
    }

    if (currentPassword === newPassword) {
      return res.status(400).json({
        success: false,
        message: "New password must be different from the current password.",
      });
    }

    // Verify current password
    const { data: userData, error: verifyError } =
      await supabaseAuth.auth.signInWithPassword({
        email: req.user.email,
        password: currentPassword,
      });

    if (verifyError || !userData.user || userData.user.id !== id) {
      return res.status(400).json({
        success: false,
        message: "Current password is incorrect.",
      });
    }

    // Update password
    const { data, error } = await supabaseAuth.auth.admin.updateUserById(id, {
      password: newPassword,
    });

    if (error) {
      return res.status(400).json({
        success: false,
        message: error.message,
      });
    }

    return res.status(200).json({
      success: true,
      message: "Password updated successfully.",
    });
  } catch (error) {
    console.error("Update patient password error:", error);

    return res.status(500).json({
      success: false,
      message: "Internal server error.",
    });
  }
};
