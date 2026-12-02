import Image from "next/image"

import StatisticsCard from "./StatisticsCard"

import scan from "../../Icons/patient/Overlay.svg"
import reorder from "../../Icons/patient/Background.svg"
import map from "../../Icons/patient/arrow.svg"
import statistics from "../../Icons/pharmacy/statistics.svg"

export default function Actions()
{

    return <div className="flex flex-col ">
        <div className="flex flex-row w-full justify-between text-primary flex-row-reverse items-center h-fit p-5">
            <h1 className="flex flex-row gap-3 text-right flex-row-reverse"><Image src={statistics} alt="statistics" />مؤشرات اليوم السريعة</h1>
            <div className="flex flex-row flex-row-reverse gap-3 items-center">
                <span className="block w-4 bg-accent-3 rounded-full h-4"></span>
                <p className="text-accent-3">تحديث مباشر</p>
            </div>
        </div>
        <div className="flex flex-row flex-row-reverse justify-center gap-4 text-center w-full *:w-full *:hover:scale-105 *:transition-all *:p-4 *:bg-white">
            <StatisticsCard bg="bg-white" text_color="text-primary" header_color="text-grey" header= "طلبات اليوم" text = "28" />
            <StatisticsCard bg="bg-white" text_color="text-accent-3" header_color="text-grey" header= "تم ارد" text = "22" />
            <StatisticsCard bg="bg-state-color-red/[0.4]" text_color="text-error" header_color="text-error" header= "بانتظار الرد" text = "6" />
        </div>
    </div>
}