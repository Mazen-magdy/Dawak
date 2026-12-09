import { Dispatch, SetStateAction } from "react";

export default function({setModify} : {setModify :Dispatch<SetStateAction<boolean>>}){
    return<header className="flex items-start justify-between gap-4 border-b border-stroke bg-background/70 p-5 sm:p-7">
        <div>
            <p className="mb-1 text-sm font-bold text-accent-3">
                الملف الشخصي
            </p>
            <h2
                className="text-2xl font-bold text-primary"
                id="edit-profile-title"
            >
                تعديل البيانات الشخصية
            </h2>
            <p className="mt-2 text-sm text-grey">
                حدّث معلومات التواصل والعنوان المرتبط بحسابك.
            </p>
        </div>
        <button
            aria-label="إغلاق نافذة تعديل البيانات"
            className="flex size-10 shrink-0 items-center justify-center rounded-full border border-stroke text-xl text-grey transition hover:bg-background hover:text-primary"
            onClick={() => setModify(false)}
            type="button"
        >
            ×
        </button>
    </header>

}