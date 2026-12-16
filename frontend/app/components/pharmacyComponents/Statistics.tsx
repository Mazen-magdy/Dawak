"use client"

import Image from "next/image"
import { useEffect, useState } from "react"

import statistics from "../../Icons/pharmacy/statistics.svg"
import StatisticsCard from "./StatisticsCard"

type PharmacyInsights = {
    total: number
    responded: number
    waiting_for_reply: number
}

type PharmacyRequestsResponse = {
    status: boolean
    message?: string
    result?: {
        success: boolean
        message?: string
        insights?: PharmacyInsights
    }
}

const REFRESH_INTERVAL = 30_000

export default function Statistics() {
    const [insights, setInsights] = useState<PharmacyInsights | null>(null)
    const [isLoading, setIsLoading] = useState(true)
    const [error, setError] = useState("")
    const [refreshKey, setRefreshKey] = useState(0)

    useEffect(() => {
        const controller = new AbortController()

        async function loadInsights(showLoading: boolean) {
            if (showLoading) {
                setIsLoading(true)
            }

            try {
                const response = await fetch("/api/pharmacy/getRequests?page=1&limit=1", {
                    cache: "no-store",
                    signal: controller.signal,
                })
                const result = await response.json() as PharmacyRequestsResponse

                if (!response.ok || !result.status || !result.result?.success) {
                    throw new Error(
                        result.result?.message || result.message || "تعذر تحميل مؤشرات اليوم.",
                    )
                }

                const responseInsights = result.result.insights
                if (
                    !responseInsights ||
                    !Number.isFinite(responseInsights.total) ||
                    !Number.isFinite(responseInsights.responded) ||
                    !Number.isFinite(responseInsights.waiting_for_reply)
                ) {
                    throw new Error("بيانات مؤشرات اليوم غير صالحة.")
                }

                setInsights(responseInsights)
                setError("")
            } catch (loadError) {
                if (!controller.signal.aborted) {
                    setError(
                        loadError instanceof Error
                            ? loadError.message
                            : "تعذر تحميل مؤشرات اليوم.",
                    )
                }
            } finally {
                if (showLoading && !controller.signal.aborted) {
                    setIsLoading(false)
                }
            }
        }

        void loadInsights(true)
        const interval = window.setInterval(
            () => void loadInsights(false),
            REFRESH_INTERVAL,
        )

        return () => {
            window.clearInterval(interval)
            controller.abort()
        }
    }, [refreshKey])

    const formatCount = (value: number | undefined) =>
        value === undefined ? "—" : new Intl.NumberFormat("ar-EG").format(value)

    return (
        <section className="flex flex-col">
            <div className="flex h-fit w-full flex-row-reverse items-center justify-between p-5 text-primary">
                <h1 className="flex flex-row-reverse gap-3 text-right">
                    <Image src={statistics} alt="" />
                    مؤشرات اليوم السريعة
                </h1>
                <div className="flex flex-row-reverse items-center gap-3">
                    <span className="block h-4 w-4 rounded-full bg-accent-3" />
                    <p className="text-accent-3">تحديث مباشر</p>
                </div>
            </div>
            {error && (
                <div
                    className="mb-3 flex items-center justify-between gap-3 text-sm text-error"
                    dir="rtl"
                    role="alert"
                >
                    <p>{error}</p>
                    <button
                        className="shrink-0 font-bold underline"
                        onClick={() => setRefreshKey((current) => current + 1)}
                        type="button"
                    >
                        إعادة المحاولة
                    </button>
                </div>
            )}
            <div className="flex w-full flex-row-reverse justify-center gap-4 text-center *:w-full *:bg-white *:p-4 *:transition-all *:hover:scale-105">
                <StatisticsCard
                    bg="bg-white"
                    header="طلبات اليوم"
                    header_color="text-grey"
                    text={isLoading && !insights ? "..." : formatCount(insights?.total)}
                    text_color="text-primary"
                />
                <StatisticsCard
                    bg="bg-white"
                    header="تم الرد"
                    header_color="text-grey"
                    text={isLoading && !insights ? "..." : formatCount(insights?.responded)}
                    text_color="text-accent-3"
                />
                <StatisticsCard
                    bg="bg-state-color-red/[0.4]"
                    header="بانتظار الرد"
                    header_color="text-error"
                    text={
                        isLoading && !insights
                            ? "..."
                            : formatCount(insights?.waiting_for_reply)
                    }
                    text_color="text-error"
                />
            </div>
        </section>
    )
}