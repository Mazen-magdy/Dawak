import Image from "next/image"

import expired from "../../../Icons/pharmacy/expired.svg"
function Active(){
    return <div className="flex flex-row flex-row-reverse gap-3 items-center justify-center bg-state-color-green/[40%] border-2 border-grey-25 p-1 px-5 rounded-[30px]">
        <div className="w-4 h-4 rounded-2xl bg-accent-3 border-0"></div>
        <p>نشط - قيد الإستجابة</p>
    </div>
}

function Expired(){
    return <div className="min-w-fit w-25 text-xl flex flex-row flex-row-reverse items-center justify-between gap-2 px-2 bg-state-color-red/[40%] rounded-[30px]  p-1 px-5 text-error">
        <Image className="w-4" src={expired} alt="Expired" />
        منتهي
    </div>
}

export default function Status({
    status,
    available,
    unavailable = false,
}: {
    status: boolean
    available: boolean
    unavailable?: boolean
})
{
    return<div className="flex flex-row flex-row-reverse justify-between items-center">
        <p className={`${unavailable ? "text-error" : available ? "text-accent-3" : "text-error"}`}>
            {unavailable ? "غير متاح" : available ? "تم التوفر" : "لم يتم التوفر حتى الآن"}
        </p>
        <div className="*:hover:scale-105 *:transition-all">
            {
                status && !unavailable && <Active />
            }
            {
                !status && !unavailable && <Expired />
            }
        </div>
    </div>
}