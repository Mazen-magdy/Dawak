'use client'
import Loader from "../Loader"
import { Dispatch, SetStateAction, useState } from 'react'
import { toast } from 'react-toastify'

type ResponseData ={
    quantity : number
    equivalent : string
    price : number
    showEquivalent: boolean
    note: string
}



function CheckIcon({ className = 'h-5 w-5' }: { className?: string }) {
    return (
        <svg
            aria-hidden="true"
            className={className}
            fill="none"
            viewBox="0 0 24 24"
            xmlns="http://www.w3.org/2000/svg"
        >
            <circle cx="12" cy="12" r="9" stroke="currentColor" strokeWidth="2" />
            <path
                d="m8 12 2.5 2.5L16 9"
                stroke="currentColor"
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth="2"
            />
        </svg>
    )
}

function SwapIcon() {
    return (
        <svg
            aria-hidden="true"
            className="h-6 w-6 shrink-0"
            fill="none"
            viewBox="0 0 24 24"
            xmlns="http://www.w3.org/2000/svg"
        >
            <path
                d="M4 8h15m0 0-4-4m4 4-4 4M20 16H5m0 0 4 4m-4-4 4-4"
                stroke="currentColor"
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth="2.5"
            />
        </svg>
    )
}

export default function ResponseForm({
    setRespond,
    request_id,
    onResponseCreated,
}: {
    setRespond: Dispatch<SetStateAction<boolean>>
    request_id: string | number
    onResponseCreated: () => void
}) {
    const [responseData, setResponseData] = useState<ResponseData>({
        quantity: 0,
        equivalent: '',
        price: 0,
        showEquivalent: false,
        note: '',
    })
    const [loading, setLoading] = useState(false);
    async function sendResponse() {
        if (loading) {
            return
        }

        setLoading(true)
        try {
            const response = await fetch('/api/pharmacy/createResponse', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({
                    ...responseData,
                    request_id,
                }),
            })
            const result = await response.json() as {
                success?: boolean
                message?: string
            }

            if (!response.ok || !result.success) {
                throw new Error(result.message || 'تعذر إرسال العرض.')
            }

            toast.success(result.message || 'تم إرسال العرض بنجاح')
            setRespond(false)
            onResponseCreated()
        } catch (error) {
            const message = error instanceof Error ? error.message : 'تعذر إرسال العرض.'
            toast.error(message)
            console.error('Create pharmacy response failed:', error)
        } finally {
            setLoading(false)
        }
    }
    return (
        <div className="w-full min-w-0 space-y-3 text-primary" dir="rtl">
            <div className="space-y-4 rounded-xl bg-state-color-blue p-3 sm:p-4">
                <h2 className="text-base font-bold">الكمية المتوفرة للصرف:</h2>

                <div className="flex min-h-16 flex-wrap items-center justify-between gap-3 rounded-xl border border-grey-25 bg-white px-3 py-2">
                    <label className="text-sm text-grey-dark" htmlFor="available-quantity">
                        عدد العبوات:
                    </label>
                    <div className="flex items-center gap-2" dir="ltr">
                        <button
                            aria-label="زيادة الكمية"
                            className="grid h-9 w-9 place-items-center rounded-xl bg-state-color-blue text-xl font-bold text-primary transition hover:bg-decoration disabled:opacity-50"
                            disabled={responseData.quantity >= 99}
                            onClick={() => setResponseData((current) => ({
                                ...current,
                                quantity: Math.min(current.quantity + 1, 99),
                            }))}
                            type="button"
                        >
                            +
                        </button>
                        <input
                            className="w-8 bg-transparent text-center text-base font-bold text-primary outline-none"
                            id="available-quantity"
                            max={99}
                            min={1}
                            onChange={(event) => {
                                const nextQuantity = Number(event.target.value)
                                if (Number.isInteger(nextQuantity) && nextQuantity >= 1 && nextQuantity <= 99) {
                                    setResponseData((current) => ({ ...current, quantity: nextQuantity }))
                                }
                            }}
                            type="number"
                            value={responseData.quantity}
                        />
                        <button
                            aria-label="تقليل الكمية"
                            className="grid h-9 w-9 place-items-center rounded-xl bg-state-color-blue text-xl font-bold text-primary transition hover:bg-decoration disabled:opacity-50"
                            disabled={responseData.quantity <= 1}
                            onClick={() => setResponseData((current) => ({
                                ...current,
                                quantity: Math.max(current.quantity - 1, 1),
                            }))}
                            type="button"
                        >
                            −
                        </button>
                    </div>
                </div>

                <div className="flex flex-row-reverse items-center justify-between gap-4">
                    <button
                        aria-checked={responseData.showEquivalent}
                        aria-label="عرض بديل بنفس المادة الفعالة"
                        className={`relative h-9 w-16 shrink-0 rounded-full transition-colors ${
                            responseData.showEquivalent ? 'bg-accent-3' : 'bg-grey-25'
                        }`}
                        onClick={() => setResponseData((current) => ({
                            ...current,
                            showEquivalent: !current.showEquivalent,
                        }))}
                        role="switch"
                        type="button"
                    >
                        <span
                            className={`absolute top-1 h-7 w-7 rounded-full bg-white transition-all ${
                                responseData.showEquivalent ? 'left-1' : 'left-8'
                            }`}
                        />
                    </button>
                    <span className="flex min-w-0 items-center gap-2 text-sm font-bold">
                        <SwapIcon />
                        <span>عرض بديل بنفس المادة الفعالة</span>
                    </span>
                </div>

                {responseData.showEquivalent && (
                    <div className="flex min-w-0 items-center justify-between gap-2 rounded-xl border border-accent/50 bg-white px-3 py-2">
                        <input
                            className="h-10 min-w-0 flex-1 px-2 text-sm sm:text-base"
                            onChange={(event) => setResponseData((current) => ({
                                ...current,
                                equivalent: event.target.value,
                            }))}
                            placeholder="بايستول 5 مجم (Bystol 5mg) - متوفر شريطين"
                            required
                            type="text"
                            value={responseData.equivalent}
                        />
                        <CheckIcon className="h-5 w-5 shrink-0 text-accent-3" />
                    </div>
                )}

                <div className="grid min-w-0 gap-3 sm:grid-cols-2">
                    <label className="block min-w-0 space-y-1.5 text-sm font-bold" htmlFor="response-price">
                        <span className="block">السعر الإجمالي (ج.م) *</span>
                        <span className="flex h-12 min-w-0 items-center justify-between gap-2 rounded-xl border border-grey-25 bg-white/60 px-3">
                            <input
                                className="w-full min-w-0 bg-transparent text-base font-bold text-primary outline-none"
                                id="response-price"
                                inputMode="decimal"
                                min="0"
                                onChange={(event) => setResponseData((current) => ({
                                    ...current,
                                    price: Number(event.target.value),
                                }))}
                                required
                                step="1"
                                type="number"
                                value={responseData.price}
                            />
                            <span className="shrink-0 text-sm text-grey-dark">ج.م</span>
                        </span>
                    </label>

                    <label className="block min-w-0 space-y-1.5 text-sm font-bold" htmlFor="patient-note">
                        <span className="block">ملاحظة للمريض (اختياري)</span>
                        <input
                            className="block h-12 w-full min-w-0 rounded-xl border border-grey-25 bg-white/60 px-3 text-sm font-normal text-primary outline-none placeholder:text-grey focus:border-accent"
                            id="patient-note"
                            onChange={(event) => setResponseData((current) => ({
                                ...current,
                                note: event.target.value,
                            }))}
                            placeholder="صلاحية 2026، جاهز للاستلام..."
                            type="text"
                            value={responseData.note}
                        />
                    </label>
                </div>
            </div>

            <div className="flex gap-2" dir="ltr">
                <button
                    className="flex min-h-12 flex-1 items-center justify-center gap-2 rounded-xl bg-accent-3 px-3 text-sm font-bold text-white transition hover:bg-accent-2"
                    disabled={loading}
                    type="button"
                    onClick={() => void sendResponse()}
                >
                    {loading
                        ? <Loader width="w-1/2" height="h-fit" theme="dark" />
                        : <>تأكيد الرد <CheckIcon className="h-5 w-5" /></>}
                </button>
                <button
                    className="flex min-h-12 flex-1 items-center justify-center gap-2 rounded-xl bg-state-color-blue px-3 text-sm font-bold text-grey-dark transition hover:bg-decoration"
                    type="button"
                    onClick={() => setRespond(false)}
                >
                    إلغاء
                    <span aria-hidden="true" className="text-xl leading-none">×</span>
                </button>
            </div>
        </div>
    )
}