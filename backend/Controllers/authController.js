//Signup with email

import { signinSchema } from '../schemas/auth.schema.js';


import { createClient } from "@supabase/supabase-js";


export const supabaseAuth = createClient(
    process.env.SUPABASE_URL,
    process.env.SUPABASE_SERVICE_ROLE_KEY
);


export const signup = async (req, res) => {

    try {
        console.log("Signup request body:", req.body);
        const { fullName, email, phone, password } = req.body;

        if (!email || !password || !fullName || !phone) {
            return res.status(400).json({
                success: false,
                message: "Email, password, full name, and phone are required.",
            });
        }


        const { data, error } = await supabaseAuth.auth.signUp({
            email,
            password,
            options: {
                data: {
                    full_name: fullName,
                    phone: phone,
                    account_type: "patient"
                },
            },
        });


        if (error) {
            return res.status(400).json({
                success: false,
                message: error.message,
            });
        }

        const { data: updatedUser, error: metadataError } =
            await supabaseAuth.auth.admin.updateUserById(
                data.user.id,
                {
                    user_metadata: {
                        account_type: "patient"
                    }
                }
            );

        if (metadataError) {
            console.error("Metadata update error:", metadataError);

            return res.status(500).json({
                success: false,
                message: "Failed to save account type."
            });
        }

        return res.status(201).json({
            success: true,
            message: "Signup successful. Check your email for verification.",
            user: data.user,
            session: data.session,
        });
    } catch (error) {
        console.error("Signup error:", error);

        return res.status(500).json({
            success: false,
            message: "Internal server error.",
        });
    }



}




export const pharmacySignup = async (req, res) => {
    try {
        const {
            pharmacyName,
            address,
            latitude,
            longitude,
            email,
            phone,
            password,
            legal_docs
        } = req.body;

        // Validate required fields
        if (
            !email ||
            !password ||
            !pharmacyName ||
            !phone ||
            !address ||
            latitude == null ||
            longitude == null || !legal_docs
        ) {
            return res.status(400).json({
                success: false,
                message: "Pharmacy name, address, latitude, longitude, email, password, legal_docs, and phone are required."
            });
        }

        // Validate coordinates
        const lat = Number(latitude);
        const lng = Number(longitude);

        if (
            !Number.isFinite(lat) ||
            !Number.isFinite(lng) ||
            lat < -90 || lat > 90 ||
            lng < -180 || lng > 180
        ) {
            return res.status(400).json({
                success: false,
                message: "Invalid latitude or longitude."
            });
        }

        // Create Supabase Auth user
        const { data, error } = await supabaseAuth.auth.signUp({
            email,
            password,
            options: {
                data: {
                    pharmacy_name: pharmacyName,
                    address: address,
                    latitude: lat,
                    longitude: lng,
                    phone: phone,
                    legal_docs : legal_docs,
                    account_type: "pharmacy"
                }
            }
        });

        if (error) {
            return res.status(400).json({
                success: false,
                message: error.message
            });
        }

            // Update the pharmacy account type in both metadata objects
const { data: updatedUser, error: metadataError } =
    await supabaseAuth.auth.admin.updateUserById(
        data.user.id,
        {
            user_metadata: {
                account_type: "pharmacy"
            },
            app_metadata: {
                account_type: "pharmacy"
            }
        }
    );

        // Handle metadata update errors
        if (metadataError) {
            console.error("Metadata update error:", metadataError);

            return res.status(500).json({
                success: false,
                message: "Failed to save account type."
            });
        }

        return res.status(201).json({
            success: true,
            message: "Pharmacy signup successful. Check your email for verification.",
            user: data.user,
            session: data.session
        });

    } catch (error) {
        console.error("Pharmacy signup error:", error);

        return res.status(500).json({
            success: false,
            message: "Internal server error."
        });
    }
};





// Login with email and password
export const login = async (req, res) => {
    const result = signinSchema.safeParse(req.body);
    console.log(result.data);
    if (result.success == 0) // validate if they are already sent or not
    {
        return res.status(400).json({
            message: "invaild incoming data",
            success: false,
        })
    }
    try {
        const { email, password } = result.data;

        if (!email || !password) {  // validate if they are empty or not 
            return res.status(400).json({
                success: false,
                message: "Email and password are required.",
            });
        }

        const { data, error } = await supabaseAuth.auth.signInWithPassword({
            email,
            password,
        });

        if (error) {
            return res.status(401).json({
                success: false,
                message: error.message,
            });
        }

        return res.status(200).json({
            success: true,
            message: "Login successful.",
            user: data.user,
            session: data.session,
        });

    } catch (error) {
        console.error("Login error:", error);

        return res.status(500).json({
            success: false,
            message: "Internal server error.",
        });
    }
};

//export { login };