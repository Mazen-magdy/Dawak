'use client'

import Image from "next/image"
import calender from "../../../Icons/patient/calender.svg"
import complete from "../../../Icons/patient/complete.svg"
import PrescriptionPreview from "./PrescriptionPreview"

export default function Header({
    title,
    date,
    status,
    image,
}: {
    title: string
    date: Date
    status: "completed" | "expired" | "pending"
    image: string | null
}) {
    console.log(status);
    
    return (
        <div
            className="my-5 flex w-full flex-col items-start justify-between gap-4 rounded-2xl bg-primary px-4 py-3 text-white"
            dir="rtl"
        >
            <div className="flex flex-row w-full justify-between">
                <h1 className="truncate text-base font-semibold">{title}</h1>
                <div className="flex shrink-0 items-center gap-2">
                    
                    <div
                        className={`flex shrink-0 min-w-fit items-center gap-1 rounded-full px-5 py-1 text-xs ${
                            status == "completed"
                                ? "bg-accent text-white"
                                : (status == "pending"? "bg-grey text-white": "bg-state-color-red text-primary")
                        }`}
                    >
                        {status == "completed" && (
                            <Image
                                src={complete}
                                alt=""
                                className="brightness-0 invert"
                            />
                        )}
                        <span>{status == "completed" ? "مكتمل" : (status == "expired"? "انتهى": "قيد الانتظار")}</span>
                    </div>
                </div>
            </div>
            <div className="flex items-center gap-1.5 text-xs">
                <Image
                    src={calender}
                    alt=""
                    className="brightness-0 invert"
                />
                <p>
                    {new Intl.DateTimeFormat("ar-EG", {
                        dateStyle: "medium",
                    }).format(date)}
                </p>
            </div>
            {image && <PrescriptionPreview image={image} />}
        </div>
    )
}