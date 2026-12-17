import express from "express";
import authMiddleware from "../middlewares/authMiddleware.js";
import authorizeAccountType from "../middlewares/authorizeAccountType.js";
import {
    deleteAdminPharmacy,
    deleteAdminRequest,
    deleteAdminResponse,
    getAdminPharmacies,
    getAdminProfile,
    getAdminRequestById,
    getAdminRequests,
    getAdminResponses,
    updateAdminEmail,
    updateAdminPassword,
    updateAdminPharmacyStatus,
    updateAdminProfile
} from "../Controllers/adminController.js";

const adminRouter = express.Router();

adminRouter.use(authMiddleware, authorizeAccountType("admin"));

adminRouter.get("/profile", getAdminProfile);
adminRouter.patch("/profile", updateAdminProfile);
adminRouter.patch("/profile/email", updateAdminEmail);
adminRouter.patch("/profile/password", updateAdminPassword);

adminRouter.get("/requests", getAdminRequests);
adminRouter.get("/requests/:id", getAdminRequestById);
adminRouter.delete("/requests/:id", deleteAdminRequest);
adminRouter.get("/responses", getAdminResponses);
adminRouter.delete("/responses/:id", deleteAdminResponse);
adminRouter.get("/pharmacies", getAdminPharmacies);
adminRouter.patch("/pharmacies/:id/status", updateAdminPharmacyStatus);
adminRouter.delete("/pharmacies/:id", deleteAdminPharmacy);

export default adminRouter;
