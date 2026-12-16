"use client"

import Link from "next/link"
import { useState, type FormEvent } from "react"

import EmailField from "./EmailField"
import StatusMessage from "./StatusMessage"
import type { AuthApiResponse } from  "../../../login/forgetPassword/types"

type RequestCodeScreenProps = {
    email: string
    onEmailChange: (email: string) => void
    onCodeSent: () => void
}

export default function RequestCodeScreen({
    email,
    onEmailChange,
    onCodeSent,
}: RequestCodeScreenProps) {
    const [isLoading, setIsLoading] = useState(false)
    const [errorMessage, setErrorMessage] = useState("")

    async function handleSubmit(event: FormEvent<HTMLFormElement>) {
        event.preventDefault()
        setErrorMessage("")
        setIsLoading(true)

        try {
            const response = await fetch("/api/auth/forget-password", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ email: email.trim() }),
            })
            const result = (await response.json()) as AuthApiResponse

            if (!response.ok || !result.success) {
                setErrorMessage(result.message || "تعذر إرسال رمز التحقق.")
                return
            }

            onEmailChange(email.trim())
            onCodeSent()
        } catch {
            setErrorMessage("تعذر الاتصال بالخادم. حاول مرة أخرى.")
        } finally {
            setIsLoading(false)
        }
    }

    return (
        <section className="space-y-5" dir="rtl">
            <div className="space-y-2 text-right">
                <h1 className="text-2xl font-bold text-primary sm:text-3xl">
                    نسيت كلمة المرور؟
                </h1>
                <p className="text-sm leading-6 text-grey">
                    أدخل بريدك الإلكتروني المسجل لإرسال رمز التحقق.
                </p>
            </div>
            <form className="space-y-5" onSubmit={handleSubmit}>
                <div className="rounded-xl border border-stroke bg-background p-4">
                    <EmailField onChange={onEmailChange} value={email} />
                </div>
                <StatusMessage message={errorMessage} variant="error" />
                <button
                    className="h-12 w-full rounded-xl bg-primary font-bold text-background transition hover:bg-accent-3 disabled:cursor-wait disabled:opacity-60"
                    disabled={isLoading}
                    type="submit"
                >
                    {isLoading ? "جارٍ إرسال الرمز..." : "إرسال رمز التحقق"}
                </button>
            </form>
            <p className="text-center text-sm text-grey">
                تذكرت كلمة المرور؟{" "}
                <Link className="font-bold text-primary underline" href="/login">
                    تسجيل الدخول
                </Link>
            </p>
        </section>
    )
}
