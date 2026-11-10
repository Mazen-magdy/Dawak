'use client'

import Image from "next/image"
import { useRouter } from 'next/navigation'
type SignupCardProps = {
    id: string
    icon: string
    header: string
    description: string
}

export default function Card(info: SignupCardProps)
{
    const router = useRouter();
    const clickHandler = (_event: React.MouseEvent<HTMLDivElement>) => {
        console.log(`forward to signup as ${info.id}`)
        router.push(`/signup/createAccount/${info.id}`);
    }
    return(
        <div id={info.id} onClick={clickHandler} className="w-full bg-white flex flex-row-reverse p-6 gap-4 rounded-2xl hover:scale-105 transition-all cursor-pointer">
            <Image src={info.icon} alt="icon"/>
            <div className="text-right flex flex-col justify-baseline gap-1.5">
                <h2>{info.header}</h2>
                <p className="text-grey">{info.description}</p>
            </div>
        </div>
    )
}