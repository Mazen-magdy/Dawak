import { proxyAdminRequest } from "../proxy";

export async function GET(request: Request) {
    const search = new URL(request.url).search;
    return proxyAdminRequest(request, `/admin/pharmacies${search}`, "GET");
}
