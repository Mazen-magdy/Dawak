'use client'

import { useState } from "react"
import type { Dispatch, SetStateAction } from "react"
import type { PharmacyResponse } from "./types"

type FilterType = "الكل" | "متوفر" | "غير متاح"

export default function ResponsesHeader({
    responses,
    setFilteredresponses,
}: {
    responses: PharmacyResponse[]
    setFilteredresponses: Dispatch<SetStateAction<PharmacyResponse[]>>
}) {
    const [filterType, setFilterType] = useState<FilterType>("الكل")
    const allResponses = responses

    const filters: { type: FilterType; count: number }[] = [
        { type: "الكل", count: allResponses.length },
        {
            type: "متوفر",
            count: allResponses.filter(response => response.status).length,
        },
        {
            type: "غير متاح",
            count: allResponses.filter(response => !response.status).length,
        },
    ]

    function selectFilter(type: FilterType) {
        setFilterType(type)
        setFilteredresponses(
            type === "الكل"
                ? allResponses
                : allResponses.filter(response =>
                    type === "متوفر" ? response.status : !response.status
                )
        )
    }

    return (
        <header className="flex w-full flex-col items-start gap-3 text-primary !py-10" dir="rtl">
            <h1 className="text-right font-bold">
                ردود الصيدليات ({allResponses.length})
            </h1>
            <div className="flex flex-wrap flex-row gap-2">
                {filters.map(filter => (
                    <button
                        key={filter.type}
                        type="button"
                        aria-pressed={filterType === filter.type}
                        onClick={() => selectFilter(filter.type)}
                        className={`rounded-full border px-3 py-1 text-xs font-normal transition-colors ${
                            filterType === filter.type
                                ? "border-primary bg-primary text-white"
                                : "border-stroke bg-white text-grey"
                        }`}
                    >
                        {filter.type} ({filter.count})
                    </button>
                ))}
            </div>
        </header>
    )
}