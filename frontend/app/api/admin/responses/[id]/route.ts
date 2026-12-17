import { proxyAdminRequest } from "../../proxy";

export async function DELETE(
    request: Request,
    { params }: { params: Promise<{ id: string }> },
) {
    const { id } = await params;
    return proxyAdminRequest(
        request,
        `/admin/responses/${encodeURIComponent(id)}`,
        "DELETE",
    );
}
