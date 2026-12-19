'use client'
import { useState } from "react"
import ResponsesHeader from "./ResponsesHeader"
import ResponsesList from "./ResponsesList"
import type { PharmacyResponse } from "./types"

export default function Responses({
    responses,
    requestStatus
}: {
    responses: PharmacyResponse[]
    requestStatus : "completed" | "expired" | "pending"
}) {
    const [allResponses] = useState(responses)
    const [filteredResponses, setFilteredResponses] = useState(responses)

    return (
        <>
            <ResponsesHeader
                responses={allResponses}
                setFilteredresponses={setFilteredResponses}
            />
            <ResponsesList responses={filteredResponses}
                requestStatus={requestStatus}
            />
        </>
    )
}