'use client'

import Image from "next/image"
import { useRouter } from "next/navigation"

import email from "../../../Icons/signupIcons/email_svgrepo.com.svg"
import lock from "../../../Icons/signupIcons/vectorlock.svg"
import arrow from "../../../Icons/patient/viewall.svg"
import logout from "../../../Icons/patient/log out.svg"

export default function Privacy(){
    const router = useRouter()

    async function signOut() {
        const response = await fetch("/api/auth/signout", { method: "POST" })
        if (!response.ok) {
            throw new Error("Failed to sign out.")
        }
        router.replace("/login")
        router.refresh()
    }

    return<div className=' flex text-right flex-col gap-4 justify-center items-center w-full'>
        <h1 className='w-full text-right'>الأمان والخصوصية:</h1>
        <div className='flex flex-col  w-full gap-4 bg-white p-4  rounded-xl'>
            <div className='border-b-2 border-b-stroke pb-3 flex flex-row  gap-4 flex-row-reverse justify-between w-full hover:opacity-70 transition-all cursor-pointer'>
                <div className=" flex flex-row flex-row-reverse items-center gap-4">
                    <Image src={email} alt="email" />
                    <p className="text-xl!">تعديل البريد الاكتروني</p>
                </div>
                <button>
                    <Image src={arrow} alt="arrow" />
                </button>
            </div>
            <div className='flex flex-row  gap-4 flex-row-reverse justify-between w-full hover:opacity-70 transition-all cursor-pointer'>
                <div className="flex flex-row flex-row-reverse items-center gap-4">
                    <Image src={lock} alt="email" />
                    <p className="text-xl!">تعديل كلمة المرور</p>
                </div>
                <button>
                    <Image src={arrow} alt="arrow" />
                </button>
            </div>
        </div>
        <div className="rounded-xl flex flex-row text-error p-4 bg-white w-full justify-baseline gap-4 flex-row-reverse cursor-pointer hover:opacity-70 transition-all" onClick={signOut}>
            <Image src={logout} alt="logout" />
            <p className="text-xl!" >تسجيل الخروج</p>
        </div>
    </div>
}