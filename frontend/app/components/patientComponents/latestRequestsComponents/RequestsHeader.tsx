"use client"

import Image from "next/image"
import Link from "next/link"
import arrow from "../../../Icons/patient/viewall.svg"

export default function RequestsHeader({
    view,
}: {
    view: "home" | "all"
}) {
    return (
        <header className="flex w-full flex-row-reverse items-center justify-between">
            <h1>{view === "all" ? "كل طلباتك" : "آخر طلباتك"}</h1>
            {view === "home" && (
                <Link
                    className="flex flex-row-reverse items-center"
                    href="/patient/requests"
                >
                    عرض الكل
                    <Image src={arrow} alt="" />
                </Link>
            )}
        </header>
    )
}