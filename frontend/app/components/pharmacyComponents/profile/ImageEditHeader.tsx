type ImageEditHeaderProps = {
    onClose: () => void;
};

export default function ImageEditHeader({ onClose }: ImageEditHeaderProps) {
    return (
        <header className="flex items-start justify-between gap-4 border-b border-stroke bg-background/70 p-5 sm:p-6">
            <div>
                <p className="mb-1 text-sm font-bold text-accent-3">
                    الملف الشخصي للصيدلية
                </p>
                <h2 className="text-xl font-bold sm:text-2xl" id="pharmacy-image-title">
                    صورة الصيدلية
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
    );
}
