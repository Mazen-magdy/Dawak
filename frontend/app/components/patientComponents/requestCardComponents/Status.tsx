import Image from "next/image"

import expiredIcon from "../../../Icons/patient/rejected.svg"
import completeIcon from "../../../Icons/patient/complete.svg"
function Active(){
    return <div className="flex flex-row flex-row-reverse gap-3 items-center justify-center bg-state-color-green/[40%] border-2 border-grey-25 p-1 px-5 rounded-[30px]">
        <div className="w-4 h-4 rounded-2xl bg-accent-3 border-0"></div>
        <p>نشط - قيد الإستجابة</p>
    </div>
}

function Complete(){
    return <div className="flex flex-row flex-row-reverse items-center justify-between gap-2 px-2 bg-state-color-blue rounded-[30px]  p-1 px-5 text-grey">
        <Image src={completeIcon} alt="complete" />
        مكتمل
    </div>
}
function Expired(){
    return <div className="flex flex-row flex-row-reverse items-center justify-between gap-2 px-2 bg-state-color-red rounded-[30px]  p-1 px-5 text-error">
        <Image src={expiredIcon} alt="expired" />
        منتهي
    </div>
}
export default function Status({status} : {status : "completed" | "expired" | "pending"})
{
    console.log(status);
    return<div className="*:hover:scale-105 *:transition-all">
        {
            status == "pending" &&  <Active />        
        }
        {
            status == "completed" &&  <Complete />
        }
        {
            status == "expired" && <Expired />
        }
    </div>
}