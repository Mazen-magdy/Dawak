import Image from "next/image"

import acceptedIcon from "../../../Icons/pharmacy/accept.svg"
import rejectedIcon from "../../../Icons/pharmacy/x.svg"
import type { Dispatch, SetStateAction } from "react"
type ResponseProps =
    | { type: "accept"; setRespond: Dispatch<SetStateAction<boolean>> }
    | { type: "reject" }

function Accepted({setRespond} : {setRespond: Dispatch<SetStateAction<boolean>>}){
    return<div className="w-fit px-4 p-2 rounded-xl text-center bg-accent-3 text-white"
    onClick={() => setRespond(true)}
    >
        <Image src={acceptedIcon} alt="accepted" className="w-8" />
        <p className="text-xl! font-bold">متوفر (إكمال الرد)</p>
    </div>
}

function Rejected(){
    return<div className="w-fit px-4 p-2 rounded-xl text-center  flex flex-row items-center justify-center bg-state-color-blue text-grey-dark text-error">
        <Image src={rejectedIcon} alt="rejected" className="w-3" />
        <p className="text-xl! font-bold">غير متاح </p>

    </div>

}

export default function Response(props: ResponseProps){
    return<div className="*:flex *:flex-row-reverse *:flex-row *:items-center *:justify-center *:gap-3 *:hover:scale-105 *:transition-all">
        {props.type === "accept" && <Accepted setRespond={props.setRespond} />}
        {props.type === "reject" && <Rejected />}
    </div>
}