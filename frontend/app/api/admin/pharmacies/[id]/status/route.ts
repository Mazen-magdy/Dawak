import { proxyAdminRequest } from "../../../proxy";

export async function PATCH(
    request: Request,
    { params }: { params: Promise<{ id: string }> },
) {
    const { id } = await params;
    return proxyAdminRequest(
        request,
        `/admin/pharmacies/${encodeURIComponent(id)}/status`,
        "PATCH",
    );
}
