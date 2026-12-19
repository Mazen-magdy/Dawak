
const ONESIGNAL_URL = "https://api.onesignal.com/notifications";

const sendPushNotification = async (payload) => {
    const response = await fetch(ONESIGNAL_URL, {
        method: "POST",
        headers: {
            "Content-Type": "application/json",
            "Authorization": `Key ${process.env.ONESIGNAL_REST_API_KEY}`,
        },
        body: JSON.stringify({
            app_id: process.env.ONESIGNAL_APP_ID,
            target_channel: "push",
            ...payload,
        }),
    });

    const result = await response.json();

    if (!response.ok) {
        throw new Error(JSON.stringify(result));
    }

    return result;
};

export const notifyPharmacies = async ({
    pharmacyIds,
    title,
    message,
    data = {},
}) => {
    if (!Array.isArray(pharmacyIds) || pharmacyIds.length === 0) {
        throw new Error("Cannot notify pharmacies without recipient IDs.");
    }

    return sendPushNotification({
        include_aliases: {
            external_id: pharmacyIds,
        },
        headings: { en: title },
        contents: { en: message },
        data,
    });
};

// Notify a specific patient
export const notifyPatient = async ({
    patientId,
    title,
    message,
    data = {},
}) => {
    return sendPushNotification({
        include_aliases: {
            external_id: [patientId],
        },
        headings: { en: title },
        contents: { en: message },
        data,
    });
};
