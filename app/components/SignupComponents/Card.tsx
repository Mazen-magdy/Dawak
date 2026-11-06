'use client'

import Image, {type ImageProps} from "next/image"
import { useRouter } from 'next/navigation'
type signupCard = {
    id : string
    icon : string
    header : String
    description : String
}

export default function Card(info:signupCard)
{
    const router = useRouter();
    const clickHandler = (e)=>{
        console.log(e.currentTarget.id);
        router.push(`/createAccount[${e.currentTarget.id}]`);
    }
    return(
        <div id={info.id} onClick={clickHandler} className="w-full bg-white flex flex-row flex-row-reverse p-6 gap-4 rounded-2xl  hover:scale-105 transition-all cursor-pointer">
            <Image src={info.icon} alt="icon"/>
            <div className="text-right flex flex-col justify-baseline gap-1.5">
                <h2>{info.header}</h2>
                <p className="text-grey">{info.description}</p>
            </div>
        </div>
    )
}