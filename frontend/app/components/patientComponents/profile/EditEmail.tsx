"use client";

import { useState } from "react";
import type { FormEvent } from "react";
import { toast } from "react-toastify";
import OtpInput from "../../loginComponents/forgetpassword/OtpInput";

type EditEmailProps = {
    onClose: () => void;
};

const inputClassName =
    "mt-2 w-full rounded-xl border border-stroke bg-background px-4 py-3 text-left text-primary outline-none transition focus:border-accent focus:ring-4 focus:ring-accent/15";

export default function EditEmail({ onClose }: EditEmailProps) {
    const [email, setEmail] = useState("");
    const [loading, setLoading] = useState(false);
    const [verify, setVerify] = useState(0);
    const [otp, setOtp] = useState("");
    async function handleSubmit(event: FormEvent<HTMLFormElement>) {
        setLoading(true);
        event.preventDefault();
        try{
            console.log(email);
            if(!verify){

                const res = await fetch('/api/patient/changeEmail',{
                    method : "POST",
                    headers: {
                        "Content-Type": "application/json",
                    },
                    body : JSON.stringify({
                        email : email
                    })
                })
                const result = await res.json();
                console.log(result)
                if(result.status){
                    setVerify(1)
                    // onClose();
                    // toast.success("تم تغيير البريد الإلكتروني بنجاح");
                }
                else{
                    toast.error("حدث خطأ");
                }
                setLoading(false);
            }
            else{
                const res = await fetch('/api/patient/verify-email-otp',{
                    method : "POST",
                    headers: {
                        "Content-Type": "application/json",
                    },
                    body : JSON.stringify({
                        email : email,
                        otp : otp
                    })
                })
                const result = await res.json();
                console.log(result)
                if(result.success){
                    onClose();
                    toast.success("تم تغيير البريد الإلكتروني بنجاح");
                }
                else{
                    toast.error("حدث خطأ");
                }
                setLoading(false);
            }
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
                aria-labelledby="edit-email-title"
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
                        <h2 className="text-2xl font-bold" id="edit-email-title">
                            تعديل البريد الإلكتروني
                        </h2>
                        <p className="mt-2 text-sm text-grey">
                            أدخل البريد الإلكتروني الجديد لحسابك.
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

                <form className="space-y-6 p-5 sm:p-7" onSubmit={handleSubmit}>
                    {!verify ? 
                    <label className="block text-sm font-bold text-grey-dark" htmlFor="new-email">
                        البريد الإلكتروني الجديد
                        <input
                            autoComplete="email"
                            className={inputClassName}
                            dir="ltr"
                            id="new-email"
                            name="email"
                            onChange={(event) => setEmail(event.target.value)}
                            placeholder="name@example.com"
                            required
                            type="email"
                            value={email}
                            />
                    </label>
                    : <OtpInput value={otp} onChange={setOtp} /> }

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
                        {loading? "جاري التحديث" : "تحديث البريد الإلكتروني"} 
                        </button>
                    </div>
                </form>
            </section>
        </div>
    );
}
