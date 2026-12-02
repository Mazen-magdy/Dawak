import Image from "next/image"
import edit from "../../../Icons/patient/edit.svg"
import image from "../../../Icons/pharmacy/image.jpeg"
import type { UserData } from "@/app/patient/getUserData";

type ProfileHeadProps = Pick<UserData, "name" | "img">;
export default function ProfileHead(HeadData : ProfileHeadProps ){
    return<div className="relative w-full flex flex-col gap-4 items-center">
        
        <Image
            src={HeadData.img || image}
            alt="profile_image"
            width={733}
            height={245}
            className="block h-70 w-full max-w-full object-cover"
        />
        <div className="flex w-full flex-row flex-row-reverse justify-between px-8 items-center">
            <h1 className="">{HeadData.name}</h1>
            <button className="absolute bottom-8 left-8 size-fit p-3 hover:opacity-80 transition-all bg-white cursor-pointer rounded-full"><Image src={edit} alt="edit" className="m-auto w-6" /></button>
        </div>
    </div>
}