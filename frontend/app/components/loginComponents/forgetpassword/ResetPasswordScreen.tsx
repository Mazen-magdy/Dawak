"use client"

import Link from "next/link"
import { useState, type FormEvent } from "react"

import PasswordField from "./PasswordField"
import StatusMessage from "./StatusMessage"
import type { AuthApiResponse } from "../../../login/forgetPassword/types"

export default function ResetPasswordScreen({
    accessToken,
}: {
    accessToken: string
}) {
    const [password, setPassword] = useState("")
    const [confirmPassword, setConfirmPassword] = useState("")
    const [errorMessage, setErrorMessage] = useState("")
    const [successMessage, setSuccessMessage] = useState("")
    const [isLoading, setIsLoading] = useState(false)

    async function handleSubmit(event: FormEvent<HTMLFormElement>) {
        event.preventDefault()
        setErrorMessage("")
        setSuccessMessage("")

        if (password !== confirmPassword) {
            setErrorMessage("كلمتا المرور غير متطابقتين.")
            return
        }

        setIsLoading(true)
        try {
            const response = await fetch("/api/auth/reset-password", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    access_token: accessToken,
                    new_password: password,
                    confirm_password: confirmPassword,
                }),
            })
            const result = (await response.json()) as AuthApiResponse

            if (!response.ok || !result.success) {
                setErrorMessage(result.message || "تعذر تغيير كلمة المرور.")
                return
            }

            setSuccessMessage(result.message || "تم تغيير كلمة المرور بنجاح.")
            setPassword("")
            setConfirmPassword("")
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
                    تعيين كلمة مرور جديدة
                </h1>
                <p className="text-sm leading-6 text-grey">
                    اختر كلمة مرور جديدة وآمنة لحسابك.
                </p>
            </div>
            <form className="space-y-5" onSubmit={handleSubmit}>
                <div className="space-y-4 rounded-xl border border-stroke bg-background p-4">
                    <PasswordField
                        id="new-password"
                        label="كلمة المرور الجديدة"
                        onChange={setPassword}
                        value={password}
                    />
                    <PasswordField
                        id="confirm-password"
                        label="تأكيد كلمة المرور الجديدة"
                        onChange={setConfirmPassword}
                        value={confirmPassword}
                    />
                </div>
                <StatusMessage message={errorMessage} variant="error" />
                <StatusMessage message={successMessage} variant="success" />
                {successMessage ? (
                    <Link
                        className="flex h-12 w-full items-center justify-center rounded-xl bg-primary font-bold text-background transition hover:bg-accent-3"
                        href="/login"
                    >
                        تسجيل الدخول
                    </Link>
                ) : (
                    <button
                        className="h-12 w-full rounded-xl bg-primary font-bold text-background transition hover:bg-accent-3 disabled:cursor-wait disabled:opacity-60"
                        disabled={isLoading}
                        type="submit"
                    >
                        {isLoading ? "جارٍ تغيير كلمة المرور..." : "تغيير كلمة المرور"}
                    </button>
                )}
            </form>
        </section>
    )
}
