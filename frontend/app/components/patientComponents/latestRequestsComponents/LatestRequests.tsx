'use client'

import { useCallback, useEffect, useState } from 'react'
import CreateRequest from '../createRequest/CreateRequest'
import RequestsHeader from "./RequestsHeader"
import RequestsCard from "./RequestsCard"
import EmptyRequests from './EmptyRequests'
import { usePatientRequests, type DawakRequest } from '@/app/patient/context'
import usePatientResponseSocket from '../usePatientResponseSocket'

type LatestRequestsProps = {
    view: "home" | "all"
}

type RequestsPagination = {
    page: number
    limit: number
    total: number
    totalPages: number
    hasNextPage: boolean
    hasPreviousPage: boolean
}

type RequestsApiResult = {
    success: boolean
    message?: string
    requests: DawakRequest[]
    pagination?: RequestsPagination
}

type RequestsApiResponse = {
    status: boolean
    message?: string
    result?: RequestsApiResult
}

export default function LatestRequests({ view }: LatestRequestsProps) {
    const { requests, setRequests, accessToken } = usePatientRequests()
    const [isLoading, setIsLoading] = useState(true)
    const [error, setError] = useState('')
    const [isCreateRequestOpen, setIsCreateRequestOpen] = useState(false)
    const [refreshKey, setRefreshKey] = useState(0)
    const [page, setPage] = useState(1)
    const [pagination, setPagination] = useState<RequestsPagination | null>(null)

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
                        today: view === "home",
                        page: view === "home" ? 1 : page,
                        limit: 10,
                    }),
                    signal: controller.signal,
                })
                const result = await res.json() as RequestsApiResponse
                if (!res.ok || !result.status) {
                    throw new Error(result.message || 'تعذر تحميل طلباتك.')
                }
                if (!result.result?.success) {
                    throw new Error(result.result?.message || 'تعذر تحميل طلباتك.')
                }
                if (!Array.isArray(result.result.requests)) {
                    throw new Error('تعذر تحميل طلباتك.')
                }
                if (view === "all" && !result.result.pagination) {
                    throw new Error('تعذر تحميل بيانات صفحات الطلبات.')
                }
                console.log(result.result.requests);
                
                setRequests(result.result.requests)
                setPagination(result.result.pagination ?? null)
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
    }, [page, refreshKey, setRequests, view])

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
            <div className="flex flex-col gap-4">
                {view === "all" && <RequestsHeader view={view} />}
                <EmptyRequests onCreateRequest={() => setIsCreateRequestOpen(true)} />
                {isCreateRequestOpen && (
                    <CreateRequest
                        setRequest={setIsCreateRequestOpen}
                        token={accessToken}
                    />
                )}
            </div>
        )
    }

    return (
        <div className="flex flex-col gap-4">
            <RequestsHeader view={view} />
            {requests.map((request) => {
                const date = new Date(request.created_at)
                const dateParts = Number.isNaN(date.getTime())
                    ? { day: '—', month: '', year: '', hour: '', minute: '', second: '' }
                    : {
                        second : new Intl.DateTimeFormat('ar-EG', { second: '2-digit' }).format(date),
                        minute : new Intl.DateTimeFormat('ar-EG', { minute: '2-digit' }).format(date),
                        hour : new Intl.DateTimeFormat('ar-EG', { hour: '2-digit' }).format(date),
                        day: new Intl.DateTimeFormat('ar-EG', { day: 'numeric' }).format(date),
                        month: new Intl.DateTimeFormat('ar-EG', { month: 'long' }).format(date),
                        year: new Intl.DateTimeFormat('ar-EG', { year: 'numeric' }).format(date),
                    }

                return (
                    <RequestsCard
                        key={request.id}
                        id={String(request.id)}
                        name={request.name?.trim() || 'طلب بصورة روشتة'}
                        date_second={dateParts.second}
                        date_minute={dateParts.minute}
                        date_hour={dateParts.hour}
                        date_day={dateParts.day}
                        date_month={dateParts.month}
                        date_year={dateParts.year}
                        status={request.status}
                        accepted={request.responses.filter((response) => response.status).length}
                        rejected={request.responses.filter((response) => !response.status).length}
                    />
                )
            })}
            {view === "all" && pagination && pagination.totalPages > 1 && (
                <nav
                    aria-label="صفحات الطلبات"
                    className="flex items-center justify-center gap-4 pt-2"
                    dir="rtl"
                >
                    <button
                        className="rounded-xl border border-stroke px-4 py-2 text-primary transition hover:bg-state-color-blue disabled:cursor-not-allowed disabled:opacity-50"
                        disabled={!pagination.hasPreviousPage || isLoading}
                        onClick={() => setPage((current) => Math.max(1, current - 1))}
                        type="button"
                    >
                        السابق
                    </button>
                    <span aria-live="polite" className="text-sm text-grey">
                        صفحة {page} من {pagination.totalPages}
                    </span>
                    <button
                        className="rounded-xl border border-stroke px-4 py-2 text-primary transition hover:bg-state-color-blue disabled:cursor-not-allowed disabled:opacity-50"
                        disabled={!pagination.hasNextPage || isLoading}
                        onClick={() => setPage((current) => current + 1)}
                        type="button"
                    >
                        التالي
                    </button>
                </nav>
            )}
        </div>
    )
}