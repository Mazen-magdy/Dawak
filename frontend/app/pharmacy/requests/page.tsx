
import { redirect } from "next/navigation"
import LatestRequests from "../../components/pharmacyComponents/LatestRequests"
import { cookies } from "next/headers"
import { Suspense } from "react"
import { ConnectionContextProvider } from "../context"
export default function allRequests(){
    return <ConnectionContextProvider>
        <Suspense>
            <GetToken />
        </Suspense>
    </ConnectionContextProvider>
}

async function GetToken(){
    const accessToken = (await cookies()).get("access-token")?.value
    if (!accessToken) {
        redirect("/login")
    }
    return <div className="px-5 py-22">
            <h1 className="text-right pb-10">
                سجل الطلبات
            </h1>
            <LatestRequests accessToken={accessToken} />
    </div>
}