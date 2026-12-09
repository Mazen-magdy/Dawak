"use client";

import { useState } from "react";
import type { Dispatch, SetStateAction, FormEvent } from "react";
import { useRouter } from "next/navigation";
import { toast } from "react-toastify";
import { MapField } from "../../SignupComponents/pharmacy/Fields";
import type { EditData } from "./EditProfile";
import submitEdit from "./submitHandler";

type EditFormProps = {
    editData: EditData;
    setEditData: Dispatch<SetStateAction<EditData>>;
    setModify: Dispatch<SetStateAction<boolean>>;
};

const fieldClassName =
    "mt-2 w-full rounded-xl border border-stroke bg-background px-4 py-3 text-right text-primary outline-none transition focus:border-accent focus:ring-4 focus:ring-accent/15";

export default function EditForm({
    editData,
    setEditData,
    setModify,
}: EditFormProps) {
    const router = useRouter();
    const [error, setError] = useState("");
    const [loading, setLoading] = useState(false);

    async function handleSubmit(event: FormEvent<HTMLFormElement>) {
        event.preventDefault();
        setLoading(true);
        setError("");

        try {
            const result = await submitEdit(editData);
            if (!result.success) {
                const message = result.message || "تعذر تحديث بيانات الصيدلية.";
                setError(message);
                toast.error(message);
                return;
            }

            setModify(false);
            toast.success("تم تحديث البيانات بنجاح.");
            router.refresh();
        } catch {
            const message = "حدث خطأ أثناء تحديث البيانات.";
            setError(message);
            toast.error(message);
        } finally {
            setLoading(false);
        }
    }

    return (
        <form className="space-y-6 p-5 sm:p-7" onSubmit={handleSubmit}>
            <div className="grid gap-5 sm:grid-cols-2">
                <label className="block text-sm font-bold text-grey-dark">
                    اسم الصيدلية
                    <input
                        autoComplete="organization"
                        className={fieldClassName}
                        name="name"
                        onChange={(event) =>
                            setEditData((current) => ({
                                ...current,
                                name: event.target.value,
                            }))
                        }
                        required
                        value={editData.name}
                    />
                </label>

                <label className="block text-sm font-bold text-grey-dark">
                    رقم الهاتف
                    <input
                        autoComplete="tel"
                        className={fieldClassName}
                        dir="ltr"
                        name="phone"
                        onChange={(event) =>
                            setEditData((current) => ({
                                ...current,
                                phone: event.target.value,
                            }))
                        }
                        required
                        type="tel"
                        value={editData.phone}
                    />
                </label>
            </div>

            <div className="space-y-2">
                <p className="text-sm font-bold text-grey-dark">
                    عنوان وموقع الصيدلية
                </p>
                <div className="rounded-2xl border border-stroke bg-background p-4">
                    <p className="mb-4 text-right text-sm text-grey">
                        العنوان الحالي: {editData.address || "لم يتم تحديد عنوان"}
                    </p>
                    <MapField
                        formData={editData}
                        setFormData={setEditData}
                        placeholder="اختر موقع الصيدلية"
                    />
                </div>
                <p className="text-xs leading-5 text-grey">
                    حدّد موقع الصيدلية على الخريطة لتحديث العنوان.
                </p>
            </div>

            {error && (
                <p className="text-center text-sm text-error" role="alert">
                    {error}
                </p>
            )}

            <div className="flex flex-col-reverse gap-3 border-t border-stroke pt-5 sm:flex-row">
                <button
                    className="min-h-12 flex-1 rounded-xl border border-stroke px-5 font-bold text-grey-dark transition hover:bg-background"
                    onClick={() => setModify(false)}
                    type="button"
                >
                    إلغاء
                </button>
                <button
                    className="min-h-12 flex-1 rounded-xl bg-primary px-5 font-bold text-white transition hover:bg-accent-2 disabled:cursor-not-allowed disabled:opacity-60"
                    disabled={loading}
                    type="submit"
                >
                    {loading ? "جارٍ الحفظ..." : "حفظ التغييرات"}
                </button>
            </div>
        </form>
    );
}
