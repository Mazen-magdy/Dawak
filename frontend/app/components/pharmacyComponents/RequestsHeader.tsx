"use client"

import Image from "next/image"
import arrow from "../../Icons/patient/viewall.svg"
import { useRouter } from "next/navigation"

export default function RequestsHeader()
{
    const router = useRouter()

    return<div className="flex flex-row text-primary flex-row-reverse justify-between items-center w-full">
        <h1>أحدث الطلبات (2 جديدة)</h1>
        <p className="flex flex-row justify-baseline cursor-pointer hover:bg-white transition-all p-2 rounded-2xl flex-row-reverse"
            onClick={()=>{
                router.push("/pharmacy/requests");
            }}
        > 
            المزيد
            <Image src={arrow} alt="" />
        </p>
    </div>
}