import { FormStateProps } from "./SignupFormPharmacy";
import type { Dispatch, SetStateAction } from "react";
import { useState } from "react";
import dynamic from "next/dynamic";
import Image from "next/image";
import upload from "../../../Icons/signupIcons/upload.svg"


const MapPicker = dynamic(() => import("./MapPicker"), { ssr: false });

export function FileField({
    formData,
    setFormData,
    field,
    placeholder,
}: FormStateProps & {field: "documents"; placeholder: string }) {
    return(
        <div className="flex w-full flex-row-reverse items-center justify-between gap-3  bg-transparent! border-0!">
            <p className="shrink-0 text-right">{placeholder}</p>
            <label className="relative flex h-10 lg:min-w-fit w-30  cursor-pointer items-center justify-center overflow-hidden  bg-primary/[50%] rounded-xl hover:opacity-[0.9] transition-all px-3 text-white ">
                <span className="w-full truncate text-center leading-none ">
                    {formData[field]?.name ?? <p className="flex flex-row justify-center items-center gap-3 truncate text-ellipsis"><Image src={upload} alt="upload" className="w-8" /> PDF</p>}
                </span>
                <input
                    className="absolute inset-0 h-full w-full cursor-pointer opacity-0"
                    name={field}
                    type="file"
                    accept="application/pdf"
                    aria-label={placeholder}
                    onChange={(event) =>
                        setFormData((previous) => ({
                            ...previous,
                            [field]: event.target.files?.[0] ?? null,
                        }))
                    }
                    required
                />
            </label>
        </div>
    )
}

export function AddressField({
    formData,
    setFormData,
}: FormStateProps) {
    return (
        <div className="relative flex w-full flex-row-reverse items-center">
            <input
                aria-label="عنوان الصيدلية"
                className="h-full w-full px-4 text-right"
                name="address"
                onChange={(event) =>
                    setFormData((previous) => ({
                        ...previous,
                        address: event.target.value,
                    }))
                }
                placeholder="عنوان الصيدلية"
                required
                value={formData.address}
            />
        </div>
    );
}

type LocationFields = {
    address : string;
    latitude : string;
    longitude : string;
}
type MapFieldProps<T extends LocationFields> = {
    formData : T;
    setFormData : Dispatch<SetStateAction<T>>;
    placeholder : string;
}

export function MapField<T extends LocationFields>({
    formData,
    setFormData,
    placeholder,
} : MapFieldProps<T>){
    const [isMapOpen, setIsMapOpen] = useState(false);
    const initialPosition = formData.latitude && formData.longitude
        ? {
            latitude: Number(formData.latitude),
            longitude: Number(formData.longitude),
        }
        : null;

    return (
        <div className="flex w-full flex-row-reverse items-center justify-between gap-3 border-0! bg-transparent!">
            <div className="flex flex-col items-end">
                <p>{placeholder}</p>
                {formData.latitude && formData.longitude && (
                    <p className="text-sm text-grey" dir="ltr">
                        {Number(formData.latitude).toFixed(6)},{" "}
                        {Number(formData.longitude).toFixed(6)}
                    </p>
                )}
            </div>
            <button
                className="w-30 rounded-2xl bg-primary/[50%] cursor-pointer hover:opacity-[0.9] transition-all p-2 text-white"
                onClick={() => setIsMapOpen(true)}
                type="button"
            >
                {formData.latitude ? "تغيير الموقع" : "افتح الخريطة"}
            </button>
            {isMapOpen && (
                <MapPicker
                    initialPosition={initialPosition}
                    onCancel={() => setIsMapOpen(false)}
                    onConfirm={(position, address) => {
                        setFormData((previous) => ({
                            ...previous,
                            address,
                            latitude: String(position.latitude),
                            longitude: String(position.longitude),
                        }));
                        setIsMapOpen(false);
                    }}
                />
            )}
        </div>
    );
}
