import { cookies } from 'next/headers'
import { NextResponse } from "next/server";

type ResponseInput = {
    request_id?: unknown
    price?: unknown
    quantity?: unknown
    amount?: unknown
    note?: unknown
    notes?: unknown
    status?: unknown
}

export async function POST(request: Request) {
    const token = (await cookies()).get('access-token')?.value
    if (!token) {
        return NextResponse.json(
            { success: false, message: 'Authentication required.' },
            { status: 401 },
        )
    }

    const apiUrl = process.env.NEXT_PUBLIC_API_URL
    if (!apiUrl) {
        return NextResponse.json(
            { success: false, message: 'API URL is not configured.' },
            { status: 500 },
        )
    }

    let body: unknown
    try {
        body = await request.json()
    } catch {
        return NextResponse.json(
            { success: false, message: 'Invalid request body.' },
            { status: 400 },
        )
    }

    if (typeof body !== 'object' || body === null || Array.isArray(body)) {
        return NextResponse.json(
            { success: false, message: 'Invalid request body.' },
            { status: 400 },
        )
    }

    const input = body as ResponseInput
    const requestId = Number(input.request_id)
    if (!Number.isSafeInteger(requestId) || requestId <= 0) {
        return NextResponse.json(
            { success: false, message: 'A valid request_id is required.' },
            { status: 400 },
        )
    }

    const responseBody = {
        request_id: requestId,
        price: input.price,
        amount: input.amount ?? input.quantity,
        notes: input.notes ?? input.note,
        ...(input.status === undefined ? {} : { status: input.status }),
    }

    const response = await fetch(`${apiUrl}/requests/response`, {
        method: 'POST',
        headers: {
            Authorization: `Bearer ${token}`,
            'Content-Type': 'application/json',
        },
        body: JSON.stringify(responseBody),
        cache: 'no-store',
    })

    const result: unknown = await response.json()
    return NextResponse.json(result, { status: response.status })
}