import Image from "next/image"
import arrow from "../../../Icons/patient/viewall.svg"

export default function RequestsHeader()
{

    return<div className="flex flex-row flex-row-reverse justify-between items-center w-full">
        <h1>آخر طلباتك</h1>
        <p className="flex flex-row justify-baseline flex-row-reverse"> 
            عرض الكل
            <Image src={arrow} alt="" />
        </p>
    </div>
}