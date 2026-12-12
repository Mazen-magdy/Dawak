'use client'

import Image from "next/image"

import notification from "../../Icons/patient/notifications.svg"
import menu from "../../Icons/patient/Menu.svg"
import profilePlaceholder from "../../Icons/patient/User.png"
import { useRouter } from "next/navigation"
import { useState } from "react"
import type { Dispatch, SetStateAction } from "react"
import { redirect } from "next/navigation"

function LargeWindow()
{
    return <ul className="list-none cursor-pointer  *:hover:underline w-full flex flex-row flex-row-reverse justify-baseline items-center gap-8">
            <li><a href="/patient">الرئيسية</a></li>
            <li><a href="/patient/requests">سجل الطلبات</a></li>
            <li><a href="/patient/pharmacies">الصيدليات</a></li>
            <li><a href="/patient/profile">حسابي</a></li>
            <li onClick={Signout}>تسجيل الخروج</li>
        </ul>
}

function SmallWindow({setter, state} : {setter : Dispatch<SetStateAction<number>>, state :number})
{
    return <div className=" flex flex-row flex-row-reverse justify-end gap-5 items-center *:cursor-pointer *:hover:scale-105">
        <Image src={notification} alt="notification" />
        <Image src={menu} alt="menu" onClick={()=> setter(!state as unknown as number)}/>
    </div>
}

function SideBar({hide} : {hide :number})
{
    return <div className={`fixed  bg-primary ${(hide)?"hidden":"flex"} w-[40%] transition-all left-0 top-[8%]  h-[92%] py-4 px-4 text-center gap-4  flex-col justify-between items-center`}>
        <ul className="list-none flex flex-col justify-center gap-4 *:py-2 w-4/5 text-center *:border-b-[0.5px] *:border-b-accent">
            <li><a href="/patient">الرئيسية</a></li>
            <li><a href="/patient/requests">سجل الطلبات</a></li>
            <li><a href="/pharmacy/pharmacies">الصيدليات</a></li>
            <li><a href="/patient/profile">حسابي</a></li>
        </ul>
        <button className="text-2xl! font-bold!" onClick={Signout}>تسجيل الخروج</button>
    </div>
}

export async function Signout(){
    console.log("logout")
    const res = fetch("/api/auth/signout", {
        method: "POST"
    })
    const payload = (await res).json;
    console.log(payload);
    redirect("/login")
}

export default function Nav({ image }: { image?: string | null })
{
    const router = useRouter()
    const [hideState, setHideState] = useState(1);
    const [failedImage, setFailedImage] = useState<string | null>(null)
    const profileImage = image?.trim() && image !== failedImage ? image : profilePlaceholder

    return<div className="fixed z-10 text-white w-full text-xl py-2 px-5 flex flex-row flex-row-reverse min-[769px]:flex-row gap-20 items-center bg-primary ">
        <Image
            src={profileImage}
            alt="profile"
            className="size-14 shrink-1 cursor-pointer rounded-full bg-white"
            height={56}
            onClick={() => router.push('/patient/profile')}
            onError={() => setFailedImage(image ?? null)}
            unoptimized
            width={56}
        />
        <div className="w-full">
            <div className="min-[769px]:hidden">
                <SmallWindow setter={setHideState} state={hideState} />
                <SideBar hide={hideState} />      
            </div>
            <div className="hidden min-[769px]:block">
                <LargeWindow />
            </div>
        </div>
    </div>
}