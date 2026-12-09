"use client";

import Image from "next/image";
import { useEffect, useState } from "react";
import type { ChangeEvent, FormEvent } from "react";
import ImageEditHeader from "./ImageEditHeader";
import ImageEditForm from "./ImageEditForm";
import { POST } from "@/app/api/auth/login/route";
import { toast } from "react-toastify";
import { refresh } from "next/cache";
import { redirect } from "next/dist/server/api-utils";

type ImageExploreProps = {
    img: string;
    onClose: () => void;
};

export default function ImageExplore({
    img,
    onClose,
}: ImageExploreProps) {
    const [selectedImage, setSelectedImage] = useState<File | null>(null);
    const [previewUrl, setPreviewUrl] = useState<string | null>(null);
    const [changed, setChanged] = useState(false);
    const [loading, setLoading] = useState(false);
    useEffect(() => {
        return () => {
            if (previewUrl) URL.revokeObjectURL(previewUrl);
        };
    }, [previewUrl]);

    function handleImageChange(event: ChangeEvent<HTMLInputElement>) {
        const file = event.target.files?.[0] ?? null;
        if (file) {
            setChanged(true);
            setSelectedImage(file);
            setPreviewUrl(URL.createObjectURL(file));
        }
    }

    async function handleSubmit(event: FormEvent<HTMLFormElement>) {
        event.preventDefault();
        setLoading(true);
        if (selectedImage) {
            const res = await fetch('/api/patient/changeImg', {
                method : "POST",
                body : selectedImage
            })
            const data = await res.json();
            console.log(data);
            if(data.status){
                onClose();
                toast.success("تم الحفظ بنجاح")
                // window.location.reload();
            }
        };
        setLoading(false);

    }

    return (
        <div
            className="fixed inset-0 z-[1100] flex items-center justify-center bg-primary/60 p-4 backdrop-blur-sm"
            onMouseDown={(event) => {
                if (event.target === event.currentTarget) onClose();
            }}
        >
            <section
                aria-labelledby="profile-image-title"
                aria-modal="true"
                className="w-full max-w-lg overflow-hidden rounded-3xl bg-white text-primary shadow-2xl"
                dir="rtl"
                role="dialog"
            >
                <ImageEditHeader onClose={onClose} />
                <ImageEditForm 
                    handleImageChange={handleImageChange}
                    handleSubmit={handleSubmit}
                    img={img}
                    onClose={onClose}
                    onSubmit={onsubmit}
                    previewUrl={previewUrl}
                    selectedImage={selectedImage}
                    changed = {changed}
                    loading = {loading}
                />
            </section>
        </div>
    );
}
