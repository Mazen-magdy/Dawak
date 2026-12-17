import Image from "next/image"

import expired from "../../../Icons/pharmacy/expired.svg"
function Active(){
    return <div className="flex flex-row flex-row-reverse items-center justify-center gap-2 rounded-full border border-grey-25 bg-state-color-green/[40%] px-3 py-1">
        <div className="h-2 w-2 rounded-full bg-accent-3"></div>
        <p>نشط - قيد الإستجابة</p>
    </div>
}

function Expired(){
    return <div className="flex w-fit min-w-fit flex-row-reverse items-center justify-between gap-2 rounded-full bg-state-color-red/[40%] px-3 py-1 text-error">
        <Image className="w-3" src={expired} alt="Expired" />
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