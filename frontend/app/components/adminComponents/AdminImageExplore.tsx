"use client";

import { useEffect, useState } from "react";
import type { ChangeEvent, FormEvent } from "react";
import { useRouter } from "next/navigation";
import { toast } from "react-toastify";
import ImageEditForm from "../pharmacyComponents/profile/ImageEditForm";

type AdminImageExploreProps = {
    img: string | null;
    onClose: () => void;
};

type ImageUpdateResponse = {
    success?: boolean;
    message?: string;
};

export default function AdminImageExplore({ img, onClose }: AdminImageExploreProps) {
    const router = useRouter();
    const [selectedImage, setSelectedImage] = useState<File | null>(null);
    const [previewUrl, setPreviewUrl] = useState<string | null>(null);
    const [loading, setLoading] = useState(false);

    useEffect(() => {
        return () => {
            if (previewUrl) URL.revokeObjectURL(previewUrl);
        };
    }, [previewUrl]);

    function handleImageChange(event: ChangeEvent<HTMLInputElement>) {
        const file = event.target.files?.[0] ?? null;
        if (file) {
            setSelectedImage(file);
            setPreviewUrl(URL.createObjectURL(file));
        }
    }

    async function handleSubmit(event: FormEvent<HTMLFormElement>) {
        event.preventDefault();
        if (!selectedImage || loading) return;

        setLoading(true);
        try {
            const response = await fetch("/api/admin/changeImg", {
                method: "POST",
                headers: { "Content-Type": selectedImage.type },
                body: selectedImage,
            });
            const result = await response.json() as ImageUpdateResponse;
            if (!response.ok || !result.success) {
                throw new Error(result.message || "تعذر تحديث صورة المدير.");
            }

            toast.success("تم تحديث صورة المدير بنجاح.");
            onClose();
            router.refresh();
        } catch (submitError) {
            toast.error(
                submitError instanceof Error
                    ? submitError.message
                    : "حدث خطأ أثناء تحديث الصورة.",
            );
        } finally {
            setLoading(false);
        }
    }

    return (
        <div
            className="fixed inset-0 z-[1100] flex items-center justify-center bg-primary/60 p-4 backdrop-blur-sm"
            onMouseDown={(event) => {
                if (event.target === event.currentTarget) onClose();
            }}
        >
            <section
                aria-labelledby="admin-image-title"
                aria-modal="true"
                className="max-h-[calc(100dvh-2rem)] w-full max-w-lg overflow-y-auto rounded-3xl bg-white text-primary shadow-2xl"
                dir="rtl"
                role="dialog"
            >
                <header className="flex items-start justify-between gap-4 border-b border-stroke bg-background/70 p-5 sm:p-6">
                    <div>
                        <p className="mb-1 text-sm font-bold text-accent-3">
                            الملف الشخصي للمدير
                        </p>
                        <h2 className="text-xl font-bold sm:text-2xl" id="admin-image-title">
                            صورة المدير
                        </h2>
                        <p className="mt-2 text-sm text-grey">
                            اعرض الصورة الحالية أو اختر صورة جديدة.
                        </p>
                    </div>
                    <button
                        aria-label="إغلاق"
                        className="grid size-10 shrink-0 place-items-center rounded-full border border-stroke text-2xl text-grey transition hover:bg-white hover:text-primary"
                        onClick={onClose}
                        type="button"
                    >
                        ×
                    </button>
                </header>
                <ImageEditForm
                    fileInputId="admin-image-file"
                    image={img}
                    imageLabel="المدير"
                    loading={loading}
                    onClose={onClose}
                    onImageChange={handleImageChange}
                    onSubmit={handleSubmit}
                    previewUrl={previewUrl}
                    selectedImage={selectedImage}
                />
            </section>
        </div>
    );
}
