"use client"

import { useState, type FormEvent } from "react"

import EmailField from "./EmailField"
import OtpInput from "./OtpInput"
import StatusMessage from "./StatusMessage"
import type { AuthApiResponse } from "../../../login/forgetPassword/types"

type VerifyCodeScreenProps = {
    email: string
    onContinue: (accessToken: string) => void
}

export default function VerifyCodeScreen({
    email,
    onContinue,
}: VerifyCodeScreenProps) {
    const [otp, setOtp] = useState("")
    const [accessToken, setAccessToken] = useState("")
    const [errorMessage, setErrorMessage] = useState("")
    const [successMessage, setSuccessMessage] = useState("")
    const [isLoading, setIsLoading] = useState(false)
    const [isResending, setIsResending] = useState(false)

    async function handleVerify(event: FormEvent<HTMLFormElement>) {
        event.preventDefault()
        setErrorMessage("")
        setSuccessMessage("")

        if (otp.length !== 6) {
            setErrorMessage("أدخل رمز التحقق المكوّن من 6 أرقام.")
            return
        }

        setIsLoading(true)
        try {
            const response = await fetch("/api/auth/verify-otp", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ email, otp }),
            })
            const result = (await response.json()) as AuthApiResponse

            if (!response.ok || !result.success) {
                setErrorMessage(result.message || "رمز التحقق غير صحيح.")
                return
            }

            const verifiedToken = result.session?.access_token
            if (!verifiedToken) {
                setErrorMessage("لم يتم استلام جلسة تحقق صالحة. أعد إرسال الرمز.")
                return
            }

            setAccessToken(verifiedToken)
            setSuccessMessage(result.message || "تم التحقق من الرمز بنجاح.")
        } catch {
            setErrorMessage("تعذر الاتصال بالخادم. حاول مرة أخرى.")
        } finally {
            setIsLoading(false)
        }
    }

    async function handleResend() {
        setErrorMessage("")
        setSuccessMessage("")
        setIsResending(true)

        try {
            const response = await fetch("/api/auth/forget-password", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ email }),
            })
            const result = (await response.json()) as AuthApiResponse

            if (!response.ok || !result.success) {
                setErrorMessage(result.message || "تعذر إعادة إرسال رمز التحقق.")
                return
            }

            setOtp("")
            setAccessToken("")
            setSuccessMessage("تم إرسال رمز تحقق جديد إلى بريدك الإلكتروني.")
        } catch {
            setErrorMessage("تعذر الاتصال بالخادم. حاول مرة أخرى.")
        } finally {
            setIsResending(false)
        }
    }

    return (
        <section className="space-y-5" dir="rtl">
            <div className="space-y-2 text-right">
                <h1 className="text-2xl font-bold text-primary sm:text-3xl">
                    التحقق من البريد الإلكتروني
                </h1>
                <p className="text-sm leading-6 text-grey">
                    أدخل رمز التحقق المرسل إلى بريدك الإلكتروني لاستكمال استعادة كلمة المرور.
                </p>
            </div>
            <form className="space-y-5" onSubmit={handleVerify}>
                <div className="rounded-xl border border-stroke bg-background p-4">
                    <EmailField readOnly value={email} />
                    <div className="mt-4 space-y-3">
                        <label className="block text-sm font-medium text-primary">
                            رمز التحقق
                        </label>
                        <OtpInput onChange={setOtp} value={otp} />
                    </div>
                </div>
                <StatusMessage message={errorMessage} variant="error" />
                <StatusMessage message={successMessage} variant="success" />
                {accessToken ? (
                    <button
                        className="h-12 w-full rounded-xl bg-primary font-bold text-background transition hover:bg-accent-3"
                        onClick={() => onContinue(accessToken)}
                        type="button"
                    >
                        متابعة
                    </button>
                ) : (
                    <button
                        className="h-12 w-full rounded-xl bg-primary font-bold text-background transition hover:bg-accent-3 disabled:cursor-wait disabled:opacity-60"
                        disabled={isLoading || isResending}
                        type="submit"
                    >
                        {isLoading ? "جارٍ التحقق..." : "تحقق من الرمز"}
                    </button>
                )}
            </form>
            {!accessToken && (
                <button
                    className="block w-full text-center text-sm font-medium text-primary underline disabled:opacity-60"
                    disabled={isResending || isLoading}
                    onClick={handleResend}
                    type="button"
                >
                    {isResending ? "جارٍ إعادة الإرسال..." : "إعادة إرسال رمز التحقق"}
                </button>
            )}
        </section>
    )
}
