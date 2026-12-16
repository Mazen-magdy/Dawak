'use client'
import { Dispatch, SetStateAction, useState } from "react";
import { MapField } from "../../SignupComponents/pharmacy/Fields";
import { EditData } from "./EditProfile";
import submitEdit from './submitHandler';
import { toast } from "react-toastify";
const fieldClassName =
    "mt-2 w-full rounded-xl border border-stroke bg-background px-4 py-3 text-right text-primary outline-none transition focus:border-accent focus:ring-4 focus:ring-accent/15";


export default function EditForm({editData, setEditData, setModify} 
    : {editData: EditData, setEditData: Dispatch<SetStateAction<EditData>>, setModify: Dispatch<SetStateAction<boolean>>}){
    const [error, setError] = useState("");
    return <form
                    className="space-y-6 p-5 sm:p-7"
                    onSubmit={async (event) =>{
                        event.preventDefault();
                        const result = await submitEdit(editData)
                        console.log(result);
                        if(result.success){
                            setError("");
                            setModify(false);
                            toast.success("تم الحفظ بنجاح")
                        }
                        else if(!result.status)
                        {
                            setError("حدث خطأ");
                            toast.error("حدث خطأ")
                        }
                    } }
                >
        <div className="grid gap-5 sm:grid-cols-2">
            <label className="block text-sm font-bold text-grey-dark">
                الاسم الكامل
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
                    placeholder="أدخل اسمك الكامل"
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
                    placeholder="01xxxxxxxxx"
                    required
                    type="tel"
                    value={editData.phone}
                />
            </label>
        </div>

        <div className="space-y-2">
            <p className="text-sm font-bold text-grey-dark">
                العنوان وموقع السكن
            </p>
            <div className="rounded-2xl border border-stroke bg-background p-4">
                <p className="mb-4 text-right text-sm text-grey">
                    العنوان الحالي: {editData.address || "لم يتم تحديد عنوان"}
                </p>
                <MapField
                    formData={editData}
                    setFormData={setEditData}
                    placeholder=""
                />
            </div>
            <p className="text-xs leading-5 text-grey">
                حدّد موقعك على الخريطة لتحديث العنوان.
            </p>
        </div>

        <div className="flex flex-col-reverse gap-3 border-t border-stroke pt-5 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex gap-3">
                <button
                    className="rounded-xl border border-stroke px-5 py-3 font-bold text-grey-dark transition hover:bg-background"
                    onClick={() => setModify(false)}
                    type="button"
                >
                    إلغاء
                </button>
                <button
                    aria-describedby="edit-profile-save-note"
                    className=" rounded-xl bg-primary px-5 py-3 font-bold cursor-pointer hover:opacity-65 transition-all text-white"
                    type="submit"
                >
                    حفظ التغييرات
                </button>
            </div>
        </div>
            {error? <p className="w-full text-error text-center">{error}</p>: ""}
    </form>
}