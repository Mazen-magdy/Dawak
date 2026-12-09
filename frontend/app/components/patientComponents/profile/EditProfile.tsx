import { useState } from "react";
import type { Dispatch, SetStateAction } from "react";
import type { ProfileHeadProps } from "./ProfileHead";
import { MapField } from "../../SignupComponents/pharmacy/Fields";
import EditHeader from "./EditHeader";
import EditForm from "./EditForm";

export type EditData = {
    name: string;
    phone: string;
    address: string;
    latitude: string;
    longitude: string;
};

type EditProfileProps = {
    setModify: Dispatch<SetStateAction<boolean>>;
    profileData: ProfileHeadProps;
};


export default function EditProfile({
    setModify,
    profileData,
}: EditProfileProps) {
    const [editData, setEditData] = useState<EditData>({
        name: profileData.name,
        phone: profileData.phone,
        address: profileData.address,
        latitude: "",
        longitude: "",
    });

    return (
        <div
            className="fixed inset-0 z-[1000] flex items-center justify-center bg-primary/45 p-4 backdrop-blur-sm"
            onMouseDown={(event) => {
                if (event.target === event.currentTarget) {
                    setModify(false);
                }
            }}
        >
            <section
                aria-labelledby="edit-profile-title"
                aria-modal="true"
                className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-3xl bg-white text-primary shadow-2xl ring-1 ring-black/5"
                dir="rtl"
                role="dialog"
            >
                <EditHeader setModify={setModify}/>
                <EditForm editData={editData} setEditData={setEditData} setModify={setModify}/>
            </section>
        </div>
    );
}
