import express from "express";
import { signup, pharmacySignup, login } from "../Controllers/authController.js";

const authRouter = express.Router();

// Patient Signup
authRouter.post("/patient/signup", signup);
authRouter.post("/patient/login", login);


authRouter.post("/pharmacy/signup", pharmacySignup);

export default authRouter;