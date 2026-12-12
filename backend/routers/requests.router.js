import express from "express";

// Import authentication middleware to verify the user's access token
import authMiddleware from "../middlewares/authMiddleware.js";

// Import authorization middleware to check the user's account type
import authorizeAccountType from "../middlewares/authorizeAccountType.js";

// Create a new medicine request
import { createResponse, createRequest } from "../Controllers/requestController.js";

const requestRouter = express.Router();

// Apply authentication middleware to all patient routes
requestRouter.use(authMiddleware);
// Apply patient authorization to all patient routes
requestRouter.use(authorizeAccountType("patient", "pharmacy"));


// Create a new medicine request
requestRouter.post("/create", createRequest);
requestRouter.post("/response", createResponse);

export default requestRouter;