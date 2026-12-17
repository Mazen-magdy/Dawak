import type { Dispatch, SetStateAction } from "react";

type EditHeaderProps = {
    setModify: Dispatch<SetStateAction<boolean>>;
    eyebrow?: string;
    title?: string;
    description?: string;
    titleId?: string;
    closeLabel?: string;
};

export default function EditHeader({
    setModify,
    eyebrow = "الملف الشخصي للصيدلية",
    title = "تعديل البيانات",
    description = "حدّث بيانات التواصل وموقع الصيدلية.",
    titleId = "edit-pharmacy-profile-title",
    closeLabel = "إغلاق نافذة تعديل البيانات",
}: EditHeaderProps) {
    return (
        <header className="flex items-start justify-between gap-4 border-b border-stroke bg-background/70 p-5 sm:p-7">
            <div>
                <p className="mb-1 text-sm font-bold text-accent-3">{eyebrow}</p>
                <h2 className="text-2xl font-bold" id={titleId}>{title}</h2>
                <p className="mt-2 text-sm text-grey">{description}</p>
            </div>
            <button
                aria-label={closeLabel}
                className="grid size-10 shrink-0 place-items-center rounded-full border border-stroke text-2xl text-grey transition hover:bg-white hover:text-primary"
                onClick={() => setModify(false)}
                type="button"
            >
                ×
            </button>
        </header>
    );
}
