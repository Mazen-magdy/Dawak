'use client'

import { useEffect, useState, useContext } from 'react'
import { io } from 'socket.io-client'

import RequestsCard from './RequestsCard'
import RequestsHeader from './RequestsHeader'
import {useConnectionContext} from "../../pharmacy/context";
type IncomingRequest = {
    id: string
    name?: string | null
    image?: string | null
    created_at: string
}

type LatestRequestsProps = {
    accessToken: string
}

export type ConnectionState = 'connecting' | 'connected' | 'disconnected' | 'error'

function isIncomingRequest(payload: unknown): payload is IncomingRequest {
    if (typeof payload !== 'object' || payload === null) {
        return false
    }

    return (
        'id' in payload &&
        typeof payload.id === 'string' &&
        'created_at' in payload &&
        typeof payload.created_at === 'string' &&
        (!('name' in payload) || payload.name === null || typeof payload.name === 'string') &&
        (!('image' in payload) || payload.image === null || typeof payload.image === 'string')
    )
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
    // const [connectionState, setConnectionState] = useState<ConnectionState>(
    //     serverUrl ? 'connecting' : 'error',
    // )
    const {connectionState, setConnectionState} = useConnectionContext();
    useEffect(() => {
        if (!serverUrl) {
            console.error('NEXT_PUBLIC_API_URL is not configured; pharmacy socket cannot connect.')
            return
        }

        const socket = io(serverUrl, {
            auth: { token: accessToken },
            withCredentials: true,
        })

        const handleNewRequest = (payload: unknown) => {
            console.log("new Request", payload);
            if (!isIncomingRequest(payload) || Number.isNaN(Date.parse(payload.created_at))) {
                console.error('Received an invalid new_request socket payload.')
                return
            }
            setIncomingRequests((current) =>
                current.some((request) => request.id === payload.id)
                    ? current
                    : [payload, ...current],
            )
        }

        socket.on('connect', () => setConnectionState('connected'))
        socket.on('disconnect', () => setConnectionState('disconnected'))
        socket.on('connect_error', (error) => {
            console.error(`Pharmacy socket connection failed: ${error.message}`)
            setConnectionState('error')
        })
        socket.on('new_request', handleNewRequest)

        return () => {
            socket.off('new_request', handleNewRequest)
            socket.disconnect()
        }
    }, [accessToken, serverUrl])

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

            {incomingRequests.map((request, index) => {
                const date = getDateParts(request.created_at)
                return (
                    <RequestsCard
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

            <RequestsCard name="بنادول" date_day="21" date_month="November" date_year="2026" status={false} available={false} latest={incomingRequests.length === 0} />
            <RequestsCard name="بنادول" date_day="21" date_month="November" date_year="2026" status={true} available={true} latest={false} />
            <RequestsCard name="بنادول" date_day="21" date_month="November" date_year="2026" status={true} available={true} latest={false} />
            <RequestsCard name="بنادول" date_day="21" date_month="November" date_year="2026" status={true} available={true} latest={false} />
            <RequestsCard name="بنادول" date_day="21" date_month="November" date_year="2026" status={true} available={true} latest={false} />
        </div>
    )
}