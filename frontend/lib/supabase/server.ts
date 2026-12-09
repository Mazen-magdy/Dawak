import "server-only";

import { createClient } from "@supabase/supabase-js";
import { cookies } from "next/headers";

export async function createAuthenticatedSupabaseClient() {
    const accessToken = (await cookies()).get("access-token")?.value;
    if (!accessToken) return null;

    const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
    const supabaseKey = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
    if (!supabaseUrl || !supabaseKey) {
        throw new Error("Supabase URL or publishable key is not configured.");
    }

    return createClient(supabaseUrl, supabaseKey, {
        auth: {
            autoRefreshToken: false,
            persistSession: false,
            detectSessionInUrl: false,
        },
        global: {
            headers: {
                Authorization: `Bearer ${accessToken}`,
            },
        },
    });
}
