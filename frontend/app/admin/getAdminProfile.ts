import { cache } from "react";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";

export type AdminProfile = {
    id: string;
    name: string;
    email: string;
    phone: string | null;
    img: string | null;
    address: string | null;
    latitude: number | null;
    longitude: number | null;
};

export const getAdminProfile = cache(async (): Promise<AdminProfile> => {
    const apiUrl = process.env.NEXT_PUBLIC_API_URL;
    if (!apiUrl) throw new Error("NEXT_PUBLIC_API_URL is not configured");

    const token = (await cookies()).get("access-token")?.value;
    if (!token) redirect("/login");

    const response = await fetch(`${apiUrl}/admin/profile`, {
        headers: { Authorization: `Bearer ${token}` },
        cache: "no-store",
    });

    if (response.status === 401) redirect("/login");
    if (response.status === 403) redirect("/");
    if (!response.ok) {
        throw new Error(`Failed to load admin profile (HTTP ${response.status})`);
    }

    const payload: { data: AdminProfile } = await response.json();
    return payload.data;
});
