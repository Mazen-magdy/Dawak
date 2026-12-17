//Signup with email

import {
    signinSchema,
    forgotPasswordSchema,
    verifyOtpSchema,
    resetPasswordSchema,
} from "../schemas/auth.schema.js";

import { createClient } from "@supabase/supabase-js";

// Create a Supabase client using the service role key for server-side operations

export const supabaseAuth = createClient(
    process.env.SUPABASE_URL,
    process.env.SUPABASE_SERVICE_ROLE_KEY,
);

// Function to create a Supabase client with the provided access token

export const getUserSupabase = (accessToken) => {
    return createClient(
        process.env.SUPABASE_URL,
        process.env.SUPABASE_ANON_KEY,
        {
            global: {
                headers: {
                    Authorization: `Bearer ${accessToken}`
                }
            },
            auth: {
                autoRefreshToken: false,
                persistSession: false
            }
        }
    );
};


// Patient Signup

export const patientSignup = async (req, res) => {
    try {
        console.log("Signup request body:", req.body);

        const { fullName, email, phone, password } = req.body;

        if (!email || !password || !fullName || !phone) {
            return res.status(400).json({
                success: false,
                message: "Email, password, full name, and phone are required.",
            });
        }

        const { data, error } = await supabaseAuth.auth.signUp({
            email,
            password,
            options: {
                data: {
                    full_name: fullName,
                    phone: phone,
                    account_type: "patient",
                },
            },
        });

        if (error) {
            return res.status(400).json({
                success: false,
                message: error.message,
            });
        }

        // const { error: metadataError } =
        //     await supabaseAuth.auth.admin.updateUserById(data.user.id, {
        //         app_metadata: {
        //             account_type: "patient",
        //         },
        //     });

        // if (metadataError) {
        //     console.error("Metadata update error:", metadataError);

        //     return res.status(500).json({
        //         success: false,
        //         message: "Failed to save account type.",
        //     });
        // }

        return res.status(201).json({
            success: true,
            message: "تم إنشاء الحساب بنجاح. تحقق من بريدك الإلكتروني لتأكيد الحساب.",
            user: data.user,
            session: data.session,
        });

    } catch (error) {
        console.error("Signup error:", error);

        return res.status(500).json({
            success: false,
            message: "Internal server error.",
        });
    }
};

//Pharmacy Signup

export const pharmacySignup = async (req, res) => {
    try {
        const {
            pharmacyName,
            address,
            latitude,
            longitude,
            email,
            phone,
            password,
            legal_docs,
        } = req.body;

        // Validate required fields
        if (
            !email ||
            !password ||
            !pharmacyName ||
            !phone ||
            !address ||
            latitude == null ||
            longitude == null ||
            !legal_docs
        ) {
            return res.status(400).json({
                success: false,
                message:
                    "Pharmacy name, address, latitude, longitude, email, password, legal_docs, and phone are required.",
            });
        }

        // Validate coordinates
        const lat = Number(latitude);
        const lng = Number(longitude);

        if (
            !Number.isFinite(lat) ||
            !Number.isFinite(lng) ||
            lat < -90 ||
            lat > 90 ||
            lng < -180 ||
            lng > 180
        ) {
            return res.status(400).json({
                success: false,
                message: "Invalid latitude or longitude.",
            });
        }

        // Create Supabase Auth user
        const { data, error } = await supabaseAuth.auth.signUp({
            email,
            password,
            options: {
                data: {
                    pharmacy_name: pharmacyName,
                    address: address,
                    latitude: lat,
                    longitude: lng,
                    phone: phone,
                    legal_docs: legal_docs,
                    account_type: "pharmacy",
                },
            },
        });

        if (error) {
            return res.status(400).json({
                success: false,
                message: error.message,
            });
        }

        // Update the pharmacy account type in app metadata objects
        const { data: updatedUser, error: metadataError } =
            await supabaseAuth.auth.admin.updateUserById(data.user.id, {
                app_metadata: {
                    account_type: "pharmacy",
                },
            });

        // Handle metadata update errors
        if (metadataError) {
            console.error("Metadata update error:", metadataError);

            return res.status(500).json({
                success: false,
                message: "Failed to save account type.",
            });
        }

        return res.status(201).json({
            success: true,
            message: "Pharmacy signup successful. Check your email for verification.",
            user: data.user,
            session: data.session,
        });
    } catch (error) {
        console.error("Pharmacy signup error:", error);

        return res.status(500).json({
            success: false,
            message: "Internal server error.",
        });
    }
};


