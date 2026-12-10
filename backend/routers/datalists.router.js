
import express from "express";

import {
    getPharmacies,
    getPatientRequests,
    getPharmacyRequests
} from "../Controllers/dataListsController.js";


import authMiddleware from "../middlewares/authMiddleware.js";
import authorizeAccountType from "../middlewares/authorizeAccountType.js";


const dataListsRouter = express.Router();

// All data-list routes require authentication
dataListsRouter.use(authMiddleware);

// Get pharmacies (Patient only)
dataListsRouter.get(
    "/pharmacies",
    authorizeAccountType("patient"),
    getPharmacies
);

// Get patient's requests with responses and pharmacy details
dataListsRouter.get(
    "/requests",
    authorizeAccountType("patient"),
    getPatientRequests
);

// Get pending requests available to a pharmacy
dataListsRouter.get(
    "/pharmacy-requests",
    authorizeAccountType("pharmacy"),
    getPharmacyRequests
);

export default dataListsRouter;
