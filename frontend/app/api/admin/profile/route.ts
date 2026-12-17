import { proxyAdminRequest } from "../proxy";

export async function GET(request: Request) {
    return proxyAdminRequest(request, "/admin/profile", "GET");
}

export async function PATCH(request: Request) {
    return proxyAdminRequest(request, "/admin/profile", "PATCH");
}
