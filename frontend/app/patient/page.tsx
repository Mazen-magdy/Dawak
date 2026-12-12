import { Suspense } from "react"
import Hook from "../components/patientComponents/Hook"
import Actions from "../components/patientComponents/Actions"
import LatestRequests from "../components/patientComponents/latestRequestsComponents/LatestRequests"
import Loader from "../components/Loader"
import { getUserData } from "./getUserData"

import { cookies } from "next/headers";



async function PatientContent() {
    const userData = await getUserData();
    const token = (await cookies()).get("access-token")?.value;

    return <div>
        <div className="p-5 py-24 flex flex-col gap-5 items-center *:w-full">
            <Hook userData={userData} token={token || ""}/>
            <Actions />
            <LatestRequests />
        </div>
    </div>
}

export default function PatientPage() {
    return <>
        <Suspense fallback={<Loader width="w-[100vw]" height="h-[100vh]" theme="light" />}>
            <PatientContent />
        </Suspense>
    </>
}