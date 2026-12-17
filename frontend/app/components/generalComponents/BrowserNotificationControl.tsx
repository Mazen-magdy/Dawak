"use client"

import { useState } from "react"
import {
    enableBrowserAlerts,
} from "./browserNotifications"

type AlertStatus = {
    permission: NotificationPermission | "unsupported"
    soundEnabled: boolean
    soundSupported: boolean
}

export default function BrowserNotificationControl() {
    const [status, setStatus] = useState<AlertStatus | null>(null)
    const [isLoading, setIsLoading] = useState(false)
    const [error, setError] = useState("")

    async function enableAlerts() {
        setIsLoading(true)
        setError("")
        try {
            setStatus(await enableBrowserAlerts())
        } catch (enableError) {
            console.error("Could not enable browser alerts:", enableError)
            setError("تعذر تفعيل التنبيهات. تحقق من إعدادات المتصفح وحاول مرة أخرى.")
        } finally {
            setIsLoading(false)
        }
    }

    const buttonLabel = isLoading
        ? "جارٍ التفعيل..."
        : status?.soundEnabled && status.permission === "granted"
          ? "الصوت وإشعارات المتصفح مفعّلة"
          : status?.permission === "denied"
            ? "إشعارات المتصفح مرفوضة"
            : "تفعيل صوت وإشعارات المتصفح"

    return (
        <div className="flex flex-col items-end gap-1" dir="rtl">
            <button
                className="rounded-xl border border-stroke bg-white px-3 py-2 text-xs font-medium text-primary transition hover:bg-state-color-blue disabled:cursor-wait disabled:opacity-60"
                disabled={isLoading}
                onClick={() => void enableAlerts()}
                type="button"
            >
                {buttonLabel}
            </button>
            {error ? (
                <p aria-live="polite" className="text-xs text-error" role="alert">
                    {error}
                </p>
            ) : status && (
                <p aria-live="polite" className="text-xs text-grey">
                    {status.permission === "denied"
                        ? "اسمح بالإشعارات من إعدادات الموقع في المتصفح."
                        : status.permission === "unsupported"
                          ? status.soundEnabled
                              ? "الصوت مفعّل، لكن متصفحك لا يدعم الإشعارات."
                              : "متصفحك لا يدعم الإشعارات أو صوت التنبيهات."
                          : status.soundEnabled
                            ? "ستصلك الإشعارات مع صوت عند وصول طلب جديد."
                            : "الإشعارات مفعّلة، لكن الصوت غير متاح في هذا المتصفح."}
                </p>
            )}
        </div>
    )
}
