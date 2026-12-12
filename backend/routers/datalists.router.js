
import express from "express";

import {
    getPharmacies,
    getPatientRequests,
    getPharmacyRequests,
    getRequestById,
    allrequests
} from "../Controllers/dataListsController.js";


import authMiddleware from "../middlewares/authMiddleware.js";
import authorizeAccountType from "../middlewares/authorizeAccountType.js";


const dataListsRouter = express.Router();

// All data-list routes require authentication
dataListsRouter.use(authMiddleware);

// Get pharmacies (Patient only)
dataListsRouter.get(
    "/pharmacies",
    authorizeAccountType("patient", "pharmacy"),
    getPharmacies
);

// Get patient's requests with responses and pharmacy details /* over head */
dataListsRouter.get(
    "/requests",
    authorizeAccountType("patient"),
    getPatientRequests
);

// Get patient request only no un needed details
dataListsRouter.get(
    "/allrequests",
    authorizeAccountType("patient"),
    allrequests
)

// Get request by id
dataListsRouter.get(
    "/request/:id",
    authorizeAccountType("patient"),
    getRequestById
)

// Get pending requests available to a pharmacy
dataListsRouter.get(
    "/pharmacy-requests",
    authorizeAccountType("pharmacy"),
    getPharmacyRequests
);

export default dataListsRouter;
