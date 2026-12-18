
const authMiddleware = async (req, res, next) => {
    try {
        // Get the Authorization header from the incoming request
        const authHeader = req.headers.authorization;

        // Check if the Authorization header exists and uses Bearer authentication
        if (!authHeader || !authHeader.startsWith("Bearer ")) {
            return res.status(401).json({
                success: false,
                message: "Authentication token is required."
            });
        }

        // Extract the access token from the Authorization header
        const token = authHeader.split(" ")[1];

        // Check if the access token is present
        if (!token) {
            return res.status(401).json({
                success: false,
                message: "Authentication token is required."
            });
        }
        
        // Store the access token in the request object for later use
        req.accessToken = token;
        req.refreshToken = req.headers["x-refresh-token"];

        // Verify the access token with Supabase Auth
        const { data, error } = await req.supabase.auth.getUser(token);

        // Check if the token is invalid, expired, or does not belong to a valid user
        if (error || !data.user) {
            return res.status(401).json({
                success: false,
                message: "Invalid or expired token."
            });
        }

        // Store the authenticated user's data in the request object
        // This allows the next middleware and controllers to access user information
        req.user = data.user;

        // Pass the request to the next middleware or controller
        next();

    } catch (error) {
        // Log unexpected authentication errors for debugging
        console.error("Authentication error:", error);

        return res.status(500).json({
            success: false,
            message: "Internal server error."
        });
    }
};

// Export the middleware to use it in routers
export default authMiddleware;
