"use client"

import Image from "next/image"
import settingsIcon from "@/app/Icons/settings.svg"

export default function SearchPharmacy({
    value,
    onChange,
}: {
    value: string
    onChange: (value: string) => void
}) {
    return (
        <div className="flex flex-col gap-2">
            <label
                className="flex h-12 items-center gap-2 rounded-xl border border-stroke bg-white px-3"
                dir="rtl"
                htmlFor="pharmacy-search"
            >
                <svg
                    aria-hidden="true"
                    className="h-4 w-4 shrink-0 text-grey"
                    fill="none"
                    viewBox="0 0 24 24"
                >
                    <circle
                        cx="10.8"
                        cy="10.8"
                        r="6.8"
                        stroke="currentColor"
                        strokeWidth="1.8"
                    />
                    <path
                        d="m16 16 4.2 4.2"
                        stroke="currentColor"
                        strokeLinecap="round"
                        strokeWidth="1.8"
                    />
                </svg>
                <input
                    autoComplete="off"
                    className="h-full min-w-0 flex-1 bg-transparent text-right text-sm text-primary outline-none placeholder:text-grey"
                    id="pharmacy-search"
                    onChange={(event) => onChange(event.target.value)}
                    placeholder="البحث"
                    type="search"
                    value={value}
                />
            </label>
            <div className="flex justify-start" dir="ltr">
                <Image
                    alt=""
                    aria-hidden="true"
                    className="h-5 w-5"
                    height={20}
                    src={settingsIcon}
                    width={20}
                />
            </div>
        </div>
    )
}
