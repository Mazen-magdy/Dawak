import express from "express";
import {
    updatePatientProfile, 
    updatePatientEmail,
    verifyPatientEmail,
    updatePatientPassword 
} from "../Controllers/updatePatientProfile.js";
import getPatientProfile from "../Controllers/getPatientProfile.js";

// Import authentication middleware to verify the user's access token
import authMiddleware from "../middlewares/authMiddleware.js";

// Import authorization middleware to check the user's account type
import authorizeAccountType from "../middlewares/authorizeAccountType.js";

const patientRouter = express.Router();

// Apply authentication middleware to all patient routes
patientRouter.use(authMiddleware);
// Apply patient authorization to all patient routes
patientRouter.use(authorizeAccountType("patient"));

// Update patient profile
patientRouter.patch("/profile", updatePatientProfile);
patientRouter.patch("/profile/email", updatePatientEmail);
patientRouter.patch("/profile/verify-email", verifyPatientEmail);
patientRouter.patch("/profile/password", updatePatientPassword);

// Get patient profile
patientRouter.get("/profile", getPatientProfile);


export default patientRouter;