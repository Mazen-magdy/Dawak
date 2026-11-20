const getPatientProfile = async (req, res) => {
    try {
        // Get patient ID from query parameters (temporary)
        const { id } = req.query;

        // Check if patient ID was provided
        if (!id) {
            return res.status(400).json({
                success: false,
                message: "Patient ID is required."
            });
        }

        // Fetch patient profile from Supabase
        const { data, error } = await req.supabase
            .from("patient")
            .select("name, email, phone, img, address")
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