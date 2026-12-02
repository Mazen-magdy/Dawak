import express from "express";
//import { updatePatientProfile, updatePatientEmail, updatePatientPassword } from "../Controllers/updatePatientProfile.js";
import getPharmacyProfile from "../Controllers/getPharmacyProfile.js";

// Import authentication middleware to verify the user's access token
import authMiddleware from "../middlewares/authMiddleware.js";

// Import authorization middleware to check the user's account type
import authorizeAccountType from "../middlewares/authorizeAccountType.js";

const pharmacyRouter = express.Router();

// Apply authentication middleware to all patient routes
pharmacyRouter.use(authMiddleware);
// Apply patient authorization to all patient routes
pharmacyRouter.use(authorizeAccountType("pharmacy"));

// Update patient profile
// pharmacyRouter.patch("pharmacy /profile", updatePatientProfile);
// pharmacyRouter.patch("pharmacy/profile/email", updatePatientEmail);
// pharmacyRouter.patch("pharmacy/profile/password", updatePatientPassword);

// Get patient profile
pharmacyRouter.get("pharmacy/profile", getPharmacyProfile);

export default getPharmacyProfile;