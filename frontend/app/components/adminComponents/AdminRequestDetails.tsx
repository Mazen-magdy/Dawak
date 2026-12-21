"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { toast } from "react-toastify";
import backIcon from "../../Icons/patient/request/Back.svg";
import Loader from "../Loader";
import Header from "../patientComponents/request/Header";
import Responses from "../patientComponents/request/Responses";
import type { PharmacyResponse } from "../patientComponents/request/types";

type AdminRequest = {
    id: number;
    created_at: string;
    name: string | null;
    image: string | null;
    status: "completed" | "expired" | "pending";
    patient_id: string;
    responses: PharmacyResponse[];
};

export default function AdminRequestDetails({ id }: { id: string }) {
    const router = useRouter();
    const [request, setRequest] = useState<AdminRequest | null>(null);
    const [loading, setLoading] = useState(true);
    const [deleting, setDeleting] = useState(false);
    const [loadFailed, setLoadFailed] = useState(false);
    const [retryCount, setRetryCount] = useState(0);

    useEffect(() => {
        const controller = new AbortController();
        void fetch(`/api/admin/requests/${encodeURIComponent(id)}`, {
            cache: "no-store",
            signal: controller.signal,
        })
            .then(async (response) => {
                const result = await response.json();
                if (!response.ok || !result.success || !result.request) {
                    throw new Error(result.message || "تعذر تحميل تفاصيل الطلب.");
                }
                if (!controller.signal.aborted) {
                    setRequest(result.request as AdminRequest);
                    setLoadFailed(false);
                }
            })
            .catch((loadError: unknown) => {
                if (!controller.signal.aborted) {
                    setLoadFailed(true);
                    toast.error(
                        loadError instanceof Error ? loadError.message : "تعذر تحميل تفاصيل الطلب.",
                        { toastId: "admin-request-load-error" },
                    );
                }
            })
            .finally(() => {
                if (!controller.signal.aborted) setLoading(false);
            });

        return () => controller.abort();
    }, [id, retryCount]);

    async function deleteRequest() {
        if (!request || !window.confirm(`هل تريد حذف الطلب #${request.id} وجميع الردود المرتبطة به؟`)) {
            return;
        }

        setDeleting(true);
        try {
            const response = await fetch(`/api/admin/requests/${request.id}`, {
                method: "DELETE",
            });
            const result = await response.json();
            if (!response.ok || !result.success) {
                throw new Error(result.message || "تعذر حذف الطلب.");
            }
            toast.success("تم حذف الطلب وجميع ردوده.");
            router.replace("/admin");
            router.refresh();
        } catch (deleteError) {
            toast.error(deleteError instanceof Error ? deleteError.message : "تعذر حذف الطلب.");
            setDeleting(false);
        }
    }

    if (loading) {
        return <Loader width="w-full" height="h-[60vh]" theme="light" />;
    }
    if (loadFailed || !request) {
        return (
            <div className="flex flex-col items-center gap-4 py-8 text-primary" dir="rtl">
                <p>تعذر عرض تفاصيل الطلب.</p>
                <button
                    className="rounded-xl bg-primary px-5 py-3 font-bold text-white"
                    onClick={() => {
                        setLoading(true);
                        setLoadFailed(false);
                        setRetryCount((count) => count + 1);
                    }}
                    type="button"
                >
                    إعادة المحاولة
                </button>
                <Link className="underline" href="/admin">العودة إلى لوحة الإدارة</Link>
            </div>
        );
    }

    return (
        <section className="flex w-full flex-col items-end text-primary" dir="rtl">
            <div className="flex w-full flex-row-reverse items-center justify-between gap-4">
                <div>
                    <h1>تفاصيل الطلب</h1>
                    <p className="mt-1 text-sm text-grey">المريض: {request.patient_id}</p>
                </div>
                <Link aria-label="العودة إلى لوحة الإدارة" href="/admin">
                    <Image src={backIcon} alt="" />
                </Link>
            </div>
            <Header
                title={request.name ?? "طلب دواء من صورة"}
                date={new Date(request.created_at)}
                status={request.status}
                image={request.image}
            />
            <Responses responses={request.responses} requestStatus={request.status} />
            <button
                className="mt-5 rounded-xl bg-state-color-red px-5 py-3 font-bold text-error disabled:cursor-wait disabled:opacity-50"
                disabled={deleting}
                onClick={() => void deleteRequest()}
                type="button"
            >
                {deleting ? "جارٍ الحذف..." : "حذف الطلب وجميع ردوده"}
            </button>
        </section>
    );
}
