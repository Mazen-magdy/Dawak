"use client"

import { useState, type FormEvent } from "react"
import { useRouter } from "next/navigation"
import OtpInput from "../loginComponents/forgetpassword/OtpInput"
import type { AuthApiResponse } from "../../login/forgetPassword/types"
import Link from "next/link"

export default function SignupOtpVerification({ email }: { email: string }) {
    const router = useRouter()
    const [otp, setOtp] = useState("")
    const [errorMessage, setErrorMessage] = useState("")
    const [successMessage, setSuccessMessage] = useState("")
    const [isLoading, setIsLoading] = useState(false)
    const [isResending, setIsResending] = useState(false)
    const [isVerified, setIsVerified] = useState(false)

    async function resend() {
        setErrorMessage("")
        setSuccessMessage("")
        setIsResending(true)

        try {
            const response = await fetch("/api/auth/resend-signup-otp", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ email }),
            })
            const result = await response.json() as AuthApiResponse

            if (!response.ok || !result.success) {
                setErrorMessage(result.message || "تعذر إعادة إرسال رمز التحقق.")
                return
            }

            setOtp("")
            setSuccessMessage(result.message || "تم إرسال رمز تحقق جديد إلى بريدك الإلكتروني.")
        } catch {
            setErrorMessage("تعذر الاتصال بالخادم. حاول مرة أخرى.")
        } finally {
            setIsResending(false)
        }
    }

    async function verifyEmail(event: FormEvent<HTMLFormElement>) {
        event.preventDefault()
        setErrorMessage("")
        setSuccessMessage("")

        if (otp.length !== 6) {
            setErrorMessage("أدخل رمز التحقق المكوّن من 6 أرقام.")
            return
        }

        setIsLoading(true)
        try {
            const response = await fetch("/api/auth/verify-signup-otp", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ email, otp }),
            })
            const result = await response.json() as AuthApiResponse

            if (!response.ok || !result.success) {
                setErrorMessage(result.message || "كود التحقق غير صحيح أو منتهي الصلاحية.")
                return
            }

            setIsVerified(true)
        } catch {
            setErrorMessage("تعذر الاتصال بالخادم. حاول مرة أخرى.")
        } finally {
            setIsLoading(false)
        }
    }

    if (isVerified) {
        return (
            <section
                className="w-full rounded-xl border border-stroke bg-white p-5 text-primary lg:w-[600px] lg:p-8"
                dir="rtl"
            >
                <div className="space-y-3 text-center">
                    <h1 className="text-2xl font-bold">تم تفعيل حسابك</h1>
                    <p className="text-sm leading-6 text-grey">
                        تم تأكيد بريدك الإلكتروني بنجاح. يمكنك الآن تسجيل الدخول.
                    </p>
                </div>
                <button
                    className="mt-6 h-12 w-full rounded-xl bg-primary font-bold text-white transition hover:bg-accent-3"
                    onClick={() => router.push("/login")}
                    type="button"
                >
                    الانتقال لتسجيل الدخول
                </button>
            </section>
        )
    }

    return (
        <section
            className="w-full rounded-xl border border-stroke bg-white p-5 text-primary lg:w-[600px] lg:p-8"
            dir="rtl"
        >
            <div className="space-y-2 text-right">
                <h1 className="text-2xl font-bold">تأكيد البريد الإلكتروني</h1>
                <p className="text-sm leading-6 text-grey">
                    أدخل رمز التحقق المرسل إلى <span dir="ltr">{email}</span> لتفعيل حسابك.
                </p>
            </div>

            <form className="mt-6 space-y-5" onSubmit={verifyEmail}>
                <div className="space-y-3">
                    <p className="text-sm font-medium">
                        رمز التحقق
                    </p>
                    <OtpInput onChange={setOtp} value={otp} />
                </div>

                {errorMessage && (
                    <p className="text-center text-sm text-error" role="alert">
                        {errorMessage}
                    </p>
                )}

                <button
                    className="h-12 w-full rounded-xl bg-primary font-bold text-white transition hover:bg-accent-3 disabled:cursor-wait disabled:opacity-60"
                    disabled={isLoading || isResending}
                    type="submit"
                >
                    {isLoading ? "جارٍ التحقق..." : "تحقق وفعّل الحساب"}
                </button>
                {successMessage && (
                    <p className="text-center text-sm text-primary" role="status">
                        {successMessage}
                    </p>
                )}
                <div className="flex flex-row flex-row-reverse items-center justify-end gap-3">
                    <button
                        className="cursor-pointer disabled:cursor-wait disabled:opacity-60"
                        disabled={isResending || isLoading}
                        onClick={resend}
                        type="button"
                    >
                        {isResending ? "جارٍ إعادة الإرسال..." : "إعادة إرسال"}
                    </button>
                    <p> لم يصلك الرمز؟ </p> 
                </div>
                <Link href="/login"><p>تراجع تسجيل الدخول</p></Link>
            </form>
        </section>
    )
}
