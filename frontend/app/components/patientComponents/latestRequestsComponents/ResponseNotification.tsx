import Link from "next/link"

export default function ResponseNotification({
    requestId,
    pharmacyName,
}: {
    requestId: string | number
    pharmacyName: string
}) {
    return (
        <div className="flex flex-col gap-2 text-right" dir="rtl">
            <div>
                <p className="font-bold text-primary">وصلك رد جديد</p>
                <p className="text-sm text-grey">من {pharmacyName}</p>
            </div>
            <Link
                className="w-fit rounded-lg bg-primary px-3 py-1.5 text-sm font-bold text-white"
                href={`/patient/request/${encodeURIComponent(String(requestId))}`}
            >
                عرض الرد
            </Link>
        </div>
    )
}
