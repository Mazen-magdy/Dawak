'use client'

import Image from "next/image"
import Link from "next/link"
import { useParams } from "next/navigation"
import { Suspense, useEffect, useState } from "react"
import back from "@/app/Icons/patient/request/Back.svg"
import Loader from "@/app/components/Loader"
import Header from "@/app/components/patientComponents/request/Header"
import Responses from "@/app/components/patientComponents/request/Responses"
import usePatientResponseSocket from "@/app/components/patientComponents/usePatientResponseSocket"
import type { PharmacyResponse } from "@/app/components/patientComponents/request/types"
import { usePatientRequests } from "../../context"
import VisitedPharmacies from "@/app/components/patientComponents/request/VisitedPharmacies"
import type { PharmacyData } from "@/app/components/generalComponents/pharmacyDirectory/types"


export type RequestDetails = {
    id: number
    name: string | null
    image: string | null
    status : "completed" | "expired" | "pending" 
    created_at: string
    patient_id: string
    visited_pharmacies: PharmacyData[]
    responses: PharmacyResponse[]
}

type RequestDetailsResponse = {
    data?: RequestDetails
}

export default function RequestPage() {
    return (
        <Suspense fallback={<Loader width="w-[100vw]" height="h-[100vh]" theme="light" />}>
            <RequestContent />
        </Suspense>
    )
}

function RequestContent() {
    const { id } = useParams<{ id: string }>()
    const { accessToken } = usePatientRequests()
    usePatientResponseSocket()
    const [request, setRequest] = useState<RequestDetails | null>(null)
    const [error, setError] = useState("")

    useEffect(() => {
        let cancelled = false

        async function loadRequest() {
            try {
                const response = await fetch(`/api/patient/request/${encodeURIComponent(id)}`, {
                    method: "POST",
                    headers: {
                        Authorization: `Bearer ${accessToken}`,
                    },
                })

                if (!response.ok) {
                    throw new Error(`Failed to load request (HTTP ${response.status})`)
                }

                const result: RequestDetailsResponse = await response.json()
                if (!result.data) {
                    throw new Error("Request data was not returned")
                }
                console.log(result.data);
                
                if (!cancelled) {
                    setRequest(result.data)
                }
            } catch (loadError) {
                if (!cancelled) {
                    setError(
                        loadError instanceof Error
                            ? loadError.message
                            : "Failed to load request"
                    )
                }
            }
        }

        void loadRequest()

        return () => {
            cancelled = true
        }
    }, [accessToken, id])

    if (error) {
        return <p className="pt-25 px-5 text-right">{error}</p>
    }

    if (!request) {
        return <Loader width="w-[100vw]" height="h-[100vh]" theme="light" />
    }

    return (
        <div className="pt-25 flex flex-col w-full items-end px-5">
            <div className="flex flex-row justify-between w-full flex-row-reverse">
                <h1>تفاصيل الطلب</h1>
                <Link href="/patient">
                    <Image src={back} alt="العودة" />
                </Link>
            </div>
            <Header
                title={request.name ?? "طلب دواء من صورة"}
                date={new Date(request.created_at)}
                status={request.status}
                image={request.image}
            />
            <Responses key={request.id} responses={request.responses} requestStatus={request.status} />

        <VisitedPharmacies request={request}/>
        </div>
    )
}
