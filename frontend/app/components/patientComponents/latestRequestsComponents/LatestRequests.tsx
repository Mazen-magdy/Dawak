'use client'

import { useCallback, useEffect, useState } from 'react'
import { toast } from 'react-toastify'
import { io } from 'socket.io-client'
import CreateRequest from '../createRequest/CreateRequest'
import RequestsHeader from "./RequestsHeader"
import RequestsCard from "./RequestsCard"
import EmptyRequests from './EmptyRequests'
import { usePatientRequests, type DawakRequest } from '@/app/patient/context'
import ResponseNotification from './ResponseNotification'

type NewResponsePayload = {
    id?: string | number
    request_id: string | number
    pharmacy?: {
        name?: string | null
    } | null
}

function isIdentifier(value: unknown): value is string | number {
    return (
        typeof value === 'string' ||
        (typeof value === 'number' && Number.isFinite(value))
    )
}

function isNewResponsePayload(payload: unknown): payload is NewResponsePayload {
    if (
        typeof payload !== 'object' ||
        payload === null ||
        !('request_id' in payload) ||
        !isIdentifier(payload.request_id)
    ) {
        return false
    }

    if ('id' in payload && payload.id !== undefined && !isIdentifier(payload.id)) {
        return false
    }

    if (
        'pharmacy' in payload &&
        payload.pharmacy !== undefined &&
        payload.pharmacy !== null
    ) {
        if (
            typeof payload.pharmacy !== 'object' ||
            !('name' in payload.pharmacy) ||
            (payload.pharmacy.name !== undefined &&
                payload.pharmacy.name !== null &&
                typeof payload.pharmacy.name !== 'string')
        ) {
            return false
        }
    }

    return true
}

export default function LatestRequests() {
    const { requests, setRequests, accessToken } = usePatientRequests()
    const serverUrl = process.env.NEXT_PUBLIC_API_URL
    const [isLoading, setIsLoading] = useState(true)
    const [error, setError] = useState('')
    const [isCreateRequestOpen, setIsCreateRequestOpen] = useState(false)
    const [refreshKey, setRefreshKey] = useState(0)

    useEffect(() => {
        if (!accessToken) {
            return
        }

        if (!serverUrl) {
            console.error('NEXT_PUBLIC_API_URL is not configured; patient socket cannot connect.')
            return
        }

        const socket = io(serverUrl, {
            auth: { token: accessToken },
            withCredentials: true,
        })

        const handleNewResponse = (payload: unknown) => {
            if (!isNewResponsePayload(payload)) {
                console.error('Received an invalid new_response socket payload.')
                return
            }

            const pharmacyName = payload.pharmacy?.name?.trim() || 'صيدلية'
            toast.info(
                <ResponseNotification
                    requestId={payload.request_id}
                    pharmacyName={pharmacyName}
                />,
                {
                    autoClose: 10000,
                    ...(payload.id === undefined
                        ? {}
                        : { toastId: `new-response-${payload.id}` }),
                },
            )
        }

        socket.on('connect_error', (connectError) => {
            console.error(`Patient socket connection failed: ${connectError.message}`)
        })
        socket.on('new_response', handleNewResponse)

        return () => {
            socket.off('new_response', handleNewResponse)
            socket.disconnect()
        }
    }, [accessToken, serverUrl])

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