// Resend Signup OTP for both patients and pharmacies
export const resendSignupOtp = async (req, res) => {
    try {
        const { email } = req.body;

        console.log("Resending signup OTP started.");

        const { error } = await supabaseAuth.auth.resend({
            type: "signup",
            email
        });

        if (error) {
            console.error("Resending signup OTP failed:", error.message);

            return res.status(400).json({
                success: false,
                message: "تعذر إعادة إرسال رمز التحقق، حاول مرة أخرى."
            });
        }

        console.log("Signup OTP resent successfully.");

        return res.status(200).json({
            success: true,
            message: "تم إعادة إرسال رمز التحقق إلى بريدك الإلكتروني."
        });

    } catch (error) {
        console.error("Unexpected error in resendSignupOtp:", error);

        return res.status(500).json({
            success: false,
            message: "حدث خطأ في السيرفر، حاول مرة أخرى."
        });
    }
};


// Verify Signup OTP for both patients and pharmacies

export const verifySignupOtp = async (req, res) => {
    try {
        const { email, otp } = req.body;

        console.log("Signup OTP verification started.");

        // Validate request data
        const result = verifyOtpSchema.safeParse({ email, otp });

        if (!result.success) {
            console.warn("Invalid signup OTP verification data.");

            return res.status(400).json({
                success: false,
                message: "البريد الإلكتروني أو كود التحقق غير صحيح.",
                errors: result.error.issues,
            });
        }

        // Verify OTP through Supabase
        const { data, error } = await supabaseAuth.auth.verifyOtp({
            email,
            token: otp,
            type: "email",
        });

        if (error) {
            console.error("Signup OTP verification failed:", error.message);

            return res.status(400).json({
                success: false,
                message: "كود التحقق غير صحيح أو منتهي الصلاحية.",
            });
        }

        // Get account type from trusted app metadata
        const accountType = data.user.user_metadata?.account_type;
        console.log("Account type from metadata:", accountType);
        // Determine the target table based on account type
        let tableName;

        if (accountType === "patient") {
            tableName = "patient";
        } else if (accountType === "pharmacy") {
            tableName = "pharmacy";
        } else {
            console.error("Invalid account type after OTP verification.");

            return res.status(400).json({
                success: false,
                message: "Invalid account type.",
            });
        }
        console.log("Target table for account activation:", tableName);
        // Activate the account after successful OTP verification
        const { error: updateError } = await req.supabase
            .from(tableName)
            .update({ status: "active" })
            .eq("id", data.user.id);

        if (updateError) {
            console.error("Account activation failed:", updateError);

            return res.status(500).json({
                success: false,
                message: "Email verified, but account activation failed.",
            });
        }

        console.log(`${accountType} account activated successfully.`);

        console.log("Signup OTP verification completed successfully.");

        return res.status(200).json({
            success: true,
            message: "تم تأكيد البريد الإلكتروني بنجاح.",
            session: data.session,
        });
    } catch (error) {
        console.error("Unexpected error in verifySignupOtp:", error);

        return res.status(500).json({
            success: false,
            message: "حدث خطأ في السيرفر، حاول مرة أخرى.",
        });
    }
};


// Login with email and password for both patients and pharmacies

export const login = async (req, res) => {
    try {
        console.log("Login request received.");

        // Validate incoming data using Zod schema
        const result = signinSchema.safeParse(req.body);

        if (!result.success) {
            console.warn("Login failed: Invalid incoming data.");

            return res.status(400).json({
                success: false,
                message: "Invalid incoming data.",
                errors: result.error.issues,
            });
        }

        const { email, password } = result.data;

        // Authenticate user through Supabase
        const { data, error } = await supabaseAuth.auth.signInWithPassword({
            email,
            password,
        });

        // Handle authentication errors
        if (error) {
            console.error("Login failed:", error.message);

            if (error.code === "user_banned") {
                return res.status(403).json({
                    success: false,
                    code: "account_disabled",
                    message: "This account is disabled.",
                });
            }

            // Reject users whose email has not been verified
            if (error.code === "email_not_confirmed") {
                return res.status(403).json({
                    success: false,
                    message: "Please verify your email before logging in.",
                });
            }

            return res.status(401).json({
                success: false,
                message: "Invalid email or password.",
            });
        }

        console.log("Login successful.");

        // Return authenticated user and session
        return res.status(200).json({
            success: true,
            message: "Login successful.",
            user: data.user,
            session: data.session,
        });
    } catch (error) {
        console.error("Unexpected error in login:", error);

        return res.status(500).json({
            success: false,
            message: "Internal server error.",
        });
    }
};


