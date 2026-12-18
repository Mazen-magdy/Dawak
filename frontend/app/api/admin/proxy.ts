import { cookies } from "next/headers";
import { NextResponse } from "next/server";

type AdminMethod = "GET" | "PATCH" | "DELETE";

export async function proxyAdminRequest(
    request: Request,
    backendPath: string,
    method: AdminMethod,
) {
    const apiUrl = process.env.NEXT_PUBLIC_API_URL;
    if (!apiUrl) {
        return NextResponse.json(
            { success: false, message: "API URL is not configured." },
            { status: 500 },
        );
    }

    const token = (await cookies()).get("access-token")?.value;
    if (!token) {
        return NextResponse.json(
            { success: false, message: "Authentication is required." },
            { status: 401 },
        );
    }
    let body: string | undefined;
    if (method === "PATCH") {
        try {
            body = JSON.stringify(await request.json());
        } catch {
            return NextResponse.json(
                { success: false, message: "Unable to read request body." },
                { status: 400 },
            );
        }
    }

    try {
        const upstream = await fetch(`${apiUrl}${backendPath}`, {
            method,
            headers: {
                Authorization: `Bearer ${token}`,
                ...(body !== undefined
                    ? {
                        "Content-Type":
                            request.headers.get("content-type") ?? "application/json",
                    }
                    : {}),
            },
            ...(body !== undefined ? { body } : {}),
            cache: "no-store",
        });

        const payload: unknown = await upstream.json().catch(() => null);
        if (payload === null) {
            return NextResponse.json(
                { success: false, message: "Admin API returned an invalid response." },
                { status: 502 },
            );
        }
        return NextResponse.json(payload, { status: upstream.status });
    } catch {
        return NextResponse.json(
            { success: false, message: "Unable to reach the admin API." },
            { status: 502 },
        );
    }
}
