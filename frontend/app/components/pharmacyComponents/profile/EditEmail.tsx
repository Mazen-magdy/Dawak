"use client";

import { useState } from "react";
import type { FormEvent } from "react";
import { useRouter } from "next/navigation";
import { toast } from "react-toastify";

type EditEmailProps = {
    onClose: () => void;
};

const inputClassName =
    "mt-2 w-full rounded-xl border border-stroke bg-background px-4 py-3 text-left text-primary outline-none transition focus:border-accent focus:ring-4 focus:ring-accent/15";

export default function EditEmail({ onClose }: EditEmailProps) {
    const router = useRouter();
    const [email, setEmail] = useState("");
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");

    async function handleSubmit(event: FormEvent<HTMLFormElement>) {
        event.preventDefault();
        setLoading(true);
        setError("");

        try {
            const response = await fetch("/api/pharmacy/changeEmail", {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                },
                body: JSON.stringify({ email }),
            });
            const result = await response.json();
            console.log(result);
            if (!response.ok || !result.success) {
                throw new Error(result.message || "تعذر تحديث البريد الإلكتروني.");
            }

            onClose();
            toast.success("تم تحديث البريد الإلكتروني بنجاح.");
            router.refresh();
        } catch (submitError) {
            const message = submitError instanceof Error
                ? submitError.message
                : "حدث خطأ أثناء تحديث البريد الإلكتروني.";
            setError(message);
            toast.error(message);
        } finally {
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
                aria-labelledby="edit-pharmacy-email-title"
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
                        <h2 className="text-2xl font-bold" id="edit-pharmacy-email-title">
                            تعديل البريد الإلكتروني
                        </h2>
                        <p className="mt-2 text-sm text-grey">
                            أدخل البريد الإلكتروني الجديد لحساب الصيدلية.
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
                    <label className="block text-sm font-bold text-grey-dark" htmlFor="pharmacy-new-email">
                        البريد الإلكتروني الجديد
                        <input
                            autoComplete="email"
                            className={inputClassName}
                            dir="ltr"
                            id="pharmacy-new-email"
                            name="email"
                            onChange={(event) => setEmail(event.target.value)}
                            placeholder="name@example.com"
                            required
                            type="email"
                            value={email}
                        />
                    </label>

                    {error && (
                        <p className="text-sm text-error" role="alert">{error}</p>
                    )}

                    <div className="flex flex-col-reverse gap-3 border-t border-stroke pt-5 sm:flex-row">
                        <button
                            className="min-h-12 flex-1 rounded-xl border border-stroke px-5 font-bold text-grey-dark transition hover:bg-background"
                            onClick={onClose}
                            type="button"
                        >
                            إلغاء
                        </button>
                        <button
                            className="min-h-12 flex-1 rounded-xl bg-primary px-5 font-bold text-white transition hover:bg-accent-2 disabled:cursor-not-allowed disabled:opacity-60"
                            disabled={loading}
                            type="submit"
                        >
                            {loading ? "جارٍ التحديث..." : "تحديث البريد الإلكتروني"}
                        </button>
                    </div>
                </form>
            </section>
        </div>
    );
}
