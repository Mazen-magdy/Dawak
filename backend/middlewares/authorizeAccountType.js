
// Middleware factory to authorize users based on their account type
const authorizeAccountType = (...allowedAccountTypes) => {

    // Return an Express middleware function
    return async (req, res, next) => {

        // Check if the user has been authenticated
        if (!req.user) {
            return res.status(401).json({
                success: false,
                message: "Authentication is required."
            });
        }

        // Account type is stored in app_metadata, which users cannot edit.
        const accountType = req.user.user_metadata?.account_type;

        // Check if the user's account type is allowed
        if (!allowedAccountTypes.includes(accountType)) {
            return res.status(403).json({
                success: false,
                message: "You are not authorized to access this resource."
            });
        }

        if (accountType === "admin") {
            const { data: admin, error } = await req.supabase
                .from("admin")
                .select("id")
                .eq("id", req.user.id)
                .maybeSingle();

            if (error) {
                console.error("Admin account check failed:", error);
                return res.status(500).json({
                    success: false,
                    message: "Unable to verify admin account."
                });
            }

            if (!admin) {
                return res.status(403).json({
                    success: false,
                    message: "Admin account is not provisioned."
                });
            }
        }

        if (accountType === "pharmacy") {
            const { data: pharmacy, error } = await req.supabase
                .from("pharmacy")
                .select("status, admin_disabled")
                .eq("id", req.user.id)
                .maybeSingle();

            if (error) {
                console.error("Pharmacy account check failed:", error);
                return res.status(500).json({
                    success: false,
                    message: "Unable to verify pharmacy account."
                });
            }

            if (!pharmacy || pharmacy.admin_disabled || pharmacy.status === "inactive") {
                return res.status(403).json({
                    success: false,
                    message: "This pharmacy account is inactive."
                });
            }
        }

        // Allow the authorized user to continue
        next();
    };

};

// Export the middleware
export default authorizeAccountType;
