import Image, { type ImageProps } from 'next/image'

import phone from "../Icons/phone.svg"
import location from "../Icons/location.svg"
type card = {
    name : string,
    location : string,
    phone : string,
    img : ImageProps["src"],
}

export default function Card(info:card)
{
    return(
        <div className='flex bg-background justify-between w-full flex-row lg:flex-col p-3 rounded-2xl card'>
            <Image src={info.img} alt="dummy" className='w-1/2 lg:w-full rounded-2xl'></Image>
            <div className=' *:flex *:flex-row  *:justify-end *:!text-sm lg:*:!text-2xl gap-2 *:text-primary flex flex-col'>
                <p>{info.name}</p>
                <p>{info.location}<Image src={location} alt="icon" className='ml-3' ></Image></p>
                <p>{info.phone}<Image src={phone} alt="icon"       className='ml-3' ></Image></p>
            </div>
        </div>
    )
}