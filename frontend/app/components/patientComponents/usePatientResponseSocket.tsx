'use client'

import { useEffect } from 'react'
import { toast } from 'react-toastify'
import { io } from 'socket.io-client'
import { usePatientRequests } from '@/app/patient/context'
import { notifyBrowser } from '../generalComponents/browserNotifications'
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

export default function usePatientResponseSocket() {
    const { accessToken } = usePatientRequests()
    const serverUrl = process.env.NEXT_PUBLIC_API_URL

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
            notifyBrowser({
                title: 'رد جديد على طلبك',
                body: `أرسلت ${pharmacyName} ردًا على طلبك.`,
                ...(payload.id === undefined
                    ? {}
                    : { tag: `new-response-${payload.id}` }),
            })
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
}