// Forget Password

export const forgetPassword = async (req, res) => {
    try {
        const { email } = req.body;

        // Validate the received data using Zod
        const result = forgotPasswordSchema.safeParse({ email });

        if (!result.success) {
            return res.status(400).json({
                success: false,
                message: " البريد الإلكتروني غير صحيح",
                errors: result.error.issues,
            });
        }

        const { error } = await supabaseAuth.auth.resetPasswordForEmail(
            result.data.email,
        );

        if (error) {
            console.error("Supabase Error:", error);
            return res.status(400).json({
                success: false,
                message: "حدث خطأ أثناء إرسال كود التحقق.",
            });
        }
        return res.status(200).json({
            success: true,
            message: "تم إرسال كود التحقق إلى بريدك الإلكتروني.",
        });
    } catch (error) {
        console.error("Error in forgetPassword: ", error);
        return res.status(500).json({
            success: false,
            message: "حدث خطأ في السيرفر، حاول مرة أخرى.",
        });
    }
};


// Verify OTP for password recovery

export const verifyOtp = async (req, res) => {
    try {
        const { email, otp } = req.body;

        const result = verifyOtpSchema.safeParse({ email, otp });

        if (!result.success) {
            return res.status(400).json({
                success: false,
                message: "الربيد الإلكتروني أو كود التحقق غير صحيح",
                errors: result.error.issues,
            });
        }

        const { data, error } = await supabaseAuth.auth.verifyOtp({
            email,
            token: otp,
            type: "recovery",
        });

        if (error) {
            console.error("Supabase Error:", error);
            return res.status(400).json({
                success: false,
                message: "كود التحقق غير صحيح أو منتهي الصلاحية.",
            });
        }
        return res.status(200).json({
            success: true,
            message: "تم التحقق من كود التحقق بنجاح.",
            session: data.session,
        });
    } catch (error) {
        console.error("Error in verifyOtpSchema: ", error);
        return res.status(500).json({
            success: false,
            message: "حدث خطأ في السيرفر، حاول مرة أخرى.",
        });
    }
};

export const resetPassword = async (req, res) => {
    try {
        console.log("[Reset Password] Request received.");

        // Validate request data
        const result = resetPasswordSchema.safeParse(req.body);

        if (!result.success) {
            console.log("[Reset Password] Validation failed.");

            return res.status(400).json({
                success: false,
                message: "بيانات إعادة تعيين كلمة المرور غير صحيحة.",
                errors: result.error.issues,
            });
        }

        const { access_token, new_password } = result.data;

        // Verify user identity
        console.log("[Reset Password] Verifying user token.");

        const { data, error } = await supabaseAuth.auth.getUser(access_token);

        if (error || !data.user) {
            console.error(
                "[Reset Password] Token verification failed:",
                error?.message,
            );

            return res.status(401).json({
                success: false,
                message: "جلسة المستخدم غير صالحة.",
            });
        }

        const userId = data.user.id;

        console.log("[Reset Password] User verified successfully.");

        // Update user password
        console.log("[Reset Password] Updating password.");

        const { error: updateError } = await supabaseAuth.auth.admin.updateUserById(
            userId,
            {
                password: new_password,
            },
        );

        if (updateError) {
            console.error(
                "[Reset Password] Password update failed:",
                updateError.message,
            );

            return res.status(400).json({
                success: false,
                message: "تعذر تغيير كلمة المرور.",
            });
        }

        console.log("[Reset Password] Password updated successfully.");

        return res.status(200).json({
            success: true,
            message: "تم تغيير كلمة المرور بنجاح.",
        });
    } catch (error) {
        console.error("[Reset Password] Server error:", error.message);

        return res.status(500).json({
            success: false,
            message: "حدث خطأ في السيرفر، حاول مرة أخرى.",
        });
    }
};
