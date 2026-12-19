import { NextResponse } from "next/server";

export async function POST(
    req: Request,
    { params }: { params: Promise<{ id: string }> },
) {
    const { id } = await params;
    const authorization = req.headers.get("authorization");
    const token = authorization?.replace(/^Bearer\s+/i, "");
    const apiUrl = process.env.NEXT_PUBLIC_API_URL;

    if (!apiUrl) {
        return NextResponse.json(
            { success: false, message: "API URL is not configured." },
            { status: 500 },
        );
    }

    const response = await fetch(
        `${apiUrl}/data-lists/request/${encodeURIComponent(id)}`,
        {
            headers: token ? { Authorization: `Bearer ${token}` } : {},
            cache: "no-store",
        },
    );
    const payload: unknown = await response.json();

    return NextResponse.json(payload, { status: response.status });
}
