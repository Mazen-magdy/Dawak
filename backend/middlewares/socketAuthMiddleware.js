

import { createClient } from "@supabase/supabase-js";
import "dotenv/config";

// Create a Supabase client for socket authentication
const supabase = createClient(
    process.env.SUPABASE_URL,
    process.env.SUPABASE_SERVICE_ROLE_KEY,
    {
        auth: {
            autoRefreshToken: false,
            persistSession: false
        }
    }
);

// Socket authentication middleware
const socketAuthMiddleware = async (socket, next) => {
    try {
        // Get the access token sent by the user
        const token = socket.handshake.auth?.token;

        // Reject the connection if no token was provided
        if (!token) {
            return next(new Error("Access token is required."));
        }

        // Verify the access token with Supabase
        const { data, error } = await supabase.auth.getUser(token);

        // Reject the connection if the token is invalid
        if (error || !data.user) {
            return next(new Error("Invalid access token."));
        }

        // Get the user's account type
        const accountType = data.user.user_metadata?.account_type;

        // Allow only patients and pharmacies
        if (accountType !== "patient" && accountType !== "pharmacy") {
            return next(new Error("Invalid account type. " + accountType + " type found"));
        }

        if (accountType === "pharmacy") {
            const { data: pharmacy, error } = await supabase
                .from("pharmacy")
                .select("status, admin_disabled")
                .eq("id", data.user.id)
                .maybeSingle();

            if (
                error ||
                !pharmacy ||
                pharmacy.admin_disabled ||
                pharmacy.status === "inactive"
            ) {
                return next(new Error("Pharmacy account is inactive."));
            }
        }

        // Store the authenticated user data in the socket
        socket.user = data.user;

        // Allow the connection
        next();

    } catch (error) {
        return next(new Error("Authentication failed."));
    }
};

export default socketAuthMiddleware;
