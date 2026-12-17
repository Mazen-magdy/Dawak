import { Suspense } from "react";
import type { ReactNode } from "react";
import Loader from "../components/Loader";
import AdminNav from "../components/adminComponents/AdminNav";
import { getAdminProfile } from "./getAdminProfile";

async function AdminShell({ children }: { children: ReactNode }) {
    const profile = await getAdminProfile();

    return (
        <>
            <AdminNav image={profile.img} name={profile.name} />
            <main className="mx-auto w-full max-w-6xl px-4 pb-12 pt-24 sm:px-8">
                {children}
            </main>
        </>
    );
}

export default function AdminLayout({ children }: { children: ReactNode }) {
    return (
        <section className="min-h-screen bg-background">
            <Suspense fallback={<Loader width="w-[100vw]" height="h-[100vh]" theme="light" />}>
                <AdminShell>{children}</AdminShell>
            </Suspense>
        </section>
    );
}
