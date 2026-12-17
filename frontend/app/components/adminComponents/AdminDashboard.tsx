"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { toast } from "react-toastify";

type Pagination = {
    page: number;
    total: number;
    totalPages: number;
    hasNextPage: boolean;
    hasPreviousPage: boolean;
};
type RequestRecord = {
    id: number;
    created_at: string;
    name: string | null;
    image: string | null;
    status: string;
    patient_id: string;
};
type ResponseRecord = {
    id: number;
    created_at: string;
    status: boolean;
    price: number;
    amount: number;
    notes: string | null;
    request_id: number;
    pharmacy_id: string;
    request?: { id: number; name: string | null } | null;
    pharmacy?: { id: string; name: string } | null;
};
type PharmacyRecord = {
    id: string;
    name: string;
    email: string;
    phone: string;
    address: string;
    status: string;
    admin_disabled: boolean;
    legal_docs: string | null;
};
type Tab = "requests" | "responses" | "pharmacies";

const tabLabels: Record<Tab, string> = {
    requests: "الطلبات",
    responses: "الردود",
    pharmacies: "الصيدليات",
};

async function requestJson(url: string, init?: RequestInit) {
    const response = await fetch(url, init);
    const result = await response.json();
    if (!response.ok || !result.success) {
        throw new Error(result.message || "تعذر تنفيذ الطلب.");
    }
    return result;
}

function safeExternalUrl(value: unknown): string | null {
    if (typeof value !== "string") return null;
    try {
        const url = new URL(value);
        return url.protocol === "https:" || url.protocol === "http:" ? value : null;
    } catch {
        return null;
    }
}

