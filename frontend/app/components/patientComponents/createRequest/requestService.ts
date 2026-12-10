import type { DawakRequest } from '@/app/patient/context'

type CreateRequestInput = {
    name: string
    image: File | null
}

type CreateRequestResponse = {
    success?: boolean
    message?: string
    request?: Omit<DawakRequest, 'responses'> & {
        responses?: DawakRequest['responses']
    }
}

export async function createPatientRequest(input: CreateRequestInput): Promise<DawakRequest> {
    const formData = new FormData()
    if (input.name.trim()) {
        formData.set('name', input.name.trim())
    }
    if (input.image) {
        formData.set('image', input.image)
    }

    const response = await fetch('/api/patient/createRequest', {
        method: 'POST',
        body: formData,
    })
    const result = await response.json() as CreateRequestResponse

    if (!response.ok || !result.success) {
        throw new Error(result.message || 'تعذر إرسال الطلب.')
    }
    if (!result.request) {
        throw new Error('تم إرسال الطلب، لكن تعذر تحديث قائمة الطلبات.')
    }

    return {
        ...result.request,
        responses: result.request.responses ?? [],
    }
}
