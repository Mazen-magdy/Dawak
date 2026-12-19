import Status from "../requestCardComponents/Status"
import Response from "../requestCardComponents/Response"

import view from "../../../Icons/patient/viewall.svg"
import calender from "../../../Icons/patient/calender.svg"
import Image from 'next/image'
import Link from "next/link";
type requestCardData = {
    id : string
    name : string
    date_second : string 
    date_minute : string 
    date_hour : string 
    date_day : string 
    date_month : string 
    date_year : string
    status : "completed" | "expired" | "pending"
    accepted : number
    rejected : number 
}
export default function RequestsCard(data: requestCardData)
{
    console.log(data);
    
    return <Link
    href={`/patient/request/${data.id}`}
    className="bg-white w-full text-lg rounded-2xl **:text-right flex flex-col gap-2 justify-center p-3 border-2 border-grey-25"
    >
        <div className="flex flex-row flex-row-reverse justify-between items-center w-full">
            <h1 className="name flex flex-row flex-row-reverse gap-2 text-primary" lang="ar">{data.name}</h1>
            <Status status={data.status} />
        </div>
        <div className="Date flex flex-row items-center justify-baseline flex-row-reverse gap-2 text-grey" lang="ar"> 
            <Image src={calender} alt="date" />
            <p className="day">{data.date_day}</p>
            <p className="month">{data.date_month}</p>
            <p className="year">{data.date_year}</p>
            <div className="flex flex-row items-center gap-0!">
                <p>{data.date_hour}</p>
                <p>:{data.date_minute}</p>
                <p>:{data.date_second}</p>
            </div>
        </div>
        <div className="flex flex-row flex-row-reverse justify-between items-center">
            <div className="info">
                <div className="flex flex-row flex-row-reverse justify-end  gap-2">
                    <Response type="accepted" count={data.accepted} />
                    <Response type="rejected" count={data.rejected}/>

                </div>
            </div>
            <span className="view rounded-full bg-state-color-blue p-2 flex flex-row items-center justify-center cursor-pointer hover:scale-105 *:transition-all">
                <Image src={view} alt="view" className="w-6" />
            </span>
        </div>
    </Link>
}