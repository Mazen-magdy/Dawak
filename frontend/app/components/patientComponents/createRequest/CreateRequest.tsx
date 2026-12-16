'use client'

import Image from 'next/image'
import { useEffect, useRef, useState } from 'react'
import type { ChangeEvent, Dispatch, FormEvent, SetStateAction } from 'react'
import { usePatientRequests } from '@/app/patient/context'
import { createPatientRequest } from './requestService'

type CreateRequestData = {
    name: string
    image: File | null
}

type CreateRequestProps = {
    setRequest: Dispatch<SetStateAction<boolean>>
}

export default function CreateRequest({ setRequest, token }: CreateRequestProps & { token: string }) {
    const { setRequests } = usePatientRequests()

    const [requestData, setRequestData] = useState<CreateRequestData>({
        name: '',
        image: null,
    })
    const imageInput = useRef<HTMLInputElement>(null)
    const [imagePreviewUrl, setImagePreviewUrl] = useState<string | null>(null)
    const [isSubmitting, setIsSubmitting] = useState(false)
    const [submitError, setSubmitError] = useState('')

    useEffect(() => {
        return () => {
            if (imagePreviewUrl) {
                URL.revokeObjectURL(imagePreviewUrl)
            }
        }
    }, [imagePreviewUrl])

    function handleImageChange(event: ChangeEvent<HTMLInputElement>) {
        const image = event.target.files?.[0] ?? null
        setRequestData((current) => ({
            ...current,
            image,
        }))
        setImagePreviewUrl(image ? URL.createObjectURL(image) : null)
    }

    async function handleSubmit(event: FormEvent<HTMLFormElement>) {
        event.preventDefault()
        const name = requestData.name.trim()

        if (!name && !requestData.image) {
            setSubmitError('اكتب اسم الدواء أو أرفق صورة الروشتة.')
            return
        }
        if (!token) {
            setSubmitError('يجب تسجيل الدخول لإرسال الطلب.')
            return
        }

        setIsSubmitting(true)
        setSubmitError('')
        try {
            const createdRequest = await createPatientRequest({
                name,
                image: requestData.image,
            })
            setRequests((current) => [
                createdRequest,
                ...current.filter((request) => request.id !== createdRequest.id),
            ])
            setRequest(false)
        } catch (error) {
            setSubmitError(error instanceof Error ? error.message : 'تعذر إرسال الطلب.')
        } finally {
            setIsSubmitting(false)
        }
    }

    function clearImage() {
        setRequestData((current) => ({ ...current, image: null }))
        setImagePreviewUrl(null)
        if (imageInput.current) {
            imageInput.current.value = ''
        }
    }

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-primary/45 p-4">
            <section
                aria-labelledby="create-request-title"
                aria-modal="true"
                className="max-h-[calc(100dvh-2rem)] w-full max-w-xl overflow-y-auto rounded-3xl border border-stroke bg-white p-5 text-primary shadow-2xl sm:p-8"
                dir="rtl"
                role="dialog"
            >
                <header className="mb-6 flex items-center justify-between border-b border-stroke pb-4">
                    <h1 className="text-2xl font-bold sm:text-3xl" id="create-request-title">
                        اطلب دواك
                    </h1>
                    <button
                        aria-label="إغلاق"
                        className="grid h-10 w-10 place-items-center rounded-full text-2xl text-grey-dark transition hover:bg-state-color-blue"
                        onClick={() => setRequest(false)}
                        type="button"
                    >
                        ×
                    </button>
                </header>

                <p className="mb-6 text-right text-grey-dark">
                    أدخل اسم الدواء أو أرفق صورة الروشتة لإرسال طلبك إلى الصيدليات القريبة.
                </p>

                <form className="space-y-6" onSubmit={handleSubmit}>
                    <label className="block space-y-2 text-right font-bold" htmlFor="medicine-name">
                        <span>اسم الدواء</span>
                        <input
                            autoComplete="off"
                            className="h-14 w-full rounded-xl border-2 border-stroke bg-background px-4 text-right font-normal outline-none transition placeholder:text-grey focus:border-accent"
                            id="medicine-name"
                            onChange={(event) => setRequestData((current) => ({
                                ...current,
                                name: event.target.value,
                            }))}
                            placeholder="مثال: باراسيتامول 500 مجم"
                            required={!requestData.image}
                            type="text"
                            value={requestData.name}
                        />
                    </label>

                    <div className="space-y-2 text-right">
                        <span className="block font-bold">صورة الروشتة (اختياري)</span>
                        <label
                            className="flex min-h-40 cursor-pointer flex-col items-center justify-center gap-3 rounded-2xl border-2 border-dashed border-accent/60 bg-state-color-blue/60 px-4 py-6 text-center transition hover:bg-state-color-blue"
                            htmlFor="prescription-image"
                        >
                            {imagePreviewUrl ? (
                                <Image
                                    alt="معاينة صورة الروشتة"
                                    className="max-h-48 w-full rounded-xl object-contain"
                                    height={360}
                                    sizes="(max-width: 640px) 90vw, 384px"
                                    src={imagePreviewUrl}
                                    unoptimized
                                    width={480}
                                />
                            ) : (
                                <>
                                    <svg
                                        aria-hidden="true"
                                        className="h-10 w-10 text-accent-3"
                                        fill="none"
                                        viewBox="0 0 24 24"
                                        xmlns="http://www.w3.org/2000/svg"
                                    >
                                        <path
                                            d="M12 16V4m0 0L7 9m5-5 5 5M5 15v4a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1v-4"
                                            stroke="currentColor"
                                            strokeLinecap="round"
                                            strokeLinejoin="round"
                                            strokeWidth="1.8"
                                        />
                                    </svg>
                                    <span className="font-bold text-primary">
                                        اضغط لاختيار صورة الروشتة
                                    </span>
                                </>
                            )}
                            <span className="max-w-full truncate text-sm text-grey-dark">
                                {requestData.image?.name ?? 'يمكنك إرفاق صورة بصيغة JPG أو PNG أو WebP حتى 10 ميجابايت'}
                            </span>
                            <input
                                accept="image/jpeg,image/png,image/webp"
                                className="sr-only"
                                id="prescription-image"
                                onChange={handleImageChange}
                                ref={imageInput}
                                required={!requestData.name.trim() && !requestData.image}
                                type="file"
                            />
                        </label>
                        {requestData.image && (
                            <button
                                className="text-sm font-bold text-error underline underline-offset-2"
                                onClick={clearImage}
                                type="button"
                            >
                                إزالة الصورة
                            </button>
                        )}
                    </div>

                    {submitError && (
                        <p aria-live="polite" className="text-right text-sm font-bold text-error" role="alert">
                            {submitError}
                        </p>
                    )}

                    <div className="flex flex-col-reverse gap-3 pt-2 sm:flex-row">
                        <button
                            className="min-h-12 flex-1 rounded-xl bg-state-color-blue px-5 font-bold text-grey-dark transition hover:bg-decoration"
                            onClick={() => setRequest(false)}
                            type="button"
                        >
                            إلغاء
                        </button>
                        <button
                            className="min-h-12 flex-1 rounded-xl bg-accent-3 px-5 font-bold text-white transition hover:bg-accent-2"
                            disabled={isSubmitting}
                            type="submit"
                        >
                            {isSubmitting ? 'جاري الإرسال...' : 'إرسال الطلب'}
                        </button>
                    </div>
                </form>
            </section>
        </div>
    )
}
