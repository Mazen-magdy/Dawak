import { Suspense } from "react"

import { getUserData } from "./getUserData"
import Hook from "../components/pharmacyComponents/Hook"
import Actions from "../components/pharmacyComponents/Actions"
import LatestRequests from "../components/pharmacyComponents/LatestRequests"
import Loader from "../components/Loader"

export default function PatientHome(){

    return<>
        <Suspense fallback={<Loader width="w-[100vw]" height="h-[100vh]" theme="light" />}>
            <PharmacyContent />
        </Suspense>
    </>
}

async function PharmacyContent() {
    const userData = await getUserData()

    return <div>
        <div className="p-5 py-24 flex flex-col gap-5 items-center *:w-full">
            <Hook id={userData.id} name={userData.name}/>
            <Actions />
            <LatestRequests />
        </div>
    </div>
}