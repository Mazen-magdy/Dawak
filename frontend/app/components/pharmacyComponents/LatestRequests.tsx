'use client'

import { useCallback, useEffect, useState } from 'react'
import { toast } from 'react-toastify'
import { io } from 'socket.io-client'

import RequestsCard from './RequestsCard'
import RequestsHeader from './RequestsHeader'
import { useConnectionContext } from '../../pharmacy/context'
import { notifyBrowser } from '../generalComponents/browserNotifications'

type IncomingRequest = {
    id: string | number
    name?: string | null
    image?: string | null
    status : "completed" | "expired" | "pending"
    created_at: string
    has_responded?: boolean
    unavailable?: boolean
}

type LatestRequestsProps = {
    accessToken: string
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

type RequestSort = "latest" | "oldest"
type ResponseFilter = "all" | "responded" | "notresponded"

type RequestsResponse = {
    status: boolean
    message?: string
    result?: {
        success: boolean
        message?: string
        requests: IncomingRequest[]
        pagination: RequestsPagination
    }
}

export type ConnectionState = 'connecting' | 'connected' | 'disconnected' | 'error'

function isIncomingRequest(payload: unknown): payload is IncomingRequest {
    if (typeof payload !== 'object' || payload === null) {
        return false
    }

    return (
        'id' in payload &&
        (typeof payload.id === 'string' ||
            (typeof payload.id === 'number' && Number.isFinite(payload.id))) &&
        'created_at' in payload &&
        typeof payload.created_at === 'string' &&
        (!('name' in payload) || payload.name === null || typeof payload.name === 'string') &&
        (!('image' in payload) || payload.image === null || typeof payload.image === 'string') &&
        (!('has_responded' in payload) || typeof payload.has_responded === 'boolean') &&
        (!('unavailable' in payload) || typeof payload.unavailable === 'boolean')
    )
}

function mergeRequests(incoming: IncomingRequest[], current: IncomingRequest[]): IncomingRequest[] {
    const seenIds = new Set<string>()
    return [...incoming, ...current].filter((request) => {
        const id = String(request.id)
        if (seenIds.has(id)) {
            return false
        }
        seenIds.add(id)
        return true
    })
}

function getDateParts(value: string) {
    const date = new Date(value)
    return {
        second : new Intl.DateTimeFormat('ar-EG', { second: '2-digit' }).format(date),
        minute : new Intl.DateTimeFormat('ar-EG', { minute: '2-digit' }).format(date),
        hour : new Intl.DateTimeFormat('ar-EG', { hour: '2-digit' }).format(date),
        day: new Intl.DateTimeFormat('ar-EG', { day: 'numeric' }).format(date),
        month: new Intl.DateTimeFormat('ar-EG', { month: 'long' }).format(date),
        year: new Intl.DateTimeFormat('ar-EG', { year: 'numeric' }).format(date),
    }   
}

export default function LatestRequests({ accessToken, view }: LatestRequestsProps) {
    const serverUrl = process.env.NEXT_PUBLIC_API_URL
    const [incomingRequests, setIncomingRequests] = useState<IncomingRequest[]>([])
    const [isLoading, setIsLoading] = useState(true)
    const [error, setError] = useState('')
    const [refreshKey, setRefreshKey] = useState(0)
    const [page, setPage] = useState(1)
    const [pagination, setPagination] = useState<RequestsPagination | null>(null)
    const [markingUnavailableId, setMarkingUnavailableId] = useState<string | null>(null)
    const [sortBy, setSortBy] = useState<RequestSort>("latest")
    const [responseFilter, setResponseFilter] = useState<ResponseFilter>("all")
    const { connectionState, setConnectionState } = useConnectionContext()

    useEffect(() => {
        const controller = new AbortController()
        const seenRequestIds = new Set<string>()
        const requestPage = view === "home" ? 1 : page

        async function loadRequests() {
            setIsLoading(true)
            setError('')
            try {
                const params = new URLSearchParams({
                    page: String(requestPage),
                    limit: "10",
                })
                if (view === "home") {
                    params.set("today", "true")
                } else {
                    params.set("sort", sortBy)
                    params.set("responseStatus", responseFilter)
                }

                const response = await fetch(`/api/pharmacy/getRequests?${params}`, {
                    cache: 'no-store',
                    signal: controller.signal,
                })
                const result = await response.json() as RequestsResponse

                if (!response.ok || !result.status || !result.result?.success) {
                    throw new Error(
                        result.result?.message || result.message || 'تعذر تحميل الطلبات.',
                    )
                }
                if (
                    !Array.isArray(result.result.requests) ||
                    !result.result.pagination
                ) {
                    throw new Error('استجابة الطلبات غير صالحة.')
                }

                const requests = result.result.requests.filter((request) =>
                    isIncomingRequest(request) && !Number.isNaN(Date.parse(request.created_at)),
                )
                requests.forEach((request) => seenRequestIds.add(String(request.id)))
                setIncomingRequests(requests)
                setPagination(result.result.pagination)
            } catch (loadError) {
                if (!controller.signal.aborted) {
                    setError(loadError instanceof Error ? loadError.message : 'تعذر تحميل الطلبات.')
                }
            } finally {
                if (!controller.signal.aborted) {
                    setIsLoading(false)
                }
            }
        }

        void loadRequests()

        if (!serverUrl) {
            console.error('NEXT_PUBLIC_API_URL is not configured; pharmacy socket cannot connect.')
            setConnectionState('error')
            return () => controller.abort()
        }

        const socket = io(serverUrl, {
            auth: { token: accessToken },
            withCredentials: true,
        })

        const handleNewRequest = (payload: unknown) => {
            if (!isIncomingRequest(payload) || Number.isNaN(Date.parse(payload.created_at))) {
                console.error('Received an invalid new_request socket payload.')
                return
            }

            const requestId = String(payload.id)
            if (seenRequestIds.has(requestId)) {
                return
            }

            seenRequestIds.add(requestId)
            setPagination((current) => {
                if (!current) return current

                const total = current.total + 1
                const totalPages = Math.ceil(total / current.limit)
                return {
                    ...current,
                    total,
                    totalPages,
                    hasNextPage: current.page < totalPages,
                }
            })
            if (requestPage === 1) {
                setIncomingRequests((current) => mergeRequests([payload], current))
            }
            const requestName = payload.name?.trim() || 'طلب بصورة روشتة'
            toast.info(`طلب جديد: ${requestName}`)
            notifyBrowser({
                title: 'طلب جديد في دواك',
                body: `وصل طلب جديد: ${requestName}`,
                tag: `new-request-${requestId}`,
            })
        }

        socket.on('connect', () => setConnectionState('connected'))
        socket.on('disconnect', () => setConnectionState('disconnected'))
        socket.on('connect_error', (connectError) => {
            console.error(`Pharmacy socket connection failed: ${connectError.message}`)
            setConnectionState('error')
        })
        socket.on('new_request', handleNewRequest)

        return () => {
            controller.abort()
            socket.off('new_request', handleNewRequest)
            socket.disconnect()
        }
    }, [accessToken, page, refreshKey, responseFilter, serverUrl, setConnectionState, sortBy, view])

    const retryLoadingRequests = useCallback(() => {
        setRefreshKey((current) => current + 1)
    }, [])

    const handleRequestResponded = useCallback((requestId: string | number, unavailable: boolean) => {
        const normalizedRequestId = String(requestId)
        if (view === 'home') {
            setIncomingRequests((current) =>
                current.filter((request) => String(request.id) !== normalizedRequestId),
            )
        } else {
            setIncomingRequests((current) =>
                current.map((request) =>
                    String(request.id) === normalizedRequestId
                        ? { ...request, has_responded: true, unavailable }
                        : request,
                ),
            )
        }
        setRefreshKey((current) => current + 1)
    }, [view])

    const markUnavailable = useCallback(async (requestId: string | number) => {
        if (markingUnavailableId !== null) {
            return
        }

        const confirmed = window.confirm(
            "هل أنت متأكد من تسجيل هذا الطلب كغير متاح؟ لا يمكن التراجع عن هذا الإجراء.",
        )
        if (!confirmed) {
            return
        }

        const normalizedRequestId = String(requestId)
        setMarkingUnavailableId(normalizedRequestId)
        try {
            const response = await fetch('/api/pharmacy/createResponse', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    request_id: requestId,
                    price: 0,
                    amount: 1,
                    status: false,
                }),
            })
            const result = await response.json() as { success?: boolean; message?: string }
            if (!response.ok || !result.success) {
                throw new Error(result.message || 'تعذر تسجيل الطلب كغير متاح.')
            }

            handleRequestResponded(requestId, true)
            toast.success('تم تسجيل الطلب كغير متاح.')
        } catch (error) {
            const message = error instanceof Error ? error.message : 'تعذر تسجيل الطلب كغير متاح.'
            toast.error(message)
            console.error('Mark pharmacy request unavailable failed:', error)
        } finally {
            setMarkingUnavailableId(null)
        }
    }, [handleRequestResponded, markingUnavailableId])

    const connectionLabel = {
        connecting: 'جاري الاتصال',
        connected: 'متصل مباشرة',
        disconnected: 'انقطع الاتصال',
        error: 'تعذر الاتصال',
    }[connectionState]

    const connectionColor = {
        connecting: 'bg-grey',
        connected: 'bg-accent-3',
        disconnected: 'bg-error',
        error: 'bg-error',
    }[connectionState]

    return (
        <div className="flex flex-col gap-4">
            <RequestsHeader view={view} />
            <div aria-live="polite" className="flex items-center justify-end gap-2 text-sm text-grey">
                <span className={`h-2.5 w-2.5 rounded-full ${connectionColor}`} />
                {connectionLabel}
            </div>

            {view === "all" && (
                <div className="flex flex-wrap items-center justify-end gap-3" dir="rtl">
                    <label className="flex items-center gap-2 text-sm text-primary">
                        الترتيب:
                        <select
                            className="rounded-xl border border-stroke bg-white px-3 py-2"
                            onChange={(event) => {
                                if (event.target.value === "latest" || event.target.value === "oldest") {
                                    setSortBy(event.target.value)
                                }
                                setPage(1)
                            }}
                            value={sortBy}
                        >
                            <option value="latest">الأحدث</option>
                            <option value="oldest">الأقدم</option>
                        </select>
                    </label>
                    <label className="flex items-center gap-2 text-sm text-primary">
                        حالة الرد:
                        <select
                            className="rounded-xl border border-stroke bg-white px-3 py-2"
                            onChange={(event) => {
                                const value = event.target.value
                                if (value === "all" || value === "responded" || value === "notresponded") {
                                    setResponseFilter(value)
                                }
                                setPage(1)
                            }}
                            value={responseFilter}
                        >
                            <option value="all">الكل</option>
                            <option value="responded">تم الرد</option>
                            <option value="notresponded">لم يتم الرد</option>
                        </select>
                    </label>
                </div>
            )}

            {isLoading && (
                <p aria-live="polite" className="py-6 text-center text-grey" dir="rtl">
                    جاري تحميل الطلبات...
                </p>
            )}
            {error && (
                <div aria-live="polite" className="flex flex-col items-center gap-3 py-6 text-center" dir="rtl" role="alert">
                    <p className="text-error">{error}</p>
                    <button
                        className="rounded-xl bg-primary px-5 py-3 font-bold text-white"
                        onClick={retryLoadingRequests}
                        type="button"
                    >
                        إعادة المحاولة
                    </button>
                </div>
            )}
            {!isLoading && !error && incomingRequests.map((request, index) => {
                const date = getDateParts(request.created_at)
                return (
                    <RequestsCard
                        request_id={request.id}
                        key={request.id}
                        name={request.name?.trim() || 'طلب بصورة روشتة'}
                        date_second={date.second}
                        date_minute={date.minute}
                        date_hour={date.hour}
                        date_day={date.day}
                        date_month={date.month}
                        date_year={date.year}
                        status={request.status}
                        available={request.has_responded === true && request.unavailable !== true}
                        latest={index === 0}
                        image={request.image}
                        hasResponded={request.has_responded === true}
                        unavailable={request.unavailable}
                        markingUnavailable={markingUnavailableId === String(request.id)}
                        onMarkUnavailable={markUnavailable}
                        onResponded={(requestId) => handleRequestResponded(requestId, false)}
                    />
                )
            })}
            {!isLoading && !error && incomingRequests.length === 0 && (
                <p className="py-6 text-center text-grey" dir="rtl">
                    {view === "home"
                        ? "لا توجد طلبات جديدة اليوم."
                        : responseFilter === "all"
                            ? "لا توجد طلبات متاحة حاليًا."
                            : "لا توجد طلبات مطابقة للفلاتر المحددة."}
                </p>
            )}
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