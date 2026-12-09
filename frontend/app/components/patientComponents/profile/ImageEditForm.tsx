import Image from "next/image"
import type { ChangeEvent, FormEvent } from "react";

import userPlaceholder from "../../../Icons/patient/User.png";


type ImageFormProps = {
    handleSubmit: (event: FormEvent<HTMLFormElement>) => void;
    previewUrl : string | null,
    img : string,
    selectedImage: File | null,
    handleImageChange: (event: ChangeEvent<HTMLInputElement>) => void;
    onClose : ()=>void,
    onSubmit : ((this: Window, ev: SubmitEvent) => any) | null
    changed : boolean,
    loading : boolean
}

export default function ImageEditForm({handleSubmit, previewUrl, img ,selectedImage, handleImageChange, onClose, onSubmit, changed, loading} : ImageFormProps){
    return <>
        <form className="space-y-5 p-5 sm:p-6" onSubmit={handleSubmit}>
        <div className="relative mx-auto aspect-square w-full max-w-80 overflow-hidden rounded-2xl bg-background">
            <Image
                alt="معاينة الصورة الشخصية"
                className="object-contain"
                fill
                sizes="(max-width: 640px) 90vw, 320px"
                src={previewUrl || img || userPlaceholder}
                unoptimized={Boolean(previewUrl)}
            />
        </div>

        <div className="space-y-3">
            <label
                className="flex min-h-14 cursor-pointer items-center justify-center gap-2 rounded-xl border border-accent/50 bg-background px-4 py-3 text-center font-bold text-primary transition hover:bg-state-color-blue"
                htmlFor="profile-image-file"
            >
                <span aria-hidden="true">＋</span>
                {selectedImage ? "اختيار صورة أخرى" : "اختيار صورة جديدة"}
            </label>
            <input
                accept="image/*"
                className="sr-only"
                id="profile-image-file"
                onChange={handleImageChange}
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
                إغلاق
            </button>
            <button
                className="min-h-12 flex-1 rounded-xl bg-accent-3 px-5 font-bold text-white transition hover:bg-accent-2 disabled:cursor-not-allowed disabled:opacity-50"
                type="submit"
                disabled={!changed}
            >
                {loading? "يتم الحفظ..." : "حفظ الصورة"}
            </button>
        </footer>
    </form>
    </>
}