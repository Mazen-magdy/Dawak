import { createClient } from "@supabase/supabase-js";
import "dotenv/config";

const required = [
    "SUPABASE_URL",
    "SUPABASE_SERVICE_ROLE_KEY",
    "ADMIN_EMAIL",
    "ADMIN_PASSWORD",
    "ADMIN_NAME",
    "ADMIN_PHONE"
];
const missing = required.filter((key) => !process.env[key]);

if (missing.length > 0) {
    console.error(`Missing required environment variables: ${missing.join(", ")}`);
    process.exitCode = 1;
} else {
    const supabase = createClient(
        process.env.SUPABASE_URL,
        process.env.SUPABASE_SERVICE_ROLE_KEY,
        { auth: { autoRefreshToken: false, persistSession: false } }
    );

    try {
        const { data, error } = await supabase.auth.admin.createUser({
            email: process.env.ADMIN_EMAIL,
            password: process.env.ADMIN_PASSWORD,
            email_confirm: true,
            user_metadata: { full_name: process.env.ADMIN_NAME },
            app_metadata: { account_type: "admin" }
        });
        if (error) throw error;

        const { error: profileError } = await supabase.from("admin").insert({
            id: data.user.id,
            name: process.env.ADMIN_NAME,
            email: process.env.ADMIN_EMAIL,
            phone: process.env.ADMIN_PHONE
        });
        if (profileError) {
            const { error: rollbackError } =
                await supabase.auth.admin.deleteUser(data.user.id);
            if (rollbackError) {
                console.error("Admin profile insert failed and auth rollback failed:", rollbackError);
            }
            throw profileError;
        }

        console.log(`Admin account created: ${data.user.id}`);
    } catch (error) {
        console.error("Admin provisioning failed:", error.message);
        process.exitCode = 1;
    }
}
