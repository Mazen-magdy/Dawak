"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { toast } from "react-toastify";
import menuIcon from "../../Icons/patient/Menu.svg";
import profilePlaceholder from "../../Icons/patient/User.png";

export default function AdminNav({
    name,
    image,
}: {
    name: string;
    image?: string | null;
}) {
    const [menuOpen, setMenuOpen] = useState(false);
    const [failedImage, setFailedImage] = useState<string | null>(null);
    const router = useRouter();
    const profileImage = image?.trim() && image !== failedImage ? image : profilePlaceholder;

    async function signOut() {
        try {
            const response = await fetch("/api/auth/signout", { method: "POST" });
            if (!response.ok) throw new Error("تعذر تسجيل الخروج.");
            router.replace("/login");
            router.refresh();
        } catch (signOutError) {
            toast.error(signOutError instanceof Error ? signOutError.message : "تعذر تسجيل الخروج.");
        }
    }

    return (
        <header className="fixed z-20 flex w-full flex-row-reverse items-center gap-5 bg-primary px-5 py-2 text-xl text-white">
            <Link href="/admin/profile" aria-label="الملف الشخصي">
                <Image
                    alt="الملف الشخصي"
                    className="size-14 rounded-full bg-white object-cover"
                    height={56}
                    onError={() => setFailedImage(image ?? null)}
                    src={profileImage}
                    unoptimized
                    width={56}
                />
            </Link>

            <div className="hidden w-full items-center justify-between md:flex">
                <nav className="flex flex-row-reverse items-center gap-8">
                    <Link className="hover:underline" href="/admin">لوحة الإدارة</Link>
                    <Link className="hover:underline" href="/admin/profile">حسابي</Link>
                    <button className="hover:underline" onClick={() => void signOut()} type="button">
                        تسجيل الخروج
                    </button>
                </nav>
                <span className="text-sm">{name}</span>
            </div>

            <div className="flex w-full items-center justify-between md:hidden">
                <span className="truncate text-base">{name}</span>
                <button
                    aria-expanded={menuOpen}
                    aria-label={menuOpen ? "إغلاق القائمة" : "فتح القائمة"}
                    className="rounded-lg p-2"
                    onClick={() => setMenuOpen((open) => !open)}
                    type="button"
                >
                    <Image alt="" height={32} src={menuIcon} width={32} />
                </button>
            </div>

            {menuOpen && (
                <>
                    <button
                        aria-label="إغلاق القائمة"
                        className="fixed inset-0 top-16 z-20 bg-black/40 md:hidden"
                        onClick={() => setMenuOpen(false)}
                        type="button"
                    />
                    <aside className="fixed end-0 top-16 z-30 flex h-[calc(100vh-4rem)] w-4/5 max-w-sm flex-col justify-between bg-primary px-5 py-6 text-center shadow-xl md:hidden">
                        <nav className="flex flex-col gap-4">
                            <Link className="border-b border-accent py-3" href="/admin" onClick={() => setMenuOpen(false)}>
                                لوحة الإدارة
                            </Link>
                            <Link className="border-b border-accent py-3" href="/admin/profile" onClick={() => setMenuOpen(false)}>
                                حسابي
                            </Link>
                        </nav>
                        <button className="py-3 text-state-color-red" onClick={() => void signOut()} type="button">
                            تسجيل الخروج
                        </button>
                    </aside>
                </>
            )}

        </header>
    );
}
