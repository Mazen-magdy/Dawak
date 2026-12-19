'use client'
import Status from "./requestCardComponents/Status"
import Response from "./requestCardComponents/Response"
import ResponseForm from "./ResponseForm"
import calender from "../../Icons/patient/calender.svg"
import Image from 'next/image'
import { useState } from "react"
type requestCardData = {
    request_id : string | number
    name : string
    date_second : string 
    date_minute : string 
    date_hour : string
    date_day : string  
    date_month : string 
    date_year : string
    status : "completed" | "expired" | "pending"
    available : boolean
    latest : boolean
    image? : string | null
    hasResponded?: boolean
    unavailable?: boolean
    markingUnavailable?: boolean
    onMarkUnavailable: (requestId: string | number) => void
    onResponded: (requestId: string | number) => void
}
export default function RequestsCard(data: requestCardData)
{
    const [respond, setRespond] = useState(false);
    return<div className={`w-full rounded-xl border border-grey-25 p-3 text-sm **:text-right flex flex-col gap-2 ${
        data.hasResponded ? "bg-state-color-blue/[50%] opacity-75" : "bg-white"
    }`}>
        <Status status={data.status} available={data.available} unavailable={data.unavailable} />
        <div className="flex w-full flex-row-reverse items-center justify-between">
            <h2 className="min-w-0 break-words font-bold text-primary" lang="ar">{data.name}</h2>
        </div>
        <div className="Date flex flex-row-reverse items-center gap-1.5 text-xs text-grey" lang="ar">
            <Image src={calender} alt="" className="h-4 w-4" />
            <span>{data.date_day}</span>
            <span>{data.date_month}</span>
            <span>{data.date_year}</span>
            <div className="flex flex-row  gap-0!">
            <span>{data.date_hour}</span>
            <span>:{data.date_minute}</span>
            <span>:{data.date_second}</span>
            </div>

        </div>
        {data.image && (
            <a
                className="self-end text-xs font-bold text-accent-3 underline underline-offset-2"
                href={data.image}
                rel="noreferrer"
                target="_blank"
            >
                عرض صورة الروشتة
            </a>
        )}
        {data.hasResponded
        ? <p className={`self-end text-xs font-bold ${data.unavailable ? "text-error" : "text-accent-3"}`} dir="rtl">
            {data.unavailable ? "تم تسجيل الطلب كغير متاح" : "تم الرد على هذا الطلب"}
        </p>
        : respond
        ?<ResponseForm
            setRespond={setRespond}
            request_id={data.request_id}
            onResponseCreated={() => data.onResponded(data.request_id)}
        />
        :<div className="flex flex-row items-center gap-5 justify-end">
            <Response type="accept" setRespond={setRespond}/>
            <Response
                type="reject"
                onReject={() => data.onMarkUnavailable(data.request_id)}
                disabled={data.markingUnavailable}
                loading={data.markingUnavailable}
            />
        </div>
        }
    </div>
}