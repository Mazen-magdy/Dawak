"use client";

import { useState } from "react";
import {
    CircleMarker,
    MapContainer,
    TileLayer,
    useMapEvents,
} from "react-leaflet";

type Coordinates = {
    latitude: number;
    longitude: number;
};

type MapPickerProps = {
    initialPosition: Coordinates | null;
    onCancel: () => void;
    onConfirm: (position: Coordinates, address: string) => void;
};

type MapPosition = [number, number];

const defaultCenter: MapPosition = [30.0444, 31.2357];

function MapClickHandler({
    onSelect,
}: {
    onSelect: (position: Coordinates) => void;
}) {
    useMapEvents({
        click(event) {
            onSelect({
                latitude: event.latlng.lat,
                longitude: event.latlng.lng,
            });
        },
    });

    return null;
}

export default function MapPicker({
    initialPosition,
    onCancel,
    onConfirm,
}: MapPickerProps) {
    const [selectedPosition, setSelectedPosition] = useState<Coordinates | null>(
        initialPosition,
    );
    const [isResolvingAddress, setIsResolvingAddress] = useState(false);
    const [geocodingError, setGeocodingError] = useState("");
    const center: MapPosition = initialPosition
        ? [initialPosition.latitude, initialPosition.longitude]
        : defaultCenter;

    async function confirmSelection() {
        if (!selectedPosition || isResolvingAddress) {
            return;
        }

        setIsResolvingAddress(true);
        setGeocodingError("");

        try {
            const query = new URLSearchParams({
                format: "jsonv2",
                lat: String(selectedPosition.latitude),
                lon: String(selectedPosition.longitude),
                zoom: "18",
                addressdetails: "1",
                "accept-language": "ar",
            });
            const response = await fetch(
                `https://nominatim.openstreetmap.org/reverse?${query}`,
                { headers: { Accept: "application/json" } },
            );

            if (!response.ok) {
                throw new Error("Address lookup failed");
            }

            const result: unknown = await response.json();
            if (
                !result ||
                typeof result !== "object" ||
                !("display_name" in result) ||
                typeof result.display_name !== "string" ||
                !result.display_name.trim()
            ) {
                throw new Error("Address was not found");
            }

            onConfirm(selectedPosition, result.display_name.trim());
        } catch {
            setGeocodingError(
                "تعذر تحديد العنوان تلقائيًا.",
            );
        } finally {
            setIsResolvingAddress(false);
        }
    }

    return (
        <div className="fixed inset-0 z-[2000] flex items-center justify-center bg-black/60 p-4">
            <section
                aria-labelledby="map-picker-title"
                aria-modal="true"
                className="w-full max-w-3xl rounded-xl bg-white p-4 text-primary shadow-xl"
                role="dialog"
            >
                <div className="mb-3 flex items-center  justify-between gap-4">
                    <h2 id="map-picker-title">حدد موقع الصيدلية</h2>
                    <button
                        aria-label="إغلاق الخريطة"
                        className="w-auto!  border-0! px-3 cursor-pointer hover:bg-background rounded-xl transition-all "
                        onClick={onCancel}
                        disabled={isResolvingAddress}
                        type="button"
                    >
                        ×
                    </button>
                </div>
                <p className="mb-3">اضغط على الخريطة لتحديد الموقع، ثم أكّد اختيارك.</p>
                <div className="h-[55vh] min-h-72 overflow-hidden rounded-lg">
                    <MapContainer
                        center={center}
                        className="h-full w-full"
                        scrollWheelZoom
                        zoom={initialPosition ? 15 : 6}
                    >
                        <TileLayer
                            attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
                            url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                        />
                        <MapClickHandler
                            onSelect={(position) => {
                                if (!isResolvingAddress) {
                                    setSelectedPosition(position);
                                    setGeocodingError("");
                                }
                            }}
                        />
                        {selectedPosition && (
                            <CircleMarker
                                center={[
                                    selectedPosition.latitude,
                                    selectedPosition.longitude,
                                ]}
                                pathOptions={{
                                    color: "#00475d",
                                    fillColor: "#4db692",
                                    fillOpacity: 1,
                                }}
                                radius={9}
                            />
                        )}
                    </MapContainer>
                </div>
                <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
                    {selectedPosition ? (
                        <p dir="ltr">
                            {selectedPosition.latitude.toFixed(6)},{" "}
                            {selectedPosition.longitude.toFixed(6)}
                        </p>
                    ) : (
                        <p>لم يتم تحديد موقع بعد</p>
                    )}
                    <div className="flex gap-2">
                        <button
                            className="rounded-lg border border-stroke px-4 py-2 cursor-pointer hover:bg-background transition-all"
                            onClick={onCancel}
                            disabled={isResolvingAddress}
                            type="button"
                        >
                            إلغاء
                        </button>
                        <button
                            className="rounded-lg bg-primary px-4 py-2 cursor-pointer hover:bg-primary/[90%] transition-all text-white disabled:cursor-not-allowed disabled:opacity-50"
                            disabled={!selectedPosition || isResolvingAddress}
                            onClick={confirmSelection}
                            type="button"
                        >
                            {isResolvingAddress ? "جارٍ تحديد العنوان..." : "تأكيد الموقع"}
                        </button>
                    </div>
                </div>
                {geocodingError && selectedPosition && (
                    <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
                        <p className="text-sm text-red-600" role="alert">
                            {geocodingError}
                        </p>
                        <button
                            className="rounded-lg border border-stroke px-4 py-2 cursor-pointer hover:bg-background transition-all"
                            onClick={() => onConfirm(selectedPosition, "")}
                            type="button"
                        >
                            تأكيد الموقع بدون عنوان
                        </button>
                    </div>
                )}
            </section>
        </div>
    );
}
