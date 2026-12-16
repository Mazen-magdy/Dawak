"use client"

import Image from "next/image"
import { useState } from "react"
import settingsIcon from "@/app/Icons/settings.svg"
import type { PharmacySort } from "./types"

export default function SearchPharmacy({
    value,
    onChange,
    sort,
    onSortChange,
    isLocating,
}: {
    value: string
    onChange: (value: string) => void
    sort: PharmacySort
    onSortChange: (sort: PharmacySort) => void
    isLocating: boolean
}) {
    const [filtersOpen, setFiltersOpen] = useState(false)
    const sortOptions: { value: PharmacySort; label: string }[] = [
        { value: "nearest", label: "الأقرب" },
        { value: "latest", label: "الأحدث" },
        { value: "farthest", label: "الأبعد" },
        { value: "oldest", label: "الأقدم" },
    ]

    return (
        <div className="flex flex-col gap-2">
            <label
                className="flex h-12 items-center gap-2 rounded-xl border border-stroke bg-white px-3"
                dir="rtl"
                htmlFor="pharmacy-search"
            >
                <svg
                    aria-hidden="true"
                    className="h-4 w-4 shrink-0 text-grey"
                    fill="none"
                    viewBox="0 0 24 24"
                >
                    <circle
                        cx="10.8"
                        cy="10.8"
                        r="6.8"
                        stroke="currentColor"
                        strokeWidth="1.8"
                    />
                    <path
                        d="m16 16 4.2 4.2"
                        stroke="currentColor"
                        strokeLinecap="round"
                        strokeWidth="1.8"
                    />
                </svg>
                <input
                    autoComplete="off"
                    className="h-full min-w-0 flex-1 bg-transparent text-right text-sm text-primary outline-none placeholder:text-grey"
                    id="pharmacy-search"
                    onChange={(event) => onChange(event.target.value)}
                    placeholder="البحث"
                    type="search"
                    value={value}
                />
            </label>
            <div className="flex flex-col items-start gap-2" dir="rtl">
                <button
                    aria-expanded={filtersOpen}
                    aria-controls="pharmacy-sort-options"
                    className="flex items-center gap-2 rounded-lg px-2 py-1 text-sm font-medium text-primary transition hover:bg-state-color-blue"
                    onClick={() => setFiltersOpen((open) => !open)}
                    type="button"
                >
                    <Image
                        alt=""
                        aria-hidden="true"
                        className="h-5 w-5"
                        height={20}
                        src={settingsIcon}
                        width={20}
                    />
                    {isLocating ? "جارٍ تحديد موقعك..." : "التصفية والترتيب"}
                </button>
                {filtersOpen && (
                    <div
                        className="grid w-full grid-cols-2 gap-2 rounded-xl border border-stroke bg-white p-3 sm:w-auto"
                        id="pharmacy-sort-options"
                        role="group"
                        aria-label="ترتيب الصيدليات"
                    >
                        {sortOptions.map((option) => {
                            const requiresLocation =
                                option.value === "nearest" || option.value === "farthest"

                            return (
                                <button
                                    aria-pressed={sort === option.value}
                                    className={`rounded-lg px-4 py-2 text-sm font-medium transition disabled:cursor-wait disabled:opacity-60 ${
                                        sort === option.value
                                            ? "bg-primary text-white"
                                            : "bg-background text-primary hover:bg-state-color-blue"
                                    }`}
                                    disabled={isLocating && requiresLocation}
                                    key={option.value}
                                    onClick={() => {
                                        onSortChange(option.value)
                                        setFiltersOpen(false)
                                    }}
                                    type="button"
                                >
                                    {option.label}
                                </button>
                            )
                        })}
                    </div>
                )}
            </div>
        </div>
    )
}
