"use client"

import Image from "next/image"
import { useState } from "react"
import locationIcon from "@/app/Icons/pharmacy/location.svg"
import phoneIcon from "@/app/Icons/phone.svg"
import type { PharmacyData } from "./types"

export default function PharmacyCard({ pharmacy }: { pharmacy: PharmacyData }) {
    const [imageFailed, setImageFailed] = useState(false)
    const mapUrl =
        pharmacy.latitude !== null && pharmacy.longitude !== null
            ? `https://www.google.com/maps/search/?api=1&query=${pharmacy.latitude},${pharmacy.longitude}`
            : pharmacy.address
              ? `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(pharmacy.address)}`
              : null
    const phone = pharmacy.phone?.trim()
    const phoneUrl = phone?.replace(/[^\d+]/g, "")

    return (
        <article
            className="flex min-h-[84px] w-full items-center justify-between gap-3 rounded-2xl bg-white p-2.5 shadow-sm"
            dir="ltr"
        >
            <div className="relative h-16 w-24 shrink-0 overflow-hidden rounded-xl bg-state-color-blue">
                {pharmacy.image && !imageFailed ? (
                    <Image
                        alt={pharmacy.name}
                        className="object-cover"
                        fill
                        onError={() => setImageFailed(true)}
                        sizes="96px"
                        src={pharmacy.image}
                    />
                ) : (
                    <span
                        className="grid h-full w-full place-items-center text-2xl font-bold text-primary"
                        dir="rtl"
                    >
                        {pharmacy.name.slice(0, 1)}
                    </span>
                )}
            </div>

            <div className="flex min-w-0 flex-1 flex-col items-start gap-1 text-right" dir="rtl">
                <h2 className="w-full truncate text-sm font-bold text-primary">
                    {pharmacy.name}
                </h2>
                {mapUrl ? (
                    <a
                        className="flex flex-row-reverse max-w-full items-center gap-1 text-xs text-grey"
                        href={mapUrl}
                        rel="noreferrer"
                        target="_blank"
                    >
                        <span className="truncate">
                            {pharmacy.address || "عرض الموقع"}
                        </span>
                        <Image
                            alt=""
                            aria-hidden="true"
                            height={14}
                            src={locationIcon}
                            width={10}
                        />
                    </a>
                ) : (
                    <p className="flex items-center gap-1 text-xs text-grey">
                        العنوان غير متاح
                        <Image
                            alt=""
                            aria-hidden="true"
                            height={14}
                            src={locationIcon}
                            width={10}
                        />
                    </p>
                )}
                {phone && phoneUrl ? (
                    <a
                        className="flex items-center gap-1 text-xs text-grey"
                        dir="ltr"
                        href={`tel:${phoneUrl}`}
                    >
                        <span>{phone}</span>
                        <Image
                            alt=""
                            aria-hidden="true"
                            height={14}
                            src={phoneIcon}
                            width={14}
                        />
                    </a>
                ) : (
                    <p className="text-xs text-grey">رقم الهاتف غير متاح</p>
                )}
            </div>
        </article>
    )
}
