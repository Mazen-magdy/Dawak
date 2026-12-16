'use client'
import Loader from "../Loader"
import { Dispatch, SetStateAction, useState } from 'react'
import { toast } from 'react-toastify'

type ResponseData ={
    packageType : 'box' | 'strip',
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
        packageType: 'box',
        quantity: 1,
        equivalent: '',
        price: 48,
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
        <div className="w-full space-y-4 text-primary" dir="rtl">
            <div className="space-y-5 rounded-[2rem] bg-state-color-blue p-4 sm:p-7">
                <div className="flex flex-wrap items-center justify-between gap-3">
                    <h2 className="text-xl font-bold sm:text-2xl">الكمية المتوفرة للصرف:</h2>
                    <div className="flex items-center gap-2 text-lg sm:gap-4 sm:text-xl">
                        <button
                            aria-pressed={responseData.packageType === 'box'}
                            className={`rounded-2xl px-4 py-2 font-bold transition-colors sm:px-6 ${
                                responseData.packageType === 'box'
                                    ? 'bg-primary text-white'
                                    : 'text-grey-dark underline underline-offset-4'
                            }`}
                            onClick={() => setResponseData((current) => ({...current, packageType: 'box'}))}
                            type="button"
                        >
                            علبة كاملة
                        </button>
                        <button
                            aria-pressed={responseData.packageType === 'strip'}
                            className={`rounded-2xl px-3 py-2 transition-colors sm:px-5 ${
                                responseData.packageType === 'strip'
                                    ? 'bg-primary text-white font-bold'
                                    : 'text-grey-dark underline underline-offset-4'
                            }`}
                            onClick={() => setResponseData((current) => ({...current, packageType: 'strip'}))}
                            type="button"
                        >
                            بالشريط
                        </button>
                    </div>
                </div>

                <div className="flex-wrap min-h-24 items-center justify-between gap-4 rounded-2xl border-2 border-grey-25 bg-white px-4 py-3 sm:px-7">
                    <label className="text-lg text-grey-dark sm:text-2xl" htmlFor="available-quantity">
                        عدد العبوات:
                    </label>
                    <div className="flex items-center gap-4" dir="ltr">
                        <button
                            aria-label="زيادة الكمية"
                            className="grid h-14 w-14 place-items-center rounded-2xl bg-state-color-blue text-3xl font-bold text-primary transition hover:bg-decoration disabled:opacity-50"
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
                            className="w-8 bg-transparent text-center text-2xl font-bold text-primary outline-none"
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
                            className="grid h-14 w-14 place-items-center rounded-2xl bg-state-color-blue text-3xl font-bold text-primary transition hover:bg-decoration disabled:opacity-50"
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
                        className={`relative h-12 w-[5.5rem] shrink-0 rounded-full transition-colors ${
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
                            className={`absolute top-1 h-10 w-10 rounded-full bg-white transition-all ${
                                responseData.showEquivalent ? 'left-1' : 'left-11'
                            }`}
                        />
                    </button>
                    <span className="flex items-center gap-3 text-lg font-bold sm:text-2xl">
                        <SwapIcon />
                        عرض بديل بنفس المادة الفعالة
                    </span>
                </div>

                {responseData.showEquivalent && (
                    <div className="flex min-h-[5.5rem] items-center justify-between gap-3 rounded-2xl border-2 border-accent/50 bg-white px-4 py-3 sm:px-7">
                        <input
                        className="h-[4rem] w-full px-2 text-base sm:text-2xl"
                        onChange={(event) => setResponseData((current) => ({
                            ...current,
                            equivalent: event.target.value,
                        }))}
                        placeholder="بايستول 5 مجم (Bystol 5mg) - متوفر شريطين"
                        required
                        type="text"
                        value={responseData.equivalent}
                        />
                        <CheckIcon className="h-8 w-8 shrink-0 text-accent-3" />
                    </div>
                )}

                <div className="grid gap-4 sm:grid-cols-2">
                    <label className="space-y-2 text-lg font-bold sm:text-2xl" htmlFor="response-price">
                        <span className="block">السعر الإجمالي (ج.م) *</span>
                        <span className="flex h-24 items-center justify-between gap-3 rounded-2xl border-2 border-grey-25 bg-white/60 px-4">
                            <input
                                className="min-w-0 bg-transparent text-2xl font-bold text-primary outline-none"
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
                            <span className="text-grey-dark">ج.م</span>
                        </span>
                    </label>

                    <label className="space-y-2 text-lg font-bold sm:text- " htmlFor="patient-note">
                        <span className="block">ملاحظة للمريض (اختياري)</span>
                        <input
                            className="h-24 rounded-2xl border-2 border-grey-25 bg-white/60 px-4 lg:text-lg font-normal text-primary outline-none placeholder:text-primary focus:border-accent sm:text-xl"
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

            <div className="flex gap-3" dir="ltr">
                <button
                    className="flex min-h-20 flex-1 items-center justify-center gap-2 rounded-2xl bg-accent-3 px-4 text-xl font-bold text-white transition hover:bg-accent-2 sm:text-2xl"
                    disabled={loading}
                    type="button"
                    onClick={() => void sendResponse()}
                >
                    {loading
                        ? <Loader width="w-1/2" height="h-fit" theme="dark" />
                        : <>تأكيد الرد <CheckIcon className="h-8 w-8" /></>}
                </button>
                <button
                    className="flex min-h-20 flex-1 items-center justify-center gap-2 rounded-2xl bg-state-color-blue px-4 text-xl font-bold text-grey-dark transition hover:bg-decoration sm:text-2xl"
                    type="button"
                    onClick={() => setRespond(false)}
                >
                    إلغاء
                    <span aria-hidden="true" className="text-3xl leading-none">×</span>
                </button>
            </div>
        </div>
    )
}