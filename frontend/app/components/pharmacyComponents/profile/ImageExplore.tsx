"use client";

import { useEffect, useState } from "react";
import type { ChangeEvent, FormEvent } from "react";
import { useRouter } from "next/navigation";
import { toast } from "react-toastify";
import ImageEditForm from "./ImageEditForm";
import ImageEditHeader from "./ImageEditHeader";
import submitImage from "./imageSubmitHandler";

type ImageExploreProps = {
    img: string | null;
    onClose: () => void;
};

export default function ImageExplore({ img, onClose }: ImageExploreProps) {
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
            const result = await submitImage(selectedImage);
            if (!result.success) {
                throw new Error(result.message || "تعذر تحديث صورة الصيدلية.");
            }

            toast.success("تم تحديث صورة الصيدلية بنجاح.");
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
                aria-labelledby="pharmacy-image-title"
                aria-modal="true"
                className="max-h-[calc(100dvh-2rem)] w-full max-w-lg overflow-y-auto rounded-3xl bg-white text-primary shadow-2xl"
                dir="rtl"
                role="dialog"
            >
                <ImageEditHeader onClose={onClose} />
                <ImageEditForm
                    image={img}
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
