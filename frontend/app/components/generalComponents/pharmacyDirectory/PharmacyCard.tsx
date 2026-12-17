"use client"

import Image from "next/image"
import { useEffect, useRef, useState } from "react"
import locationIcon from "@/app/Icons/pharmacy/location.svg"
import phoneIcon from "@/app/Icons/phone.svg"
import type { PharmacyData } from "./types"

function getMapUrl(pharmacy: PharmacyData) {
    if (pharmacy.latitude !== null && pharmacy.longitude !== null) {
        return `https://www.google.com/maps/search/?api=1&query=${pharmacy.latitude},${pharmacy.longitude}`
    }
    return pharmacy.address
        ? `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(pharmacy.address)}`
        : null
}

function getPhoneUrl(phone: string | null) {
    return phone?.trim().replace(/[^\d+]/g, "") || null
}

export default function PharmacyCard({
    pharmacy,
    onSelect,
}: {
    pharmacy: PharmacyData
    onSelect: () => void
}) {
    const [imageFailed, setImageFailed] = useState(false)
    const mapUrl = getMapUrl(pharmacy)
    const phone = pharmacy.phone?.trim()
    const phoneUrl = getPhoneUrl(phone ?? null)

    return (
        <article
            className="flex w-full flex-col gap-2 rounded-2xl border border-stroke bg-white p-3 shadow-sm transition hover:shadow-md"
            dir="rtl"
        >
            <button
                className="flex w-full min-w-0 items-center gap-3 rounded-xl text-right outline-none focus-visible:ring-2 focus-visible:ring-accent"
                dir="ltr"
                onClick={onSelect}
                type="button"
            >
                <div className="relative h-16 w-20 shrink-0 overflow-hidden rounded-xl bg-state-color-blue sm:w-24">
                    {pharmacy.image && !imageFailed ? (
                        <Image
                            alt={pharmacy.name}
                            className="object-cover"
                            fill
                            onError={() => setImageFailed(true)}
                            sizes="(max-width: 640px) 80px, 96px"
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
                <span className="flex min-w-0 flex-1 flex-col items-start gap-1 text-right" dir="rtl">
                    <span className="w-full truncate text-sm font-bold text-primary">
                        {pharmacy.name}
                    </span>
                    <span className="flex w-full min-w-0 items-center gap-1 text-xs text-grey">
                        <Image
                            alt=""
                            aria-hidden="true"
                            height={14}
                            src={locationIcon}
                            width={10}
                        />
                        <span className="truncate">
                            {pharmacy.address || "العنوان غير متاح"}
                        </span>
                    </span>
                    {pharmacy.description && (
                        <span className="w-full truncate text-xs text-grey">
                            {pharmacy.description}
                        </span>
                    )}
                    <span className="text-xs font-bold text-accent-3">عرض التفاصيل</span>
                </span>
            </button>

            <div className="flex flex-wrap items-center gap-2 border-t border-stroke pt-2">
                {phone && phoneUrl ? (
                    <a
                        className="flex min-h-9 items-center gap-1.5 rounded-lg bg-background px-3 text-xs font-medium text-primary transition hover:bg-state-color-blue"
                        dir="ltr"
                        href={`tel:${phoneUrl}`}
                    >
                        <Image alt="" aria-hidden="true" height={14} src={phoneIcon} width={14} />
                        اتصال
                    </a>
                ) : (
                    <span className="text-xs text-grey">رقم الهاتف غير متاح</span>
                )}
                {mapUrl ? (
                    <a
                        className="flex min-h-9 items-center gap-1.5 rounded-lg bg-background px-3 text-xs font-medium text-primary transition hover:bg-state-color-blue"
                        href={mapUrl}
                        rel="noreferrer"
                        target="_blank"
                    >
                        <Image alt="" aria-hidden="true" height={14} src={locationIcon} width={12} />
                        الاتجاهات
                    </a>
                ) : (
                    <span className="text-xs text-grey">الموقع غير متاح</span>
                )}
            </div>
        </article>
    )
}

export function PharmacyDetailsModal({
    pharmacy,
    onClose,
}: {
    pharmacy: PharmacyData
    onClose: () => void
}) {
    const [imageFailed, setImageFailed] = useState(false)
    const dialogRef = useRef<HTMLElement>(null)
    const closeButtonRef = useRef<HTMLButtonElement>(null)
    const mapUrl = getMapUrl(pharmacy)
    const phoneUrl = getPhoneUrl(pharmacy.phone)

    useEffect(() => {
        const previousOverflow = document.body.style.overflow
        const previouslyFocused =
            document.activeElement instanceof HTMLElement ? document.activeElement : null
        document.body.style.overflow = "hidden"
        closeButtonRef.current?.focus()

        function handleKeyDown(event: KeyboardEvent) {
            if (event.key === "Escape") {
                onClose()
                return
            }
            if (event.key !== "Tab") {
                return
            }

            const focusable = dialogRef.current?.querySelectorAll<HTMLElement>(
                'a[href], button:not([disabled])',
            )
            if (!focusable?.length) {
                return
            }

            const first = focusable[0]
            const last = focusable[focusable.length - 1]
            if (event.shiftKey && document.activeElement === first) {
                event.preventDefault()
                last.focus()
            } else if (!event.shiftKey && document.activeElement === last) {
                event.preventDefault()
                first.focus()
            }
        }

        window.addEventListener("keydown", handleKeyDown)
        return () => {
            document.body.style.overflow = previousOverflow
            window.removeEventListener("keydown", handleKeyDown)
            previouslyFocused?.focus()
        }
    }, [onClose])

    return (
        <div
            className="fixed inset-0 z-[1200] flex items-center justify-center bg-primary/60 p-4 backdrop-blur-sm"
            onMouseDown={(event) => {
                if (event.target === event.currentTarget) {
                    onClose()
                }
            }}
        >
            <section
                aria-labelledby="pharmacy-details-title"
                aria-modal="true"
                className="max-h-[90dvh] w-full max-w-xl overflow-y-auto rounded-2xl bg-background p-4 text-primary shadow-2xl sm:p-6"
                dir="rtl"
                ref={dialogRef}
                role="dialog"
            >
                <header className="mb-4 flex items-center justify-between gap-3">
                    <h2 className="text-lg font-bold" id="pharmacy-details-title">
                        تفاصيل الصيدلية
                    </h2>
                    <button
                        aria-label="إغلاق تفاصيل الصيدلية"
                        className="grid size-9 shrink-0 place-items-center rounded-full text-2xl text-grey-dark transition hover:bg-state-color-blue"
                        onClick={onClose}
                        ref={closeButtonRef}
                        type="button"
                    >
                        ×
                    </button>
                </header>

                <div className="relative mb-4 h-44 overflow-hidden rounded-xl bg-state-color-blue sm:h-56">
                    {pharmacy.image && !imageFailed ? (
                        <Image
                            alt={pharmacy.name}
                            className="object-cover"
                            fill
                            onError={() => setImageFailed(true)}
                            sizes="(max-width: 640px) 100vw, 576px"
                            src={pharmacy.image}
                        />
                    ) : (
                        <span className="grid h-full w-full place-items-center text-5xl font-bold text-primary">
                            {pharmacy.name.slice(0, 1)}
                        </span>
                    )}
                </div>

                <div className="space-y-4">
                    <div>
                        <h3 className="text-xl font-bold">{pharmacy.name}</h3>
                        <p className="mt-2 whitespace-pre-wrap break-words text-sm leading-6 text-grey-dark">
                            {pharmacy.description || "لا يوجد وصف متاح لهذه الصيدلية."}
                        </p>
                    </div>

                    <div className="space-y-3 rounded-xl bg-white p-3">
                        <div className="flex items-start gap-2">
                            <Image alt="" aria-hidden="true" height={18} src={locationIcon} width={14} />
                            <div className="min-w-0">
                                <p className="text-xs text-grey">العنوان</p>
                                <p className="break-words text-sm">
                                    {pharmacy.address || "العنوان غير متاح"}
                                </p>
                            </div>
                        </div>
                        <div className="flex items-start gap-2">
                            <Image alt="" aria-hidden="true" height={18} src={phoneIcon} width={18} />
                            <div className="min-w-0">
                                <p className="text-xs text-grey">رقم الهاتف</p>
                                <p className="break-all text-sm" dir="ltr">
                                    {pharmacy.phone || "رقم الهاتف غير متاح"}
                                </p>
                            </div>
                        </div>
                    </div>

                    <div className="grid grid-cols-2 gap-2">
                        {phoneUrl ? (
                            <a
                                className="flex min-h-11 items-center justify-center gap-2 rounded-xl bg-primary px-3 text-sm font-bold text-white transition hover:bg-accent-2"
                                href={`tel:${phoneUrl}`}
                            >
                                <Image alt="" aria-hidden="true" height={16} src={phoneIcon} width={16} />
                                اتصال
                            </a>
                        ) : (
                            <span className="flex min-h-11 items-center justify-center rounded-xl bg-state-color-blue px-3 text-sm text-grey">
                                اتصال غير متاح
                            </span>
                        )}
                        {mapUrl ? (
                            <a
                                className="flex min-h-11 items-center justify-center gap-2 rounded-xl bg-state-color-blue px-3 text-sm font-bold text-primary transition hover:bg-decoration"
                                href={mapUrl}
                                rel="noreferrer"
                                target="_blank"
                            >
                                <Image alt="" aria-hidden="true" height={16} src={locationIcon} width={14} />
                                عرض الموقع
                            </a>
                        ) : (
                            <span className="flex min-h-11 items-center justify-center rounded-xl bg-state-color-blue px-3 text-sm text-grey">
                                الموقع غير متاح
                            </span>
                        )}
                    </div>
                </div>
            </section>
        </div>
    )
}
