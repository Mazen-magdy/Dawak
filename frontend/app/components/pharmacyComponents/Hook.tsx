import {Connected, Disconnected} from "./HookComponents/Connected"
import Image from "next/image"
import location from "../../Icons/pharmacy/location.svg"
type userData = {
    name : string,
    address : string,
    id : string,
    status : string
}

export default function Hook(userData : userData)
{
    return<div className="flex flex-col gap-4" id="home">
    <div className="!w-full gap-3 card p-6 *:text-background *:text-right flex flex-col items-end bg-primary rounded-2xl p-3">
        <div className="flex flex-row flex-row-reverse justify-between w-full items-center">
            <h1 className="p-0 !text-4xl">👋{userData.name} مرحباً</h1>
            {userData.status == 'active'? <Connected /> : <Disconnected />}
        </div>
        <p className="text-accent! flex text-lg! flex-row flex-row-reverse gap-3"><Image src={location} className="w-4" alt="location" />{userData.address}</p>
    </div>
    </div>
}