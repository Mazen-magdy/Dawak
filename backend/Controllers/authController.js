//Signup with email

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


        const { data, error } = await req.supabase.auth.signUp({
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


//export default signup

// Login with email and password
export const login = async (req, res) => {
    try {
        const { email, password } = req.body;

        if (!email || !password) {
            return res.status(400).json({
                success: false,
                message: "Email and password are required.",
            });
        }

        const { data, error } = await req.supabase.auth.signInWithPassword({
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