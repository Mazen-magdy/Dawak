
import express from "express";

import getPharmacyProfile from "../Controllers/getPharmacyProfile.js";

import {
    updatePharmacyProfile,
    updatePharmacyEmail,
    updatePharmacyPassword
} from "../Controllers/updatePharmacyProfile.js";

import authMiddleware from "../middlewares/authMiddleware.js";
import authorizeAccountType from "../middlewares/authorizeAccountType.js";

const pharmacyRouter = express.Router();

// Authentication
pharmacyRouter.use(authMiddleware);

// Authorization
pharmacyRouter.use(authorizeAccountType("pharmacy"));

// Get pharmacy profile
pharmacyRouter.get("/profile", getPharmacyProfile);

// Update pharmacy profile
pharmacyRouter.patch("/profile", updatePharmacyProfile);

// Update pharmacy email
pharmacyRouter.patch("/profile/email", updatePharmacyEmail);

//Update pharmact password
pharmacyRouter.patch("/profile/password", updatePharmacyPassword);

// Get patient profile
pharmacyRouter.get("pharmacy/profile", getPharmacyProfile);

export default pharmacyRouter;