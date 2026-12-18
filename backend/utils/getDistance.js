const getDistanceInKm = (pharmacy, patient) => {
    if (pharmacy.latitude == null || pharmacy.longitude == null) {
        return null;
    }

    const pharmacyLatitude = Number(pharmacy.latitude);
    const pharmacyLongitude = Number(pharmacy.longitude);
    if (
        !Number.isFinite(pharmacyLatitude) ||
        !Number.isFinite(pharmacyLongitude)
    ) {
        return null;
    }

    const toRadians = (degrees) => degrees * Math.PI / 180;
    const latitudeDifference = toRadians(pharmacyLatitude - patient?.latitude || latitude);
    const longitudeDifference = toRadians(pharmacyLongitude - patient?.latitude || longitude);
    const haversine =
        Math.sin(latitudeDifference / 2) ** 2 +
        Math.cos(toRadians(patient?.latitude || latitude)) *
        Math.cos(toRadians(pharmacyLatitude)) *
        Math.sin(longitudeDifference / 2) ** 2;
    const boundedHaversine = Math.min(1, Math.max(0, haversine));

    return 6371 * 2 * Math.atan2(
        Math.sqrt(boundedHaversine),
        Math.sqrt(1 - boundedHaversine)
    );
};

export default getDistanceInKm;