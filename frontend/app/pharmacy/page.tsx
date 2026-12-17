import { Suspense } from "react"
import { cookies } from "next/headers"
import { redirect } from "next/navigation"

import { getUserData } from "./getUserData"
import Hook from "../components/pharmacyComponents/Hook"
import Statistics from "../components/pharmacyComponents/Statistics"
import LatestRequests from "../components/pharmacyComponents/LatestRequests"
import BrowserNotificationControl from "../components/generalComponents/BrowserNotificationControl"
import Loader from "../components/Loader"
import {ConnectionContextProvider} from "./context"
export default function PatientHome(){

    return<ConnectionContextProvider>
        <Suspense fallback={<Loader width="w-[100vw]" height="h-[100vh]" theme="light" />}>
            <PharmacyContent />
        </Suspense>
    </ConnectionContextProvider>
}

async function PharmacyContent() {
    const userData = await getUserData()
    const accessToken = (await cookies()).get("access-token")?.value
    if (!accessToken) {
        redirect("/login")
    }

    return <div>
        <div className="p-5 py-24 flex flex-col gap-5 items-center *:w-full">
            <BrowserNotificationControl />
            <Hook id={userData.id} name={userData.name} address={userData.address} status={userData.status}/>
            <Statistics />
            <LatestRequests accessToken={accessToken} view="home" />
        </div>
    </div>
}