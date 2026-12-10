import { cookies } from 'next/headers'
import { NextResponse } from 'next/server'

export async function GET(request: Request) {
    const apiUrl = process.env.NEXT_PUBLIC_API_URL
    if (!apiUrl) {
        return NextResponse.json(
            { status: false, message: 'تعذر الاتصال بالخادم.' },
            { status: 500 },
        )
    }

    const accessToken = (await cookies()).get('access-token')?.value
    if (!accessToken) {
        return NextResponse.json(
            { status: false, message: 'يجب تسجيل الدخول لعرض الطلبات.' },
            { status: 401 },
        )
    }

    const { search } = new URL(request.url)
    const response = await fetch(
        `${apiUrl}/data-lists/pharmacy-requests${search}`,
        {
            headers: {
                Authorization: `Bearer ${accessToken}`,
            },
            cache: 'no-store',
        },
    )
    const result = await response.json()

    if (!response.ok) {
        return NextResponse.json(
            {
                status: false,
                message: result.message || 'تعذر تحميل الطلبات.',
            },
            { status: response.status },
        )
    }

    return NextResponse.json({ status: true, result })
}
