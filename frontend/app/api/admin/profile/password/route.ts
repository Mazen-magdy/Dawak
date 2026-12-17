import { proxyAdminRequest } from "../../proxy";

export async function PATCH(request: Request) {
    return proxyAdminRequest(request, "/admin/profile/password", "PATCH");
}
