"use client"

import Image from "next/image"
import Link from "next/link"
import arrow from "../../Icons/patient/viewall.svg"

export default function RequestsHeader({ view }: { view: "home" | "all" }) {
    return (
        <header className="flex w-full flex-row-reverse items-center justify-between text-primary">
            <h1>{view === "home" ? "أحدث طلبات اليوم" : "كل الطلبات"}</h1>
            {view === "home" && (
                <Link
                    className="flex flex-row-reverse items-center gap-1 rounded-2xl p-2 transition hover:bg-white"
                    href="/pharmacy/requests"
                >
                    المزيد
                    <Image src={arrow} alt="" />
                </Link>
            )}
        </header>
    )
}