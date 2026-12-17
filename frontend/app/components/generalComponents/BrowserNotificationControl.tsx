"use client"

import { useState, useSyncExternalStore } from "react"
import { enableBrowserAlerts } from "./browserNotifications"

const NOTIFICATION_CHOICE_KEY = "dawak-browser-notifications"
const NOTIFICATION_PREFERENCE_EVENT = "dawak-notification-preference"

function subscribeToNotificationPreference(onChange: () => void) {
    window.addEventListener(NOTIFICATION_PREFERENCE_EVENT, onChange)
    return () => window.removeEventListener(NOTIFICATION_PREFERENCE_EVENT, onChange)
}

function getNotificationPromptSnapshot() {
    if (
        typeof window === "undefined" ||
        !("Notification" in window) ||
        Notification.permission !== "default"
    ) {
        return false
    }

    try {
        return window.localStorage.getItem(NOTIFICATION_CHOICE_KEY) === null
    } catch (storageError) {
        console.error("Could not read notification preference:", storageError)
        return true
    }
}

function getServerNotificationPromptSnapshot() {
    return false
}

export default function BrowserNotificationControl() {
    const shouldPrompt = useSyncExternalStore(
        subscribeToNotificationPreference,
        getNotificationPromptSnapshot,
        getServerNotificationPromptSnapshot,
    )
    const [dismissed, setDismissed] = useState(false)
    const [isLoading, setIsLoading] = useState(false)
    const [error, setError] = useState("")
    const isVisible = shouldPrompt && !dismissed

    async function acceptNotifications() {
        setIsLoading(true)
        setError("")
        try {
            const result = await enableBrowserAlerts()
            if (result.permission === "granted") {
                saveNotificationChoice("accepted")
                setDismissed(true)
                return
            }

            saveNotificationChoice("declined")
            setDismissed(true)
        } catch (enableError) {
            console.error("Could not enable browser notifications:", enableError)
            setError("تعذر تفعيل التنبيهات. تحقق من إعدادات المتصفح وحاول مرة أخرى.")
        } finally {
            setIsLoading(false)
        }
    }

    function declineNotifications() {
        saveNotificationChoice("declined")
        setDismissed(true)
    }

    function saveNotificationChoice(choice: "accepted" | "declined") {
        try {
            window.localStorage.setItem(NOTIFICATION_CHOICE_KEY, choice)
        } catch (storageError) {
            console.error("Could not save notification preference:", storageError)
        } finally {
            window.dispatchEvent(new Event(NOTIFICATION_PREFERENCE_EVENT))
        }
    }

    if (!isVisible) {
        return null
    }

    return (
        <aside
            aria-labelledby="notification-consent-title"
            className="fixed self-center inset-x-4 bottom-4 z-[1300] mx-auto max-w-md rounded-2xl border border-stroke bg-white p-4 text-primary shadow-xl sm:inset-x-auto sm:right-6 sm:p-5"
            dir="rtl"
        >
            <h2 className="font-bold" id="notification-consent-title">
                هل تريد تفعيل التنبيهات؟
            </h2>
            <p className="mt-1 text-sm leading-6 text-grey">
                سننبهك بصوت وإشعار من المتصفح عند وصول طلب أو رد جديد. يمكنك تغيير الإذن لاحقًا من إعدادات المتصفح.
            </p>

            {error && (
                <p aria-live="polite" className="mt-2 text-sm text-error" role="alert">
                    {error}
                </p>
            )}

            <div className="mt-4 flex gap-2">
                <button
                    className="min-h-10 flex-1 rounded-xl bg-primary px-4 text-sm font-bold text-white transition hover:bg-accent-2 disabled:cursor-wait disabled:opacity-60"
                    disabled={isLoading}
                    onClick={() => void acceptNotifications()}
                    type="button"
                >
                    {isLoading ? "جارٍ التفعيل..." : "تفعيل"}
                </button>
                <button
                    className="min-h-10 flex-1 rounded-xl border border-stroke px-4 text-sm font-medium text-grey-dark transition hover:bg-background disabled:opacity-60"
                    disabled={isLoading}
                    onClick={declineNotifications}
                    type="button"
                >
                    لا، شكرًا
                </button>
            </div>
        </aside>
    )
}
