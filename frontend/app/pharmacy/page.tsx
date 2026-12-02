import { Suspense } from "react"

import { getUserData } from "./getUserData"
import Hook from "../components/pharmacyComponents/Hook"
import Statistics from "../components/pharmacyComponents/Statistics"
import LatestRequests from "../components/pharmacyComponents/LatestRequests"
import Loader from "../components/Loader"
import { connect } from "http2"

export default function PatientHome(){

    return<>
        <Suspense fallback={<Loader width="w-[100vw]" height="h-[100vh]" theme="light" />}>
            <PharmacyContent />
        </Suspense>
    </>
}

async function PharmacyContent() {
    const userData = await getUserData()
    console.log(userData);
    return <div>
        <div className="p-5 py-24 flex flex-col gap-5 items-center *:w-full">
            <Hook id={userData.id} name={userData.name} address={userData.address} status={userData.status}/>
            <Statistics />
            <LatestRequests />
        </div>
    </div>
}