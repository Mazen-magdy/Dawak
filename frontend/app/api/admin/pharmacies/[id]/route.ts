import { proxyAdminRequest } from "../../proxy";

export async function DELETE(
    request: Request,
    { params }: { params: Promise<{ id: string }> },
) {
    const { id } = await params;
    return proxyAdminRequest(
        request,
        `/admin/pharmacies/${encodeURIComponent(id)}`,
        "DELETE",
    );
}
