'use client'

import Image from "next/image"
import edit from "../../../Icons/patient/edit.svg"
import user from "../../../Icons/patient/User.png"
import type { UserData } from "@/app/patient/getUserData";
import { useState } from "react";
import EditProfile from "./EditProfile";
import ImageExplore from "./ImageExplore";

export type ProfileHeadProps = Pick<UserData, "name" | "img" |"phone" | "address">;
export default function ProfileHead(HeadData : ProfileHeadProps ){

    const [modify, setModify] = useState(false);
    const [imgExplore, setImgExplore] = useState(false);
    return<div className="w-full flex flex-col gap-4 justify-center items-center">
        {modify? <EditProfile setModify={setModify} profileData={HeadData} /> : ''}
        {imgExplore && (
            <ImageExplore
                img={HeadData.img}
                onClose={() => setImgExplore(false)}
            />
        )}
        <div className="relative size-80 shrink-0 overflow-hidden rounded-full">
            <div
                onClick={(e) => setImgExplore((current)=>true)}
            >
                <Image
                src={HeadData.img || user}
                fill
                sizes="320px"
                alt="profile_image"
                className="object-cover curosr-pointer"
                />
            </div>
        </div>
        <h1>{HeadData.name}</h1>
        <button
            className="flex flex-row flex-row-reverse gap-4 cursor-pointer"
            onClick={(e)=>{setModify((current) => true)}}
        >تعديل بياناتك <Image src={edit} alt="edit" /></button>
    </div>
}