import Image from "next/image"
import arrow from "../../Icons/patient/viewall.svg"

export default function RequestsHeader()
{

    return<div className="flex flex-row text-primary flex-row-reverse justify-between items-center w-full">
        <h1>أحدث الطلبات (2 جديدة)</h1>
        <p className="flex flex-row justify-baseline flex-row-reverse"> 
            المزيد
            <Image src={arrow} alt="" />
        </p>
    </div>
}