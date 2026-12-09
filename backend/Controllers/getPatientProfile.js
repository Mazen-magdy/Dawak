const getPatientProfile = async (req, res) => {
    try {
        /*// Get patient ID from query parameters (temporary)
        const { id } = req.query;*/

        // Get the authenticated user's ID from the verified access token
        const id = req.user.id;

        // Check if patient ID was provided
        if (!id) {
            return res.status(400).json({
                success: false,
                message: "Invalid authenticated user."
            });
        }

        // Fetch patient profile from Supabase
        const { data, error } = await req.supabase
            .from("patient")
            .select("id, name, email, phone, img, address, latitude, longitude, last_modified")
            .eq("id", id)
            .maybeSingle();

        // Handle Supabase errors
        if (error) {
            return res.status(500).json({
                success: false,
                message: error.message
            });
        }

        // Check if patient exists
        if (!data) {
            return res.status(404).json({
                success: false,
                message: "Patient not found."
            });
        }

        // Return patient profile
        return res.status(200).json({
            success: true,
            message: "Patient profile retrieved successfully.",
            data
        });

    } catch (error) {
        console.error("Get patient profile error:", error);

        return res.status(500).json({
            success: false,
            message: "Internal server error."
        });
    }
};

export default getPatientProfile;