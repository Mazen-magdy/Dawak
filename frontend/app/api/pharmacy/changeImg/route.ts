import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import { createAuthenticatedSupabaseClient } from "@/lib/supabase/server";

type PharmacyProfileResponse = {
    data?: {
        id?: unknown;
    };
    message?: string;
};

export async function POST(request: Request) {
    const token = (await cookies()).get("access-token")?.value;
    if (!token) {
        return NextResponse.json(
            { success: false, message: "Authentication required." },
            { status: 401 },
        );
    }

    const apiUrl = process.env.NEXT_PUBLIC_API_URL;
    if (!apiUrl) {
        return NextResponse.json(
            { success: false, message: "API URL is not configured." },
            { status: 500 },
        );
    }

    const contentType = request.headers.get("content-type") ?? "";
    if (!contentType.startsWith("image/")) {
        return NextResponse.json(
            { success: false, message: "Choose an image file." },
            { status: 400 },
        );
    }

    const image = await request.blob();
    if (!image.size) {
        return NextResponse.json(
            { success: false, message: "The image file is empty." },
            { status: 400 },
        );
    }

    const supabase = await createAuthenticatedSupabaseClient();
    if (!supabase) {
        return NextResponse.json(
            { success: false, message: "Authentication required." },
            { status: 401 },
        );
    }

    const profileResponse = await fetch(`${apiUrl}/pharmacy/profile`, {
        headers: { Authorization: `Bearer ${token}` },
        cache: "no-store",
    });
    const profile: PharmacyProfileResponse = await profileResponse.json();
    const pharmacyId = profile.data?.id;

    if (!profileResponse.ok || typeof pharmacyId !== "string") {
        return NextResponse.json(
            {
                success: false,
                message: profile.message || "Unable to load the pharmacy profile.",
            },
            { status: profileResponse.ok ? 502 : profileResponse.status },
        );
    }

    const { data, error } = await supabase.storage
        .from("pharmacy_image")
        .upload(`${pharmacyId}/profile-image`, image, {
            upsert: true,
            contentType: image.type,
            cacheControl: "0",
        });
    console.log("error ", error);
    if (error) {
        return NextResponse.json(
            { success: false, message: error.message },
            { status: 500 },
        );
    }

    const imageUrl = supabase.storage
        .from("pharmacy_images")
        .getPublicUrl(data.path).data.publicUrl;

    const updateResponse = await fetch(`${apiUrl}/pharmacy/profile`, {
        method: "PATCH",
        headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "application/json",
        },
        body: JSON.stringify({ image: imageUrl }),
        cache: "no-store",
    });
    const updateResult: unknown = await updateResponse.json();

    if (!updateResponse.ok) {
        return NextResponse.json(updateResult, { status: updateResponse.status });
    }

    return NextResponse.json({
        success: true,
        message: "Pharmacy image updated.",
        image: imageUrl,
    });
}
