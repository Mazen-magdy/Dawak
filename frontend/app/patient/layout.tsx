import { Suspense } from "react"
import type { ReactNode } from "react"
import Nav from "../components/patientComponents/Nav"
import Loader from "../components/Loader"
import { getUserData } from "./getUserData"
import { PatientRequestsProvider } from "./context"
import { cookies } from "next/headers"

async function PatientShell({ children }: { children: ReactNode }) {
    const userData = await getUserData()
    const accessToken = (await cookies()).get("access-token")?.value ?? ""

    return <>
        <PatientRequestsProvider accessToken={accessToken}>
            <Nav image={userData.img} />
            {children}
        </PatientRequestsProvider>
    </>
}

export default function PatientLayout({ children }: LayoutProps<"/patient">) {
    return (
        <section className="bg-background">
            <Suspense fallback={<Loader width="w-[100vw]" height="h-[100vh]" theme="light" />}>
                <PatientShell>{children}</PatientShell>
            </Suspense>
        </section>
    )
}