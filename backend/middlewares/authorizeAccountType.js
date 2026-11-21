
// Middleware factory to authorize users based on their account type
const authorizeAccountType = (allowedAccountType) => {

    // Return an Express middleware function
    return (req, res, next) => {

        // Check if the user has been authenticated
        if (!req.user) {
            return res.status(401).json({
                success: false,
                message: "Authentication is required."
            });
        }

        // Get the authenticated user's account type from Supabase metadata
        const accountType = req.user.user_metadata.account_type;

        // Check if the user's account type matches the allowed account type
        if (accountType !== allowedAccountType) {
            return res.status(403).json({
                success: false,
                message: "You are not authorized to access this resource."
            });
        }

        // Allow the authorized user to continue to the next middleware or controller
        next();
    };

};

// Export the middleware to use it in routers
export default authorizeAccountType;
