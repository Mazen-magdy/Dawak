"use client"

import { useEffect, useRef, useState } from "react"
import PharmacyCard from "./PharmacyCard"
import SearchPharmacy from "./SearchPharmacy"
import type { PharmacyData, PharmacyListResponse } from "./types"

const PAGE_SIZE = 20

export default function PharmaciesDirectory() {
    const [pharmacies, setPharmacies] = useState<PharmacyData[]>([])
    const [search, setSearch] = useState("")
    const [page, setPage] = useState(1)
    const [hasNextPage, setHasNextPage] = useState(false)
    const [isLoading, setIsLoading] = useState(true)
    const [isLoadingMore, setIsLoadingMore] = useState(false)
    const [error, setError] = useState("")
    const [refreshKey, setRefreshKey] = useState(0)
    const loadMoreController = useRef<AbortController | null>(null)

    useEffect(() => {
        const controller = new AbortController()
        const timeout = window.setTimeout(async () => {
            setIsLoading(true)
            setIsLoadingMore(false)
            setError("")
            setPharmacies([])
            setPage(1)
            setHasNextPage(false)
            loadMoreController.current?.abort()

            const params = new URLSearchParams({
                page: "1",
                limit: String(PAGE_SIZE),
            })
            if (search.trim()) {
                params.set("search", search.trim())
            }

            try {
                const response = await fetch(
                    `/api/data-lists/pharmacies?${params.toString()}`,
                    {
                        cache: "no-store",
                        signal: controller.signal,
                    },
                )
                const result: PharmacyListResponse = await response.json()

                if (!response.ok || !result.success) {
                    throw new Error(result.message || "تعذر تحميل الصيدليات.")
                }
                if (!Array.isArray(result.pharmacies) || !result.pagination) {
                    throw new Error("استجابة الصيدليات غير صالحة.")
                }

                setPharmacies(result.pharmacies)
                setPage(1)
                setHasNextPage(result.pagination.hasNextPage)
            } catch (loadError) {
                if (!controller.signal.aborted) {
                    setError(
                        loadError instanceof Error
                            ? loadError.message
                            : "تعذر تحميل الصيدليات.",
                    )
                }
            } finally {
                if (!controller.signal.aborted) {
                    setIsLoading(false)
                }
            }
        }, search.trim() ? 300 : 0)

        return () => {
            window.clearTimeout(timeout)
            controller.abort()
            loadMoreController.current?.abort()
        }
    }, [refreshKey, search])

    async function loadMore() {
        if (!hasNextPage || isLoadingMore) {
            return
        }

        const controller = new AbortController()
        loadMoreController.current = controller
        const nextPage = page + 1
        const params = new URLSearchParams({
            page: String(nextPage),
            limit: String(PAGE_SIZE),
        })
        if (search.trim()) {
            params.set("search", search.trim())
        }

        setIsLoadingMore(true)
        setError("")
        try {
            const response = await fetch(
                `/api/data-lists/pharmacies?${params.toString()}`,
                {
                    cache: "no-store",
                    signal: controller.signal,
                },
            )
            const result: PharmacyListResponse = await response.json()

            if (!response.ok || !result.success) {
                throw new Error(result.message || "تعذر تحميل المزيد من الصيدليات.")
            }
            if (!Array.isArray(result.pharmacies) || !result.pagination) {
                throw new Error("استجابة الصيدليات غير صالحة.")
            }

            setPharmacies((current) => [...current, ...result.pharmacies])
            setPage(nextPage)
            setHasNextPage(result.pagination.hasNextPage)
        } catch (loadError) {
            if (!controller.signal.aborted) {
                setError(
                    loadError instanceof Error
                        ? loadError.message
                        : "تعذر تحميل المزيد من الصيدليات.",
                )
            }
        } finally {
            if (!controller.signal.aborted) {
                setIsLoadingMore(false)
            }
        }
    }

    return (
        <main className="flex min-h-screen flex-col gap-3 px-4 pb-8 pt-24" dir="rtl">
            <SearchPharmacy value={search} onChange={setSearch} />

            {isLoading ? (
                <p aria-live="polite" className="py-8 text-center text-grey">
                    جاري تحميل الصيدليات...
                </p>
            ) : error && pharmacies.length === 0 ? (
                <div className="flex flex-col items-center gap-3 py-8 text-center" role="alert">
                    <p className="text-error">{error}</p>
                    <button
                        className="rounded-xl bg-primary px-4 py-2 font-bold text-white"
                        onClick={() => setRefreshKey((current) => current + 1)}
                        type="button"
                    >
                        إعادة المحاولة
                    </button>
                </div>
            ) : pharmacies.length === 0 ? (
                <p className="py-8 text-center text-grey">
                    لا توجد صيدليات مطابقة لبحثك.
                </p>
            ) : (
                <>
                    <div className="flex flex-col gap-2.5">
                        {pharmacies.map((pharmacy) => (
                            <PharmacyCard key={pharmacy.id} pharmacy={pharmacy} />
                        ))}
                    </div>
                    {error && (
                        <p className="text-center text-sm text-error" role="alert">
                            {error}
                        </p>
                    )}
                    {hasNextPage && (
                        <button
                            className="mx-auto mt-2 rounded-xl bg-primary px-5 py-2.5 font-bold text-white disabled:opacity-60"
                            disabled={isLoadingMore}
                            onClick={() => void loadMore()}
                            type="button"
                        >
                            {isLoadingMore ? "جاري التحميل..." : "تحميل المزيد"}
                        </button>
                    )}
                </>
            )}
        </main>
    )
}
