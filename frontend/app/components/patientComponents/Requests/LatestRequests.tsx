'use client'
import RequestsHeader from "./RequestsHeader"
import RequestsCard from "../latestRequestsComponents/RequestsCard"
import { useState } from "react"

type Dawakrequest = {
    name : string
    image : string
    status : string
}

export default function Actions()
{
    const [requests, setRequests] = useState<Dawakrequest | null>(null);
    return<div className="flex flex-col gap-4">
        <RequestsHeader />
        <RequestsCard id="1" name="بنادول" date_day="21" date_month="November" date_year="2026" status={false} accepted={2} rejected={1}/>
        <RequestsCard id="2" name="بنادول" date_day="21" date_month="November" date_year="2026" status={true} accepted={2} rejected={1}/>
        <RequestsCard id="3" name="بنادول" date_day="21" date_month="November" date_year="2026" status={true} accepted={2} rejected={1}/>
        <RequestsCard id="4" name="بنادول" date_day="21" date_month="November" date_year="2026" status={true} accepted={2} rejected={1}/>
        <RequestsCard id="5" name="بنادول" date_day="21" date_month="November" date_year="2026" status={true} accepted={2} rejected={1}/>
    </div>
}