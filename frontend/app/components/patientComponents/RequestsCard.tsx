import Status from "./requestCardComponents/Status"
import Response from "./requestCardComponents/Response"

import view from "../../Icons/patient/viewall.svg"
import Image from 'next/image'
export default function RequestsCard()
{

    return<div className="w-full rounded-2xl **:text-right flex flex-col gap-2 justify-center p-3 border-2 border-grey-25">
        <div className="flex flex-row flex-row-reverse justify-between items-center w-full">
            <h3 className="name">اسم</h3>
            <Status />
        </div>
        <p className="Date">اليوم : 17/10/2045</p>
        <div className="flex flex-row flex-row-reverse justify-between items-center">
            <div className="info">
                <div className="flex flex-row justify-end  gap-2">
                    <Response type="accepted" />
                    <Response type="rejected" />

                </div>
            </div>
            <button className="view">
                <Image src={view} alt="view" />
            </button>
        </div>
    </div>
}