"use client"

import { useState } from "react"
import Actions from "./Actions"
import Hook from "./Hook"
import { useRouter } from "next/navigation"

export default function PatientInteractions({ userData, token } : {userData : any, token : string}) {
    const [request, setRequest] = useState(false)
    const router = useRouter();
    return (
        <>
            <Hook
            userData={userData}
            token={token}
            request={request}
            setRquest={setRequest}
            />
            <Actions newRosetta={() => setRequest(true)}
                    reorder={() => setRequest(true)}
                    explorePharmacies={()=> {
                        router.push("patient/pharmacies")
                    }}
            />
        </>
)
}