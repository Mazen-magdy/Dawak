"use client";

import Image from "next/image";
import { useState } from "react";
import edit from "../../../Icons/patient/edit.svg";
import placeholder from "../../../Icons/pharmacy/image.jpeg";
import type { UserData } from "@/app/pharmacy/getUserData";
import EditProfile from "./EditProfile";
import ImageExplore from "./ImageExplore";

export type PharmacyProfileHeadProps = Pick<
    UserData,
    "name" | "img" | "image" | "phone" | "address" | "latitude" | "longitude"
>;

type ProfileHeadProps = {
    profileData: PharmacyProfileHeadProps;
};

export default function ProfileHead({ profileData }: ProfileHeadProps) {
    const [modify, setModify] = useState(false);
    const [imageExplore, setImageExplore] = useState(false);
    const profileImage = profileData.image ?? profileData.img ?? placeholder;

    return (
        <div className="relative flex w-full flex-col items-center gap-4">
            {modify && (
                <EditProfile
                    profileData={profileData}
                    setModify={setModify}
                />
            )}
            {imageExplore && (
                <ImageExplore
                    img={profileData.image ?? profileData.img}
                    onClose={() => setImageExplore(false)}
                />
            )}
            <div className="relative h-70 w-full">
                <Image
                    alt="صورة الصيدلية"
                    className="object-cover"
                    fill
                    sizes="100vw"
                    src={profileImage}
                    unoptimized
                />
                <button
                    aria-label="تغيير صورة الصيدلية"
                    className="absolute bottom-4 left-6 grid size-12 place-items-center rounded-full bg-white p-3 shadow-md transition hover:scale-105"
                    onClick={() => setImageExplore(true)}
                    type="button"
                >
                    <Image src={edit} alt="" aria-hidden="true" className="size-6" />
                </button>
            </div>
            <div className="flex w-full flex-row-reverse items-center justify-between px-8">
                <h1>{profileData.name}</h1>
                <button
                    className="flex flex-row-reverse items-center gap-3 rounded-xl px-4 py-2 font-bold text-primary transition hover:bg-white"
                    onClick={() => setModify(true)}
                    type="button"
                >
                    تعديل بياناتك
                    <Image src={edit} alt="" aria-hidden="true" className="size-5" />
                </button>
            </div>
        </div>
    );
}
