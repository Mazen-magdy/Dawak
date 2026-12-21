import { NextResponse } from "next/server"

type AuthEndpoint =
    | "forget-password"
    | "resend-signup-otp"
    | "verify-otp"
    | "verify-signup-otp"
    | "reset-password"

export async function forwardAuthRequest(
    request: Request,
    endpoint: AuthEndpoint,
) {
    
    
    const apiUrl = process.env.NEXT_PUBLIC_API_URL
    if (!apiUrl) {
        return NextResponse.json(
            {
                success: false,
                message: "Auth API URL is not configured.",
            },
            { status: 500 },
        )
    }

    const response = await fetch(
        `${apiUrl.replace(/\/+$/, "")}/auth/${endpoint}`,
        {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: await request.text(),
            cache: "no-store",
        },
    )
    const payload = await response.json()
    console.log(payload);
    
    return NextResponse.json(payload, { status: response.status })
}
