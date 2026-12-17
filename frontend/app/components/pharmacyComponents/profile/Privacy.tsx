"use client";

import Image from "next/image";
import { useRouter } from "next/navigation";
import { useState } from "react";
import email from "../../../Icons/signupIcons/email_svgrepo.com.svg";
import lock from "../../../Icons/signupIcons/vectorlock.svg";
import arrow from "../../../Icons/patient/viewall.svg";
import logout from "../../../Icons/patient/log out.svg";
import EditEmail from "./EditEmail";
import EditPassword from "./EditPassword";

type PrivacyProps = {
    emailEndpoint?: string;
    emailMethod?: "POST" | "PATCH";
    passwordEndpoint?: string;
    passwordMethod?: "POST" | "PATCH";
    accountLabel?: string;
    initialEmail?: string;
    showSignOut?: boolean;
};

export default function Privacy({
    emailEndpoint,
    emailMethod,
    passwordEndpoint,
    passwordMethod,
    accountLabel,
    initialEmail,
    showSignOut = true,
}: PrivacyProps = {}) {
    const router = useRouter();
    const [activeDialog, setActiveDialog] = useState<"email" | "password" | null>(
        null,
    );

    async function signOut() {
        const response = await fetch("/api/auth/signout", { method: "POST" });
        if (!response.ok) throw new Error("Failed to sign out.");
        router.replace("/login");
        router.refresh();
    }

    return (
        <>
            {activeDialog === "email" && (
                <EditEmail
                    accountLabel={accountLabel}
                    endpoint={emailEndpoint}
                    initialEmail={initialEmail}
                    method={emailMethod}
                    onClose={() => setActiveDialog(null)}
                />
            )}
            {activeDialog === "password" && (
                <EditPassword
                    accountLabel={accountLabel}
                    endpoint={passwordEndpoint}
                    method={passwordMethod}
                    onClose={() => setActiveDialog(null)}
                />
            )}
            <div className="flex w-full flex-col items-center justify-center gap-4 text-right">
                <h1 className="w-full text-right">الأمان والخصوصية:</h1>
                <div className="flex w-full flex-col gap-4 rounded-xl bg-white p-4">
                    <button
                        className="flex w-full flex-row-reverse justify-between gap-4 border-b-2 border-b-stroke pb-3 text-right transition hover:opacity-70"
                        onClick={() => setActiveDialog("email")}
                        type="button"
                    >
                        <span className="flex flex-row-reverse items-center gap-4">
                            <Image src={email} alt="" aria-hidden="true" />
                            <span className="text-xl">تعديل البريد الإلكتروني</span>
                        </span>
                        <Image src={arrow} alt="" aria-hidden="true" />
                    </button>
                    <button
                        className="flex w-full flex-row-reverse justify-between gap-4 text-right transition hover:opacity-70"
                        onClick={() => setActiveDialog("password")}
                        type="button"
                    >
                        <span className="flex flex-row-reverse items-center gap-4">
                            <Image src={lock} alt="" aria-hidden="true" />
                            <span className="text-xl">تعديل كلمة المرور</span>
                        </span>
                        <Image src={arrow} alt="" aria-hidden="true" />
                    </button>
                </div>
                {showSignOut && (
                    <button
                        className="flex w-full flex-row-reverse items-center justify-start gap-4 rounded-xl bg-white p-4 text-error transition hover:opacity-70"
                        onClick={signOut}
                        type="button"
                    >
                        <Image src={logout} alt="" aria-hidden="true" />
                        <span className="text-xl">تسجيل الخروج</span>
                    </button>
                )}
            </div>
        </>
    );
}
