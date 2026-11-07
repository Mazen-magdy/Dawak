'use client'
import Image from 'next/image'

import logo from "../../Icons/logo.svg"
export default function FormHeader()
{

    return(
        <section className='h-40 flex flex-row justify-center'>
            <Image src={logo} alt='logo' className='' />
            <div className='flex flex-col justify-around items-center *:text-center *:!text-5xl text-primary '>
                <h2>Dawak</h2>
                <h2>دواك</h2>
            </div>
        </section>
    )
}