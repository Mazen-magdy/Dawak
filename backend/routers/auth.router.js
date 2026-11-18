import express from "express";
import { signup, login } from "../Controllers/authController.js";

const authRouter = express.Router();

// Patient Signup
authRouter.post("/auth/patient/signup", signup);
authRouter.post("/auth/patient/login", login);

export default authRouter;