export default function AdminDashboard() {
    const [tab, setTab] = useState<Tab>("requests");
    const [page, setPage] = useState(1);
    const [requests, setRequests] = useState<RequestRecord[]>([]);
    const [responses, setResponses] = useState<ResponseRecord[]>([]);
    const [pharmacies, setPharmacies] = useState<PharmacyRecord[]>([]);
    const [pagination, setPagination] = useState<Pagination | null>(null);
    const [loading, setLoading] = useState(true);
    const [refreshVersion, setRefreshVersion] = useState(0);

    useEffect(() => {
        let isCurrent = true;
        void requestJson(`/api/admin/${tab}?page=${page}&limit=20`)
            .then((result) => {
                if (!isCurrent) return;
                toast.dismiss("admin-data-error");
                setRequests(result.requests ?? []);
                setResponses(result.responses ?? []);
                setPharmacies(result.pharmacies ?? []);
                setPagination(result.pagination ?? null);
            })
            .catch((loadError: unknown) => {
                if (isCurrent) {
                    toast.error(
                        loadError instanceof Error ? loadError.message : "تعذر تحميل البيانات.",
                        { toastId: "admin-data-error" },
                    );
                }
            })
            .finally(() => {
                if (isCurrent) setLoading(false);
            });

        return () => {
            isCurrent = false;
        };
    }, [page, refreshVersion, tab]);

    async function deleteRecord(url: string, label: string) {
        if (!window.confirm(`هل تريد حذف ${label} نهائيًا؟`)) return;
        setLoading(true);
        try {
            await requestJson(url, { method: "DELETE" });
            toast.success(`تم حذف ${label} بنجاح.`);
            setRefreshVersion((version) => version + 1);
        } catch (deleteError) {
            toast.error(deleteError instanceof Error ? deleteError.message : "تعذر الحذف.");
            setLoading(false);
        }
    }

    async function togglePharmacy(pharmacy: PharmacyRecord) {
        const nextStatus = pharmacy.admin_disabled ? "active" : "inactive";
        const verb = nextStatus === "inactive" ? "تعطيل" : "إعادة تفعيل";
        if (!window.confirm(`هل تريد ${verb} حساب ${pharmacy.name}؟`)) return;
        setLoading(true);
        try {
            await requestJson(`/api/admin/pharmacies/${encodeURIComponent(pharmacy.id)}/status`, {
                method: "PATCH",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ status: nextStatus }),
            });
            toast.success(
                nextStatus === "inactive" ? "تم تعطيل حساب الصيدلية." : "تمت إعادة تفعيل حساب الصيدلية.",
            );
            setRefreshVersion((version) => version + 1);
        } catch (updateError) {
            toast.error(updateError instanceof Error ? updateError.message : "تعذر تحديث الحساب.");
            setLoading(false);
        }
    }

    return (
        <section className="space-y-6 text-primary" dir="rtl">
            <div>
                <h1>لوحة الإدارة</h1>
                <p className="mt-2 text-grey">متابعة الطلبات والردود وإدارة حسابات الصيدليات.</p>
            </div>

            <div className="flex flex-wrap gap-3">
                {(Object.keys(tabLabels) as Tab[]).map((item) => (
                    <button
                        aria-pressed={tab === item}
                        className={`rounded-xl px-5 py-3 font-bold transition ${tab === item ? "bg-primary text-white" : "border border-stroke bg-white text-primary"}`}
                        key={item}
                        onClick={() => {
                            if (item !== tab) setLoading(true);
                            setTab(item);
                            setPage(1);
                        }}
                        type="button"
                    >
                        {tabLabels[item]}
                    </button>
                ))}
            </div>

            {loading ? (
                <div className="rounded-2xl bg-white p-8 text-center text-grey">جارٍ تحميل البيانات…</div>
            ) : (
                <div className="space-y-4">
                    {tab === "requests" && requests.map((request) => {
                        const imageUrl = safeExternalUrl(request.image);
                        return (
                            <article className="space-y-3 rounded-2xl border border-stroke bg-white p-5" key={request.id}>
                                <div className="flex flex-wrap items-start justify-between gap-3">
                                    <Link
                                        className="min-w-0 flex-1 rounded-xl p-1 transition hover:bg-background"
                                        href={`/admin/requests/${request.id}`}
                                    >
                                        <div>
                                        <h2 className="text-xl">{request.name || "طلب بصورة وصفة"}</h2>
                                        <p className="mt-1 text-sm text-grey">طلب #{request.id} · المريض {request.patient_id}</p>
                                        <p className="text-sm text-grey">الحالة: {request.status}</p>
                                        </div>
                                    </Link>
                                    <button
                                        className="rounded-lg bg-state-color-red px-4 py-2 text-error"
                                        onClick={() => void deleteRecord(`/api/admin/requests/${request.id}`, `الطلب #${request.id}`)}
                                        type="button"
                                    >
                                        حذف الطلب
                                    </button>
                                </div>
                                {imageUrl && <a className="break-all text-accent-3 underline" href={imageUrl} rel="noreferrer" target="_blank">عرض صورة الطلب</a>}
                            </article>
                        );
                    })}

                    {tab === "responses" && responses.map((response) => (
                        <article className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-stroke bg-white p-5" key={response.id}>
                            <div>
                                <h2 className="text-xl">الرد #{response.id}</h2>
                                <p className="mt-1 text-sm text-grey">الطلب #{response.request_id} ({response.request?.name || "بدون اسم"}) · {response.pharmacy?.name ?? `الصيدلية ${response.pharmacy_id}`}</p>
                                <p className="text-sm text-grey">السعر: {response.price} · الكمية: {response.amount} · الحالة: {String(response.status)}</p>
                                {response.notes && <p className="mt-2">{response.notes}</p>}
                            </div>
                            <button
                                className="rounded-lg bg-state-color-red px-4 py-2 text-error"
                                onClick={() => void deleteRecord(`/api/admin/responses/${response.id}`, `الرد #${response.id}`)}
                                type="button"
                            >
                                حذف الرد
                            </button>
                        </article>
                    ))}

                    {tab === "pharmacies" && pharmacies.map((pharmacy) => {
                        const documentsUrl = safeExternalUrl(pharmacy.legal_docs);
                        return (
                            <article className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-stroke bg-white p-5" key={pharmacy.id}>
                                <div>
                                    <h2 className="text-xl">{pharmacy.name}</h2>
                                    <p className="mt-1 text-sm text-grey">{pharmacy.email} · {pharmacy.phone}</p>
                                    <p className="text-sm text-grey">{pharmacy.address}</p>
                                    <p className={`mt-1 text-sm font-bold ${pharmacy.admin_disabled ? "text-error" : "text-accent-3"}`}>
                                        {pharmacy.admin_disabled ? "الحساب معطّل" : `الحالة: ${pharmacy.status}`}
                                    </p>
                                    {documentsUrl && <a className="text-accent-3 underline" href={documentsUrl} rel="noreferrer" target="_blank">عرض المستندات</a>}
                                </div>
                                <div className="flex flex-wrap gap-2">
                                    <button
                                        className="rounded-lg border border-primary px-4 py-2"
                                        onClick={() => void togglePharmacy(pharmacy)}
                                        type="button"
                                    >
                                        {pharmacy.admin_disabled ? "إعادة التفعيل" : "تعطيل الحساب"}
                                    </button>
                                    <button
                                        className="rounded-lg bg-state-color-red px-4 py-2 text-error"
                                        onClick={() => void deleteRecord(`/api/admin/pharmacies/${encodeURIComponent(pharmacy.id)}`, `حساب ${pharmacy.name}`)}
                                        type="button"
                                    >
                                        حذف الحساب نهائيًا
                                    </button>
                                </div>
                            </article>
                        );
                    })}

                    {((tab === "requests" && requests.length === 0) ||
                        (tab === "responses" && responses.length === 0) ||
                        (tab === "pharmacies" && pharmacies.length === 0)) && (
                        <div className="rounded-2xl bg-white p-8 text-center text-grey">لا توجد بيانات في هذه الصفحة.</div>
                    )}
                </div>
            )}

            {pagination && pagination.totalPages > 1 && (
                <div className="flex items-center justify-center gap-4">
                    <button
                        className="rounded-lg border border-stroke bg-white px-4 py-2 disabled:opacity-40"
                        disabled={!pagination.hasPreviousPage}
                        onClick={() => {
                            setLoading(true);
                            setPage((current) => Math.max(1, current - 1));
                        }}
                        type="button"
                    >
                        السابق
                    </button>
                    <span>صفحة {pagination.page} من {pagination.totalPages} ({pagination.total} سجل)</span>
                    <button
                        className="rounded-lg border border-stroke bg-white px-4 py-2 disabled:opacity-40"
                        disabled={!pagination.hasNextPage}
                        onClick={() => {
                            setLoading(true);
                            setPage((current) => current + 1);
                        }}
                        type="button"
                    >
                        التالي
                    </button>
                </div>
            )}
        </section>
    );
}
