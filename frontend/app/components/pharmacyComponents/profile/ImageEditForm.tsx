import Image from "next/image";
import type { ChangeEvent, FormEvent } from "react";
import placeholder from "../../../Icons/pharmacy/image.jpeg";

type ImageEditFormProps = {
    image: string | null;
    previewUrl: string | null;
    selectedImage: File | null;
    loading: boolean;
    imageLabel?: string;
    fileInputId?: string;
    onClose: () => void;
    onImageChange: (event: ChangeEvent<HTMLInputElement>) => void;
    onSubmit: (event: FormEvent<HTMLFormElement>) => void;
};

export default function ImageEditForm({
    image,
    previewUrl,
    selectedImage,
    loading,
    imageLabel = "الصيدلية",
    fileInputId = "pharmacy-image-file",
    onClose,
    onImageChange,
    onSubmit,
}: ImageEditFormProps) {
    return (
        <form className="space-y-5 p-5 sm:p-6" onSubmit={onSubmit}>
            <div className="relative mx-auto aspect-square w-full max-w-80 overflow-hidden rounded-2xl bg-background sm:aspect-[3/1] sm:max-w-none">
                <Image
                    alt={`معاينة صورة ${imageLabel}`}
                    className="h-full w-auto! place-self-center"
                    fill
                    sizes="(max-width: 640px) 90vw, 480px"
                    src={previewUrl || image || placeholder}
                    unoptimized
                />
            </div>

            <div className="space-y-3">
                <label
                    className="flex min-h-14 cursor-pointer items-center justify-center gap-2 rounded-xl border border-accent/50 bg-background px-4 py-3 text-center font-bold text-primary transition hover:bg-state-color-blue"
                    htmlFor={fileInputId}
                >
                    <span aria-hidden="true">＋</span>
                    {selectedImage ? "اختيار صورة أخرى" : "اختيار صورة جديدة"}
                </label>
                <input
                    accept="image/*"
                    className="sr-only"
                    id={fileInputId}
                    onChange={onImageChange}
                    type="file"
                />
                <p
                    aria-live="polite"
                    className="min-h-5 break-all text-center text-sm text-grey"
                >
                    {selectedImage?.name ?? "لم يتم اختيار صورة جديدة"}
                </p>
            </div>

            <footer className="flex flex-col-reverse gap-3 border-t border-stroke pt-5 sm:flex-row">
                <button
                    className="min-h-12 flex-1 rounded-xl border border-stroke px-5 font-bold text-grey-dark transition hover:bg-background"
                    onClick={onClose}
                    type="button"
                >
                    إلغاء
                </button>
                <button
                    className="min-h-12 flex-1 rounded-xl bg-primary px-5 font-bold text-white transition hover:bg-accent-2 disabled:cursor-not-allowed disabled:opacity-60"
                    disabled={!selectedImage || loading}
                    type="submit"
                >
                    {loading ? "جارٍ الحفظ..." : "حفظ الصورة"}
                </button>
            </footer>
        </form>
    );
}
