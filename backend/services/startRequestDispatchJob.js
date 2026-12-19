import cron from "node-cron";
import supabase from "../config/supabase.js";
import { notifyPharmacies } from "./oneSignal.service.js";

export default function startRequestDispatchJob(io) {
    cron.schedule("* * * * *", async () => {
        try {
        // 1. نجيب كل الطلبات اللي معادها جه أو عدى
            const { data: dueRequests, error } = await supabase
            .from("request")
            .select("*")
            .eq("status", "pending")
            .lte("next_dispatch_at", new Date().toISOString());

            if (error) {
                console.error("Fetch due requests error:", error);
                return;
            }

            if (!dueRequests || dueRequests.length === 0) return;

        // 2. نلف على كل طلب ونجيب الـ 10 صيدليات اللي عليهم الدور
            for (const request of dueRequests) {
            const { data: pharmacies, error: pharmaciesError } = await supabase.rpc(
                "get_next_pharmacies_for_request",
                { p_request_id: request.id }
            );

            if (pharmaciesError) {
                console.error(`Fetch pharmacies error for request ${request.id}:`, pharmaciesError);
                continue;
            }

            if (!pharmacies || pharmacies.length === 0) continue;

            // 3. نبعت لكل صيدلية على الـ Socket
            pharmacies.forEach((pharmacy) => {
                console.log("Request sent to:", "pharmacy_" + pharmacy.id);
                io.to(`pharmacy_${pharmacy.id}`).emit("new_request", request);
            });

            // 4. نبعت الـ Notification بعد ما نتأكد إن فيه صيدليات فعلاً
            await notifyPharmacies({
                pharmacyIds: pharmacies.map((pharmacy) => pharmacy.id),
                title: "طلب دواء جديد",
                message: "يوجد طلب دواء جديد من أحد المرضى. اضغط للاطلاع على التفاصيل.",
                data: {
                type: "new_request",
                request_id: String(request.id),
                },
            });
        }
        } catch (err) {
            console.error("Dispatch cron failed:", err);
        }
    });

    console.log("Request dispatch cron job started");
}