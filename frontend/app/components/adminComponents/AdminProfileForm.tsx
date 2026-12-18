"use client";

import { useState } from "react";
import type { AdminProfile } from "../../admin/getAdminProfile";
import PersonalInfo from "../pharmacyComponents/profile/PersonalInfo";
import Privacy from "../pharmacyComponents/profile/Privacy";
import AdminProfileEdit from "./AdminProfileEdit";
import AdminProfileHead from "./AdminProfileHead";
import AdminImageExplore from "./AdminImageExplore";

export default function AdminProfileForm({ profile }: { profile: AdminProfile }) {
    const [modify, setModify] = useState(false);
    const [modifyImage, setModifyImage] = useState(false);

    return (
        <div
            className="flex w-full flex-col justify-center gap-4 py-18 text-xl text-primary"
            dir="rtl"
        >
            {modify && (
                <AdminProfileEdit profile={profile} setModify={setModify} />
            )}
            {modifyImage && (
                <AdminImageExplore
                    img={profile.img}
                    onClose={() => setModifyImage(false)}
                />
            )}
            <AdminProfileHead
                onEdit={() => setModify(true)}
                onImageEdit={() => setModifyImage(true)}
                profile={profile}
            />
            <div className="flex w-full flex-col gap-4 px-8">
                <PersonalInfo
                    address={profile.address ?? "لم يتم تحديد عنوان"}
                    email={profile.email}
                    phone={profile.phone ?? "لم يتم تحديد رقم الهاتف"}
                />
                <Privacy
                    accountLabel="حساب المدير"
                    emailEndpoint="/api/admin/profile/email"
                    emailMethod="PATCH"
                    initialEmail={profile.email}
                    passwordEndpoint="/api/admin/profile/password"
                    passwordMethod="PATCH"
                    showSignOut={false}
                />
            </div>
        </div>
    );
}
