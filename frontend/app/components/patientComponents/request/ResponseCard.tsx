import Image from "next/image"
import callIcon from "../../../Icons/phone.svg"
import locationIcon from "../../../Icons/location.svg"
import type { PharmacyResponse } from "./types"

function AvailabilityBadge({ status }: { status: boolean }) {
    return (
        <span
            className={`flex shrink-0 items-center gap-1 rounded-full px-2.5 py-1 text-xs ${
                status
                    ? "bg-state-color-green/[40%] text-accent-3"
                    : "bg-state-color-red/[40%] text-error"
            }`}
        >
            {status ? (
                <span aria-hidden="true" className="h-1.5 w-1.5 rounded-full bg-accent-3" />
            ) : (
                <span aria-hidden="true" className="h-1.5 w-1.5 rounded-full bg-error" />
            )}
            {status ? "متوفر" : "غير متاح"}
        </span>
    )
}

export default function ResponseCard({ res }: { res: PharmacyResponse }) {
    const pharmacy = res.pharmacy
    const pharmacyName = pharmacy?.name ?? "صيدلية"
    const address = pharmacy?.address
    const mapUrl =
        pharmacy?.latitude != null && pharmacy.longitude != null
            ? `https://www.google.com/maps/search/?api=1&query=${pharmacy.latitude},${pharmacy.longitude}`
            : address
              ? `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(address)}`
              : null

    return (
        <article
            className="w-full rounded-2xl border border-stroke bg-white p-4 text-primary shadow-sm"
            dir="rtl"
        >
            <div className="flex flex-row items-start justify-between gap-3">
                <div className="flex min-w-0 flex-row items-center gap-3">
                    {pharmacy?.image ? (
                        <Image
                            src={pharmacy.image}
                            alt={pharmacyName}
                            width={48}
                            height={48}
                            className="self-stretch w-auto shrink-0 rounded-xl object-cover"
                        />
                    ) : (
                        <span className="grid h-12 w-12 shrink-0 place-items-center rounded-xl bg-state-color-blue font-bold text-primary">
                            {pharmacyName.slice(0, 1)}
                        </span>
                    )}
                    <div className="min-w-0">
                        <div className="flex items-center gap-1">
                            <h2 className="truncate text-base font-bold">
                                {pharmacyName}
                            </h2>
                            <span aria-hidden="true" className="text-grey">‹</span>
                        </div>
                        {address && (
                            <p className="mt-1 flex items-center gap-1 text-xs text-grey">
                                <span className="rounded-full bg-state-color-blue px-2 py-0.5">
                                    <Image src={locationIcon} alt="" width={12} height={12} />
                                </span>
                                <span className="truncate">{address}</span>
                            </p>
                        )}
                    </div>
                </div>
                <AvailabilityBadge status={res.status} />
            </div>

            <div className="my-3 border-t border-stroke" />

            {res.status && (
                <div className="space-y-2 text-sm">
                    <div className="flex items-center justify-between gap-3">
                        <p>الكمية: علبة ({res.amount})</p>
                        <p className="flex items-baseline gap-1" dir="ltr">
                            <span className="font-bold text-lg">{res.price.toFixed(2)}</span>
                            <span className="text-grey">ج.م</span>
                        </p>
                    </div>
                    {res.alternative && (
                        <p className="border-t border-stroke pt-2">
                            البديل: {res.alternative}
                        </p>
                    )}
                    {res.notes && (
                        <p className="border-t border-stroke pt-2">
                            ملاحظات: {res.notes}
                        </p>
                    )}
                </div>
            )}

            <div className="mt-3 grid grid-cols-2 gap-2 border-t border-stroke pt-3">
                {pharmacy?.phone ? (
                    <a
                        href={`tel:${pharmacy.phone}`}
                        className="flex min-h-10 items-center justify-center gap-2 rounded-full border border-stroke text-sm"
                    >
                        <Image src={callIcon} alt="" width={16} height={16} />
                        اتصال
                    </a>
                ) : (
                    <span className="flex min-h-10 items-center justify-center rounded-full border border-stroke text-sm text-grey">
                        اتصال
                    </span>
                )}
                {mapUrl ? (
                    <a
                        href={mapUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="flex min-h-10 items-center justify-center gap-2 rounded-full border border-stroke text-sm"
                    >
                        <Image src={locationIcon} alt="" width={16} height={16} />
                        عرض الموقع
                    </a>
                ) : (
                    <span className="flex min-h-10 items-center justify-center rounded-full border border-stroke text-sm text-grey">
                        عرض الموقع
                    </span>
                )}
            </div>
        </article>
    )
}