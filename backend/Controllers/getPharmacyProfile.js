const getPharmacyProfile = async (req, res) => {
    try {
        /*// Get pharmacy ID from query parameters (temporary)
        const { id } = req.query;*/

        console.log("Request body:", req.body);
        console.log("Request params:", req.params);
        console.log("Request user:", req.user);

        // Get the authenticated user's ID from the verified access token
        const id = req.user.id;

        // Check if pharmacy ID was provided
        if (!id) {
            return res.status(400).json({
                success: false,
                message: "Invalid authenticated user."
            });
        }

        // Fetch pharmacy profile from Supabase
        const { data, error } = await req.supabase
            .from("pharmacy")
            .select("*")
            .eq("id", id)
            .maybeSingle();

        // Handle Supabase errors
        if (error) {
            return res.status(500).json({
                success: false,
                message: error.message
            });
        }

        // Check if pharmacy exists
        if (!data) {
            return res.status(404).json({
                success: false,
                message: "Pharmacy not found."
            });
        }

        // Return pharmacy profile
        return res.status(200).json({
            success: true,
            message: "Pharmacy profile retrieved successfully.",
            data
        });

    } catch (error) {
        console.error("Get pharmacy profile error:", error);

        return res.status(500).json({
            success: false,
            message: "Internal server error."
        });
    }
};

export default getPharmacyProfile;