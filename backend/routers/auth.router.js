import express from "express";

import { 
    patientSignup, 
    pharmacySignup, 
    resendSignupOtp,
    verifySignupOtp,
    login,
    forgetPassword,
    verifyOtp,
    resetPassword
} from "../Controllers/authController.js";

const authRouter = express.Router();

// Patient & Pharmacy Signup
authRouter.post("/patient/signup", patientSignup);
authRouter.post("/pharmacy/signup", pharmacySignup);

// Resend Signup OTP
authRouter.post("/resend-signup-otp", resendSignupOtp);

// Verify Signup OTP for both patients and pharmacies
authRouter.post("/verify-signup-otp", verifySignupOtp);

// Login for both patients and pharmacies
authRouter.post("/login", login);

// Forget Password, Verify OTP, and Reset Password for both patients and pharmacies
authRouter.post("/forget-password", forgetPassword);
authRouter.post("/verify-otp", verifyOtp);
authRouter.post("/reset-password", resetPassword);

export default authRouter;