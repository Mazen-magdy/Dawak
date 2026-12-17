"use client";

import { useState } from "react";
import type { Dispatch, FormEvent, SetStateAction } from "react";
import { useRouter } from "next/navigation";
import { toast } from "react-toastify";
import { MapField } from "../SignupComponents/pharmacy/Fields";
import EditHeader from "../pharmacyComponents/profile/EditHeader";
import type { AdminProfile } from "../../admin/getAdminProfile";

type EditData = {
    name: string;
    phone: string;
    img: string;
    address: string;
    latitude: string;
    longitude: string;
};

type AdminProfileEditProps = {
    profile: AdminProfile;
    setModify: Dispatch<SetStateAction<boolean>>;
};

type UpdateResponse = {
    success?: boolean;
    message?: string;
    data?: AdminProfile;
};

const fieldClassName =
    "mt-2 w-full rounded-xl border border-stroke bg-background px-4 py-3 text-right text-primary outline-none transition focus:border-accent focus:ring-4 focus:ring-accent/15";

export default function AdminProfileEdit({
    profile,
    setModify,
}: AdminProfileEditProps) {
    const router = useRouter();
    const [editData, setEditData] = useState<EditData>({
        name: profile.name,
        phone: profile.phone ?? "",
        img: profile.img ?? "",
        address: profile.address ?? "",
        latitude: profile.latitude == null ? "" : String(profile.latitude),
        longitude: profile.longitude == null ? "" : String(profile.longitude),
    });
    const [saving, setSaving] = useState(false);

    async function handleSubmit(event: FormEvent<HTMLFormElement>) {
        event.preventDefault();
        setSaving(true);

        try {
            const response = await fetch("/api/admin/profile", {
                method: "PATCH",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    name: editData.name,
                    phone: editData.phone,
                    img: editData.img || null,
                    address: editData.address || null,
                    latitude: editData.latitude ? Number(editData.latitude) : null,
                    longitude: editData.longitude ? Number(editData.longitude) : null,
                }),
            });
            const result = await response.json() as UpdateResponse;
            if (!response.ok || !result.success || !result.data) {
                throw new Error(result.message || "تعذر تحديث بيانات الملف الشخصي.");
            }

            toast.success("تم تحديث بيانات الملف الشخصي.");
            setModify(false);
            router.refresh();
        } catch (submitError) {
            toast.error(
                submitError instanceof Error
                    ? submitError.message
                    : "تعذر تحديث بيانات الملف الشخصي.",
            );
        } finally {
            setSaving(false);
        }
    }

    return (
        <div
            className="fixed inset-0 z-[1000] flex items-center justify-center bg-primary/45 p-4 backdrop-blur-sm"
            onMouseDown={(event) => {
                if (event.target === event.currentTarget) setModify(false);
            }}
        >
            <section
                aria-labelledby="edit-admin-profile-title"
                aria-modal="true"
                className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-3xl bg-white text-primary shadow-2xl ring-1 ring-black/5"
                dir="rtl"
                role="dialog"
            >
                <EditHeader
                    closeLabel="إغلاق نافذة تعديل الملف الشخصي"
                    description="حدّث بياناتك الشخصية وصورة الملف الشخصي."
                    eyebrow="الملف الشخصي للمدير"
                    setModify={setModify}
                    title="تعديل البيانات"
                    titleId="edit-admin-profile-title"
                />
                <form className="space-y-6 p-5 sm:p-7" onSubmit={handleSubmit}>
                    <div className="grid gap-5 sm:grid-cols-2">
                        <label className="block text-sm font-bold text-grey-dark">
                            الاسم
                            <input
                                autoComplete="name"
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

                    <label className="block text-sm font-bold text-grey-dark">
                        رابط صورة الملف الشخصي
                        <input
                            className={fieldClassName}
                            dir="ltr"
                            name="img"
                            onChange={(event) =>
                                setEditData((current) => ({
                                    ...current,
                                    img: event.target.value,
                                }))
                            }
                            type="url"
                            value={editData.img}
                        />
                    </label>

                    <div className="space-y-2">
                        <p className="text-sm font-bold text-grey-dark">
                            العنوان والموقع
                        </p>
                        <div className="rounded-2xl border border-stroke bg-background p-4">
                            <p className="mb-4 text-right text-sm text-grey">
                                العنوان الحالي: {editData.address || "لم يتم تحديد عنوان"}
                            </p>
                            <MapField
                                formData={editData}
                                placeholder="اختر موقعك على الخريطة"
                                setFormData={setEditData}
                            />
                        </div>
                        <p className="text-xs leading-5 text-grey">
                            حدّد موقعك على الخريطة لتحديث العنوان والإحداثيات.
                        </p>
                    </div>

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
                            disabled={saving}
                            type="submit"
                        >
                            {saving ? "جارٍ الحفظ..." : "حفظ التغييرات"}
                        </button>
                    </div>
                </form>
            </section>
        </div>
    );
}
