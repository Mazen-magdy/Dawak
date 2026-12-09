import type { EditData } from "./EditProfile";

export default async function submitEdit(data: EditData) {
    const updates: {
        name: string;
        phone: string;
        address: string;
        latitude?: number;
        longitude?: number;
    } = {
        name: data.name,
        phone: data.phone,
        address: data.address,
    };

    if (data.latitude !== "") updates.latitude = Number(data.latitude);
    if (data.longitude !== "") updates.longitude = Number(data.longitude);

    const response = await fetch("/api/pharmacy/updateProfile", {
        method: "POST",
        headers: {
            "Content-Type": "application/json",
        },
        body: JSON.stringify(updates),
    });

    return response.json();
}
