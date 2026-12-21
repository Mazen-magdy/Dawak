'use client'

import { createContext, useContext, useState } from 'react'
import type { Dispatch, ReactNode, SetStateAction } from 'react'

export type DawakRequest = {
    id: number
    name: string | null
    image: string | null
    status: "completed" | "expired" | "pending"
    created_at: string
    responses: {
        status: boolean
    }[]
}

type PatientRequestsContextValue = {
    requests: DawakRequest[]
    setRequests: Dispatch<SetStateAction<DawakRequest[]>>
    accessToken: string
}

const PatientRequestsContext = createContext<PatientRequestsContextValue | undefined>(undefined)

export function PatientRequestsProvider({
    accessToken,
    children,
}: {
    accessToken: string
    children: ReactNode
}) {
    const [requests, setRequests] = useState<DawakRequest[]>([])

    return (
        <PatientRequestsContext.Provider value={{ requests, setRequests, accessToken }}>
            {children}
        </PatientRequestsContext.Provider>
    )
}

export function usePatientRequests() {
    const context = useContext(PatientRequestsContext)
    if (!context) {
        throw new Error('usePatientRequests must be used within PatientRequestsProvider')
    }

    return context
}
