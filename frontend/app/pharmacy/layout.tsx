import { Suspense } from "react"
import type { ReactNode } from "react"
import Nav from "../components/pharmacyComponents/Nav"
import Loader from "../components/Loader"
import { getUserData } from "./getUserData"

async function PatientShell({ children }: { children: ReactNode }) {
    const userData = await getUserData()

    return <>
        <Nav image={userData.img} />
        {children}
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