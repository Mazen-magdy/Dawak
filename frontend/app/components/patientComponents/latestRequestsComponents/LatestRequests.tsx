'use client'

import { useCallback, useEffect, useState } from 'react'
import CreateRequest from '../createRequest/CreateRequest'
import RequestsHeader from "./RequestsHeader"
import RequestsCard from "./RequestsCard"
import EmptyRequests from './EmptyRequests'
import { usePatientRequests, type DawakRequest } from '@/app/patient/context'
import usePatientResponseSocket from '../usePatientResponseSocket'

export default function LatestRequests() {
    const { requests, setRequests, accessToken } = usePatientRequests()
    const [isLoading, setIsLoading] = useState(true)
    const [error, setError] = useState('')
    const [isCreateRequestOpen, setIsCreateRequestOpen] = useState(false)
    const [refreshKey, setRefreshKey] = useState(0)

    usePatientResponseSocket()

    useEffect(() => {
        const controller = new AbortController()

        async function loadRequests() {
            setIsLoading(true)
            setError('')
            try {
                const res = await fetch('/api/requests/getRequests',{
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json',
                    },
                    body: JSON.stringify({
                        today: true,
                        page: 1,
                        limit: 10,
                    }),
                    signal: controller.signal,
                })
                const result = await res.json() as {
                    status: boolean
                    message?: string
                    result?: {
                        requests: DawakRequest[]
                    }
                }
                if (!res.ok || !result.status) {
                    throw new Error(result.message || 'تعذر تحميل طلباتك.')
                }
                if (!result.result) {
                    throw new Error('تعذر تحميل طلباتك.')
                }
                console.log(result.result.requests)
                setRequests(result.result.requests)
            } catch (loadError) {
                if (!controller.signal.aborted) {
                    setError(loadError instanceof Error ? loadError.message : 'تعذر تحميل طلباتك.')
                }
            } finally {
                if (!controller.signal.aborted) {
                    setIsLoading(false)
                }
            }
        }

        void loadRequests()
        return () => controller.abort()
    }, [refreshKey, setRequests])

    const refreshRequests = useCallback(() => {
        setRefreshKey((current) => current + 1)
    }, [])

    if (isLoading) {
        return <p aria-live="polite" className="py-8 text-center text-grey" dir="rtl">جاري تحميل طلباتك...</p>
    }

    if (error) {
        return (
            <div aria-live="polite" className="flex flex-col items-center gap-3 py-8 text-center" dir="rtl" role="alert">
                <p className="text-error">{error}</p>
                <button
                    className="rounded-xl bg-primary px-5 py-3 font-bold text-white"
                    onClick={refreshRequests}
                    type="button"
                >
                    إعادة المحاولة
                </button>
            </div>
        )
    }

    if (requests.length === 0) {
        return (
            <>
                <EmptyRequests onCreateRequest={() => setIsCreateRequestOpen(true)} />
                {isCreateRequestOpen && (
                    <CreateRequest
                        setRequest={setIsCreateRequestOpen}
                        token={accessToken}
                    />
                )}
            </>
        )
    }

    return (
        <div className="flex flex-col gap-4">
            <RequestsHeader />
            {requests.map((request) => {
                const date = new Date(request.created_at)
                const dateParts = Number.isNaN(date.getTime())
                    ? { day: '—', month: '', year: '' }
                    : {
                        day: new Intl.DateTimeFormat('ar-EG', { day: 'numeric' }).format(date),
                        month: new Intl.DateTimeFormat('ar-EG', { month: 'long' }).format(date),
                        year: new Intl.DateTimeFormat('ar-EG', { year: 'numeric' }).format(date),
                    }

                return (
                    <RequestsCard
                        key={request.id}
                        id={String(request.id)}
                        name={request.name?.trim() || 'طلب بصورة روشتة'}
                        date_day={dateParts.day}
                        date_month={dateParts.month}
                        date_year={dateParts.year}
                        status={request.status === 'pending'}
                        accepted={request.responses.filter((response) => response.status).length}
                        rejected={request.responses.filter((response) => !response.status).length}
                    />
                )
            })}
        </div>
    )
}