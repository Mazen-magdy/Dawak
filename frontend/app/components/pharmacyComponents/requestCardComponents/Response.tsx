import Image from "next/image"

import acceptedIcon from "../../../Icons/patient/accepted.svg"
import rejectedIcon from "../../../Icons/patient/rejected.svg"
type ResponseProps = {
    type: string,
    count : number
}   

function Accepted({count}:{ count : number}){
    return<div className="px-4 p-2 rounded-xl text-center bg-state-color-green/[40%] text-accent-3">
        <Image src={acceptedIcon} alt="accepted" />
        <p>مقبولة: {count}</p>
    </div>
}

function Rejected({count} :{count : number}){
    return<div className="px-4 p-2 rounded-xl text-center  bg-state-color-red text-error">
        <Image src={rejectedIcon} alt="rejected" />
        <p>مرفوضة: {count}</p>

    </div>

}

export default function Response({ type, count }: ResponseProps){
    return<div className="*:flex *:flex-row-reverse *:flex-row *:items-center *:justify-center *:gap-3 *:hover:scale-105 *:transition-all">
        {(type == "accepted") && <Accepted count={count} />}
        {(type == "rejected") && <Rejected count={count} />}

    </div>
}