'use client'

import { useCallback, useEffect, useState } from 'react'
import { toast } from 'react-toastify'
import { io } from 'socket.io-client'

import RequestsCard from './RequestsCard'
import RequestsHeader from './RequestsHeader'
import { useConnectionContext } from '../../pharmacy/context'

type IncomingRequest = {
    id: string | number
    name?: string | null
    image?: string | null
    created_at: string
}

type LatestRequestsProps = {
    accessToken: string
}

type RequestsResponse = {
    status: boolean
    message?: string
    result?: {
        requests: IncomingRequest[]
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
        (!('image' in payload) || payload.image === null || typeof payload.image === 'string')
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
        day: new Intl.DateTimeFormat('ar-EG', { day: 'numeric' }).format(date),
        month: new Intl.DateTimeFormat('ar-EG', { month: 'long' }).format(date),
        year: new Intl.DateTimeFormat('ar-EG', { year: 'numeric' }).format(date),
    }
}

export default function LatestRequests({ accessToken }: LatestRequestsProps) {
    const serverUrl = process.env.NEXT_PUBLIC_API_URL
    const [incomingRequests, setIncomingRequests] = useState<IncomingRequest[]>([])
    const [isLoading, setIsLoading] = useState(true)
    const [error, setError] = useState('')
    const [refreshKey, setRefreshKey] = useState(0)
    const { connectionState, setConnectionState } = useConnectionContext()

    useEffect(() => {
        const controller = new AbortController()
        const seenRequestIds = new Set<string>()

        async function loadRequests() {
            setIsLoading(true)
            setError('')
            try {
                const response = await fetch('/api/pharmacy/getRequests?page=1&limit=10', {
                    cache: 'no-store',
                    signal: controller.signal,
                })
                const result = await response.json() as RequestsResponse

                if (!response.ok || !result.status || !result.result) {
                    throw new Error(result.message || 'تعذر تحميل الطلبات.')
                }

                const requests = result.result.requests.filter((request) =>
                    isIncomingRequest(request) && !Number.isNaN(Date.parse(request.created_at)),
                )
                requests.forEach((request) => seenRequestIds.add(String(request.id)))
                setIncomingRequests((current) => mergeRequests(requests, current))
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
            setIncomingRequests((current) => mergeRequests([payload], current))
            toast.info(`طلب جديد: ${payload.name?.trim() || 'طلب بصورة روشتة'}`)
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
    }, [accessToken, refreshKey, serverUrl, setConnectionState])

    const retryLoadingRequests = useCallback(() => {
        setRefreshKey((current) => current + 1)
    }, [])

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
            <RequestsHeader />
            <div aria-live="polite" className="flex items-center justify-end gap-2 text-sm text-grey">
                <span className={`h-2.5 w-2.5 rounded-full ${connectionColor}`} />
                {connectionLabel}
            </div>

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
                        date_day={date.day}
                        date_month={date.month}
                        date_year={date.year}
                        status={true}
                        available={false}
                        latest={index === 0}
                        image={request.image}
                    />
                )
            })}
            {!isLoading && !error && incomingRequests.length === 0 && (
                <p className="py-6 text-center text-grey" dir="rtl">
                    لا توجد طلبات متاحة حاليًا.
                </p>
            )}
        </div>
    )
}