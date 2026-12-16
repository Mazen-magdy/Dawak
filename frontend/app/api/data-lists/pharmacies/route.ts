import { cookies } from "next/headers"
import { NextResponse } from "next/server"

export async function GET(request: Request) {
    const apiUrl = process.env.NEXT_PUBLIC_API_URL
    if (!apiUrl) {
        return NextResponse.json(
            { success: false, message: "API URL is not configured." },
            { status: 500 },
        )
    }

    // const accessToken = (await cookies()).get("access-token")?.value
    // if (!accessToken) {
    //     return NextResponse.json(
    //         { success: false, message: "Authentication required." },
    //         { status: 401 },
    //     )
    // }

    const incomingParams = new URL(request.url).searchParams
    const params = new URLSearchParams({
        page: incomingParams.get("page") || "1",
        limit: incomingParams.get("limit") || "20",
        sort: incomingParams.get("sort") || "latest",
    })
    const search = incomingParams.get("search")?.trim()
    if (search) {
        params.set("search", search)
    }
    const latitude = incomingParams.get("latitude")
    const longitude = incomingParams.get("longitude")
    if (latitude !== null && longitude !== null) {
        params.set("latitude", latitude)
        params.set("longitude", longitude)
    }

    const response = await fetch(
        `${apiUrl}/data-lists/pharmacies?${params.toString()}`,
        {
            // headers: {
            //     Authorization: `Bearer ${accessToken}`,
            // },
            cache: "no-store",
        },
    )
    const result: unknown = await response.json()

    return NextResponse.json(result, { status: response.status })
}
