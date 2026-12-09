"use client";

import { useState } from "react";
import type { FormEvent } from "react";
import { toast } from "react-toastify";
import Image from "next/image";
import eyeIcon from "../../../Icons/signupIcons/eye_svgrepo.com.svg";

type EditPasswordProps = {
    onClose: () => void;
};

const inputClassName =
    "mt-2 w-full rounded-xl border border-stroke bg-background px-4 py-3 text-left text-primary outline-none transition focus:border-accent focus:ring-4 focus:ring-accent/15";

export default function EditPassword({ onClose }: EditPasswordProps) {
    const [currentPassword, setCurrentPassword] = useState("");
    const [newPassword, setNewPassword] = useState("");
    const [showCurrentPassword, setShowCurrentPassword] = useState(false);
    const [showNewPassword, setShowNewPassword] = useState(false);
    const [loading, setLoading]  = useState(false);
    async function handleSubmit(event: FormEvent<HTMLFormElement>) {
        setLoading(true);
        event.preventDefault();
        try{
            console.log(currentPassword,newPassword);
            const res = await fetch('/api/patient/changePassword',{
                method : "POST",
                headers: {
                    "Content-Type": "application/json",
                },
                body : JSON.stringify({
                    currentPassword : currentPassword,
                    newPassword : newPassword
                })
            })
            const result = await res.json();
            console.log(result)
            if(result.status){
                onClose();
                toast.success("تم تغيير البريد الإلكتروني بنجاح");
            }
            else{
                toast.error("حدث خطأ");
            }
            setLoading(false);
        }
        catch(e){
            setLoading(false);
        }
    }

    return (
        <div
            className="fixed inset-0 z-[1000] flex items-center justify-center bg-primary/45 p-4 backdrop-blur-sm"
            onMouseDown={(event) => {
                if (event.target === event.currentTarget) onClose();
            }}
        >
            <section
                aria-labelledby="edit-password-title"
                aria-modal="true"
                className="w-full max-w-lg overflow-hidden rounded-3xl bg-white text-primary shadow-2xl ring-1 ring-black/5"
                dir="rtl"
                role="dialog"
            >
                <header className="flex items-start justify-between gap-4 border-b border-stroke bg-background/70 p-5 sm:p-7">
                    <div>
                        <p className="mb-1 text-sm font-bold text-accent-3">
                            الأمان والخصوصية
                        </p>
                        <h2 className="text-2xl font-bold" id="edit-password-title">
                            تعديل كلمة المرور
                        </h2>
                        <p className="mt-2 text-sm text-grey">
                            أدخل كلمة المرور الحالية ثم اختر كلمة مرور جديدة.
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

                <form className="space-y-5 p-5 sm:p-7" onSubmit={handleSubmit}>
                    <label className="block text-sm font-bold text-grey-dark" htmlFor="current-password">
                        كلمة المرور الحالية
                        <div className="relative">
                            <input
                                autoComplete="current-password"
                                className={`${inputClassName} pr-12`}
                                dir="ltr"
                                id="current-password"
                                name="currentPassword"
                                onChange={(event) => setCurrentPassword(event.target.value)}
                                placeholder="أدخل كلمة المرور الحالية"
                                required
                                type={showCurrentPassword ? "text" : "password"}
                                value={currentPassword}
                            />
                            <button
                                aria-label={showCurrentPassword ? "Hide current password" : "Show current password"}
                                className="absolute right-3 top-1/2 w-auto! -translate-y-1/2 cursor-pointer border-0"
                                onClick={() => setShowCurrentPassword((visible) => !visible)}
                                type="button"
                            >
                                <Image src={eyeIcon} alt="" aria-hidden="true" />
                            </button>
                        </div>
                    </label>

                    <label className="block text-sm font-bold text-grey-dark" htmlFor="new-password">
                        كلمة المرور الجديدة
                        <div className="relative">
                            <input
                                autoComplete="new-password"
                                className={`${inputClassName} pr-12`}
                                dir="ltr"
                                id="new-password"
                                minLength={8}
                                name="newPassword"
                                onChange={(event) => setNewPassword(event.target.value)}
                                placeholder="٨ أحرف على الأقل"
                                required
                                type={showNewPassword ? "text" : "password"}
                                value={newPassword}
                            />
                            <button
                                aria-label={showNewPassword ? "Hide new password" : "Show new password"}
                                className="absolute right-3 top-1/2 w-auto! -translate-y-1/2 cursor-pointer border-0"
                                onClick={() => setShowNewPassword((visible) => !visible)}
                                type="button"
                            >
                                <Image src={eyeIcon} alt="" aria-hidden="true" />
                            </button>
                        </div>
                    </label>

                    <div className="flex flex-col-reverse gap-3 border-t border-stroke pt-5 sm:flex-row">
                        <button
                            className="min-h-12 flex-1 rounded-xl border border-stroke px-5 font-bold text-grey-dark transition hover:bg-background"
                            onClick={onClose}
                            type="button"
                        >
                            إلغاء
                        </button>
                        <button
                            className="min-h-12 flex-1 rounded-xl bg-primary px-5 font-bold text-white transition hover:bg-accent-2"
                            type="submit"
                        >
                        {loading? "جاري تحديث كلمة المرور" : "تحديث كلمة المرور"} 
                        </button>
                    </div>
                </form>
            </section>
        </div>
    );
}
