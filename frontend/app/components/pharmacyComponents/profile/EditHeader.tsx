import type { Dispatch, SetStateAction } from "react";

type EditHeaderProps = {
    setModify: Dispatch<SetStateAction<boolean>>;
};

export default function EditHeader({ setModify }: EditHeaderProps) {
    return (
        <header className="flex items-start justify-between gap-4 border-b border-stroke bg-background/70 p-5 sm:p-7">
            <div>
                <p className="mb-1 text-sm font-bold text-accent-3">
                    الملف الشخصي للصيدلية
                </p>
                <h2 className="text-2xl font-bold" id="edit-pharmacy-profile-title">
                    تعديل البيانات
                </h2>
                <p className="mt-2 text-sm text-grey">
                    حدّث بيانات التواصل وموقع الصيدلية.
                </p>
            </div>
            <button
                aria-label="إغلاق نافذة تعديل البيانات"
                className="grid size-10 shrink-0 place-items-center rounded-full border border-stroke text-2xl text-grey transition hover:bg-white hover:text-primary"
                onClick={() => setModify(false)}
                type="button"
            >
                ×
            </button>
        </header>
    );
}
