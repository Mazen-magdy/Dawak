'use client'
import Status from "./requestCardComponents/Status"
import Response from "./requestCardComponents/Response"
import ResponseForm from "./ResponseForm"
import view from "../../Icons/patient/viewall.svg"
import calender from "../../Icons/patient/calender.svg"
import Image from 'next/image'
import { useState } from "react"
type requestCardData = {
    name : string
    date_day : string 
    date_month : string 
    date_year : string
    status : boolean
    available : boolean
    latest : boolean
}
export default function RequestsCard(data: requestCardData)
{
    const [respond, setRespond] = useState(data.latest);
    return<div className="bg-white w-full text-lg rounded-2xl **:text-right flex flex-col gap-2 justify-center p-3 border-2 border-grey-25">
        <Status status={data.status} available={data.available} />
        <div className="flex flex-row flex-row-reverse justify-between items-center w-full">
            <h1 className="name flex flex-row flex-row-reverse gap-2 text-primary" lang="ar">{data.name}</h1>
        </div>
        <p className="Date flex flex-row justify-baseline flex-row-reverse gap-2 text-grey" lang="ar"> 
            <Image src={calender} alt="date" />
            <p className="day">{data.date_day}</p>
            <p className="month">{data.date_month}</p>
            <p className="year">{data.date_year}</p>
        </p>
        {respond
        ?<ResponseForm setRespond={setRespond}/> 
        :<div className="flex flex-row flex-row justify-end self-end w-full lg:w-1/4 gap-2">
            <Response type="accept" setRespond={setRespond}/>
            <Response type="reject" />
        </div>
        }
    </div>
}