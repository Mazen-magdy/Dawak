import { cookies } from 'next/headers'
import { NextResponse } from 'next/server'

import { createAuthenticatedSupabaseClient } from '@/lib/supabase/server'

const requestImageBucket = 'request-image'
const maxImageSize = 10 * 1024 * 1024
const allowedImageTypes = new Map([
    ['image/jpeg', 'jpg'],
    ['image/png', 'png'],
    ['image/webp', 'webp'],
])

type PatientProfileResponse = {
    data?: {
        id?: unknown
    }
    message?: string
}

type CreateRequestResponse = {
    success?: boolean
    message?: string
}

export async function POST(request: Request) {
    const token = (await cookies()).get('access-token')?.value
    if (!token) {
        return NextResponse.json(
            { success: false, message: 'يجب تسجيل الدخول لإرسال الطلب.' },
            { status: 401 },
        )
    }

    const apiUrl = process.env.NEXT_PUBLIC_API_URL
    if (!apiUrl) {
        return NextResponse.json(
            { success: false, message: 'تعذر الاتصال بالخادم.' },
            { status: 500 },
        )
    }

    let formData: FormData
    try {
        formData = await request.formData()
    } catch {
        return NextResponse.json(
            { success: false, message: 'بيانات الطلب غير صحيحة.' },
            { status: 400 },
        )
    }

    const rawName = formData.get('name')
    const name = typeof rawName === 'string' ? rawName.trim() : ''
    const rawImage = formData.get('image')
    if (rawImage !== null && !(rawImage instanceof File)) {
        return NextResponse.json(
            { success: false, message: 'ملف الصورة غير صالح.' },
            { status: 400 },
        )
    }

    const image = rawImage instanceof File ? rawImage : null
    if (!name && !image) {
        return NextResponse.json(
            { success: false, message: 'اكتب اسم الدواء أو أرفق صورة الروشتة.' },
            { status: 400 },
        )
    }

    const imageExtension = image ? allowedImageTypes.get(image.type) : undefined
    if (image && !imageExtension) {
        return NextResponse.json(
            { success: false, message: 'ارفع صورة بصيغة JPG أو PNG أو WebP.' },
            { status: 400 },
        )
    }
    if (image && image.size === 0) {
        return NextResponse.json(
            { success: false, message: 'ملف الصورة فارغ.' },
            { status: 400 },
        )
    }
    if (image && image.size > maxImageSize) {
        return NextResponse.json(
            { success: false, message: 'يجب ألا يتجاوز حجم الصورة 10 ميجابايت.' },
            { status: 400 },
        )
    }

    let imageUrl: string | undefined
    let removeUploadedImage: (() => Promise<void>) | undefined

    if (image && imageExtension) {
        let profileResponse: Response
        try {
            profileResponse = await fetch(`${apiUrl}/patient/profile`, {
                headers: { Authorization: `Bearer ${token}` },
                cache: 'no-store',
            })
        } catch (error) {
            console.error('Failed to load patient profile for request image upload:', error)
            return NextResponse.json(
                { success: false, message: 'تعذر التحقق من حسابك.' },
                { status: 502 },
            )
        }

        const profile = await profileResponse.json() as PatientProfileResponse
        const patientId = profile.data?.id
        if (!profileResponse.ok || typeof patientId !== 'string' || !patientId) {
            return NextResponse.json(
                {
                    success: false,
                    message: profile.message || 'تعذر التحقق من حسابك.',
                },
                { status: profileResponse.ok ? 502 : profileResponse.status },
            )
        }

        const supabase = await createAuthenticatedSupabaseClient()
        if (!supabase) {
            return NextResponse.json(
                { success: false, message: 'يجب تسجيل الدخول لإرسال الطلب.' },
                { status: 401 },
            )
        }

        const imagePath = `${patientId}/${crypto.randomUUID()}.${imageExtension}`
        const { data, error } = await supabase.storage
            .from(requestImageBucket)
            .upload(imagePath, image, {
                contentType: image.type,
                cacheControl: '3600',
                upsert: false,
            })

        if (error) {
            return NextResponse.json(
                { success: false, message: error.message },
                { status: 500 },
            )
        }

        imageUrl = supabase.storage
            .from(requestImageBucket)
            .getPublicUrl(data.path).data.publicUrl
        removeUploadedImage = async () => {
            const { error: removeError } = await supabase.storage
                .from(requestImageBucket)
                .remove([data.path])
            if (removeError) {
                console.error('Failed to remove an unused request image:', removeError)
            }
        }
    }

    const requestBody = {
        ...(name ? { name } : {}),
        ...(imageUrl ? { image: imageUrl } : {}),
    }

    try {
        const response = await fetch(`${apiUrl}/requests/create`, {
            method: 'POST',
            headers: {
                Authorization: `Bearer ${token}`,
                'Content-Type': 'application/json',
            },
            body: JSON.stringify(requestBody),
            cache: 'no-store',
        })
        const result = await response.json() as CreateRequestResponse

        if (!response.ok || !result.success) {
            await removeUploadedImage?.()
            return NextResponse.json(result, {
                status: response.ok ? 502 : response.status,
            })
        }

        return NextResponse.json(result, { status: response.status })
    } catch (error) {
        await removeUploadedImage?.()
        console.error('Failed to create patient request:', error)
        return NextResponse.json(
            { success: false, message: 'تعذر إرسال الطلب. حاول مرة أخرى.' },
            { status: 502 },
        )
    }
}
