import { cookies } from "next/headers";
import { NextResponse } from "next/server";

export async function POST(request: Request) {
    const token = (await cookies()).get("access-token")?.value;
    if (!token) {
        return NextResponse.json(
            { success: false, message: "Authentication required." },
            { status: 401 },
        );
    }
    const refresh_token = (await cookies()).get("refresh-token")?.value;
    if (!refresh_token) {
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

    const body: unknown = await request.json();
    const response = await fetch(`${apiUrl}/pharmacy/profile/verify-email`, {
        method: "PATCH",
        headers: {
            Authorization: `Bearer ${token}`,
            "x-refresh-token": refresh_token,
            "Content-Type": "application/json",
        },
        body: JSON.stringify(body),
        cache: "no-store",
    });

    const result: unknown = await response.json();
    return NextResponse.json(result, { status: response.status });
}