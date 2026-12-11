import express from "express";
import { signup, pharmacySignup, login, forgetPassword, verifyOtp, resetPassword } from "../Controllers/authController.js";

const authRouter = express.Router();

// Patient Signup
authRouter.post("/patient/signup", signup);
authRouter.post("/patient/login", login);


authRouter.post("/pharmacy/signup", pharmacySignup);
authRouter.post("/forget-password", forgetPassword);
authRouter.post("/verify-otp", verifyOtp);
authRouter.post("/reset-password", resetPassword);

export default authRouter;