"use client";

import Image from "next/image";
import editIcon from "../../Icons/patient/edit.svg";
import placeholder from "../../Icons/pharmacy/image.jpeg";
import type { AdminProfile } from "../../admin/getAdminProfile";

type AdminProfileHeadProps = {
    profile: AdminProfile;
    onEdit: () => void;
    onImageEdit: () => void;
};

export default function AdminProfileHead({
    profile,
    onEdit,
    onImageEdit,
}: AdminProfileHeadProps) {
    return (
        <div className="relative flex w-full flex-col items-center gap-4">
            <div className="relative h-70 w-full">
                <Image
                    alt="صورة المدير"
                    className="h-full w-auto! place-self-center"
                    fill
                    src={profile.img || placeholder}
                    unoptimized
                />
                <button
                    aria-label="تعديل صورة المدير"
                    className="absolute bottom-4 left-6 grid size-12 place-items-center rounded-full bg-white p-3 shadow-md transition hover:scale-105"
                    onClick={onImageEdit}
                    type="button"
                >
                    <Image
                        alt=""
                        aria-hidden="true"
                        className="size-6"
                        src={editIcon}
                    />
                </button>
            </div>
            <div className="flex w-full flex-row-reverse items-center justify-between px-8">
                <h1>{profile.name}</h1>
                <button
                    className="flex flex-row-reverse items-center gap-3 rounded-xl px-4 py-2 font-bold text-primary transition hover:bg-white"
                    onClick={onEdit}
                    type="button"
                >
                    تعديل بياناتك
                    <Image
                        alt=""
                        aria-hidden="true"
                        className="size-5"
                        src={editIcon}
                    />
                </button>
            </div>
        </div>
    );
}
