import { Suspense } from "react"
import Hook from "../components/patientComponents/Hook"
import Actions from "../components/patientComponents/Actions"
import LatestRequests from "../components/patientComponents/LatestRequests"
import Loader from "../components/Loader"
import { getUserData } from "./getUserData"

async function PatientContent() {
    const userData = await getUserData()

    return <div>
        <div className="p-5 py-24 flex flex-col gap-5 items-center *:w-full">
            <Hook id={userData.id} name={userData.name}/>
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