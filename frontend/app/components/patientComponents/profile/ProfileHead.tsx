import Image from "next/image"
import edit from "../../../Icons/patient/edit.svg"
import user from "../../../Icons/patient/User.png"
import type { UserData } from "@/app/patient/getUserData";

type ProfileHeadProps = Pick<UserData, "name" | "img">;
export default function ProfileHead(HeadData : ProfileHeadProps ){
    return<div className="w-full flex flex-col gap-4 justify-center items-center">
        
        <Image
            src={HeadData.img || user}
            alt="profile_image"
            className="rounded-full size-80"
        />
        <h1>{HeadData.name}</h1>
        <button className="flex flex-row flex-row-reverse gap-4 cursor-pointer">تعديل بياناتك <Image src={edit} alt="edit" /></button>
    </div>
}