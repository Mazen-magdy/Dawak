'use client'

import { useState } from "react"
import type { Dispatch, SetStateAction } from "react"
import type { PharmacyResponse } from "../types"

type FilterType = "الكل" | "متوفر" | "غير متاح"

export default function VisitedPharmaciesHeader({
    visited_pharmacies,
}: {
    visited_pharmacies: Array<unknown>
}) {

    return (
        <header className="flex w-full flex-col items-start gap-3 text-primary !py-10" dir="rtl">
            <h1 className="text-right font-bold">
                تم الإرسال الى:  ({visited_pharmacies.length})
            </h1>
        </header>
    )
}