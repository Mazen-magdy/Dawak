'use client'

import {Connected, Disconnected} from "./HookComponents/Connected"
import Image from "next/image"
import location from "../../Icons/pharmacy/location.svg"
import {useConnectionContext} from "../../pharmacy/context"
type userData = {
    name : string,
    address : string,
    id : string,
    status : string
}

export default function Hook(userData : userData)
{
    const {connectionState, setConnectionState} = useConnectionContext();

    const connectionLabel = {
        connecting: 'جاري الاتصال',
        connected: 'متصل مباشرة',
        disconnected: 'انقطع الاتصال',
        error: 'تعذر الاتصال',
    }[connectionState]

    const connectionColor = {
        connecting: 'bg-grey',
        connected: 'bg-accent-2',
        disconnected: 'bg-error',
        error: 'bg-error',
    }[connectionState]
    const TextColor = {
        connecting: 'text-primary',
        connected: 'text-white',
        disconnected: 'text-error',
        error: 'text-error',
    }[connectionState]
    const ContainterColor = {
        connecting: 'bg-grey',
        connected: 'bg-accent-3',
        disconnected: 'bg-state-color-red',
        error: 'bg-state-color-red',
    }[connectionState]

    return<div className="flex flex-col gap-4" id="home">
    <div className="!w-full gap-3 card p-6 *:text-background *:text-right flex flex-col items-end bg-primary rounded-2xl p-3">
        <div className="flex flex-row flex-row-reverse justify-between w-full items-center">
            <h1 className="p-0 !text-4xl">👋{userData.name} مرحباً</h1>
            {/* {userData.status == 'active'? <Connected /> : <Disconnected />}
             */}
            <div aria-live="polite" className={`${TextColor} ${ContainterColor}  rounded-2xl w-fit p-4 h-6 flex flex-row items-center justify-between gap-4 text-sm `}>
                {connectionLabel}
                <span className={`h-2.5 w-2.5 rounded-full ${connectionColor}`} />
            </div>
        </div>
        <p className="text-accent! flex text-lg! flex-row flex-row-reverse gap-3"><Image src={location} className="w-4" alt="location" />{userData.address}</p>
    </div>
    </div>
}