import express from "express";
import { signup, login } from "../Controllers/authController.js";

const authRouter = express.Router();

// Patient Signup
authRouter.post("/patient/signup", signup);
authRouter.post("/patient/login", login);

export default authRouter;