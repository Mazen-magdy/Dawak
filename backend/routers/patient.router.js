import express from "express";
import updatePatientProfile from "../Controllers/updatePatientProfile.js";
import getPatientProfile from "../Controllers/getPatientProfile.js";

const patientRouter = express.Router();

// Update patient profile
patientRouter.patch("/profile", updatePatientProfile);

// Get patient profile
patientRouter.get("/profile", getPatientProfile);

export default patientRouter;