'use client'

import Image from "next/image"

import notification from "../../Icons/patient/notifications.svg"
import menu from "../../Icons/patient/Menu.svg"
import profilePlaceholder from "../../Icons/patient/User.png"
import { useRouter } from "next/navigation"
import { useState } from "react"
import type { Dispatch, SetStateAction } from "react"

function LargeWindow({ onSignout }: { onSignout: () => void })
{
    return <ul className="list-none cursor-pointer  *:hover:underline w-full flex flex-row flex-row-reverse justify-baseline items-center gap-8">
            <li><a href="/pharmacy">الرئيسية</a></li>
            <li><a href="/pharmacy/requests">سجل الطلبات</a></li>
            <li><a href="/pharmacy/pharmacies">الصيدليات</a></li>
            <li><a href="/pharmacy/profile">حسابي</a></li>
            <li onClick={onSignout}>تسجيل الخروج</li>
        </ul>
}

function SmallWindow({setter} : {setter : Dispatch<SetStateAction<boolean>>})
{
    return <div className=" flex flex-row flex-row-reverse justify-end gap-5 items-center *:cursor-pointer *:hover:scale-105">
        <Image src={notification} alt="notification" />
        <Image src={menu} alt="menu" onClick={() => setter((current) => !current)} />
    </div>
}

function SideBar({
    hide,
    onSignout,
}: {
    hide: boolean
    onSignout: () => void
})
{
    return <div className={`fixed  bg-primary ${(hide)?"hidden":"flex"} w-[40%] transition-all left-0 top-[8%]  h-[92%] py-4 px-4 text-center gap-4  flex-col justify-between items-center`}>
        <ul className="list-none flex flex-col justify-center gap-4 *:py-2 w-4/5 text-center *:border-b-[0.5px] *:border-b-accent">
            <li><a href="/pharmacy">الرئيسية</a></li>
            <li><a href="#">سجل الطلبات</a></li>
            <li><a href="/pharmacy/pharmacies">الصيدليات</a></li>
            <li><a href="/pharmacy/profile">حسابي</a></li>
        </ul>
        <button className="text-2xl! font-bold!" onClick={onSignout}>تسجيل الخروج</button>
    </div>
}

export default function Nav({image} : {image?: string | null})
{
    const router = useRouter()
    const [hideState, setHideState] = useState(true)
    const [failedImage, setFailedImage] = useState<string | null>(null)
    const profileImage = image?.trim() && image !== failedImage ? image : profilePlaceholder
    const handleSignout = async () => {
        const response = await fetch("/api/auth/signout", {
            method: "POST"
        })
        if (!response.ok) {
            throw new Error("Failed to sign out.")
        }
        router.replace("/login")
        router.refresh()
    }

    return<div className="fixed z-10 text-white w-full text-xl py-2 px-5 flex flex-row flex-row-reverse min-[769px]:flex-row gap-20 items-center bg-primary ">
        <Image
            src={profileImage}
            alt="profile"
            className="size-14 shrink-1 cursor-pointer rounded-full bg-white"
            height={56}
            onClick={() => router.push("/pharmacy/profile")}
            onError={() => setFailedImage(image ?? null)}
            unoptimized
            width={56}
        />
        <div className="w-full">
            <div className="min-[769px]:hidden">
                <SmallWindow setter={setHideState} />
                <SideBar hide={hideState} onSignout={handleSignout} />
            </div>
            <div className="hidden min-[769px]:block">
                <LargeWindow onSignout={handleSignout} />
            </div>
        </div>
    </div>
}