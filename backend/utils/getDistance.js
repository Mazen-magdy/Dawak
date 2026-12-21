
const getDistanceInKm = (pharmacy, patient) => {
    if (
        pharmacy?.latitude == null ||
        pharmacy?.longitude == null ||
        patient?.latitude == null ||
        patient?.longitude == null
    ) {
        return null;
    }

    const pharmacyLatitude = Number(pharmacy.latitude);
    const pharmacyLongitude = Number(pharmacy.longitude);

    const patientLatitude = Number(patient.latitude);
    const patientLongitude = Number(patient.longitude);

    // Validate coordinates
    if (
        !Number.isFinite(pharmacyLatitude) ||
        !Number.isFinite(pharmacyLongitude) ||
        !Number.isFinite(patientLatitude) ||
        !Number.isFinite(patientLongitude) ||
        pharmacyLatitude < -90 || pharmacyLatitude > 90 ||
        patientLatitude < -90 || patientLatitude > 90 ||
        pharmacyLongitude < -180 || pharmacyLongitude > 180 ||
        patientLongitude < -180 || patientLongitude > 180
    ) {
        return null;
    }

    const toRadians = degrees => degrees * Math.PI / 180;

    const lat1 = toRadians(patientLatitude);
    const lon1 = toRadians(patientLongitude);

    const lat2 = toRadians(pharmacyLatitude);
    const lon2 = toRadians(pharmacyLongitude);

    const latitudeDifference = lat2 - lat1;
    const longitudeDifference = lon2 - lon1;

    const haversine =
        Math.sin(latitudeDifference / 2) ** 2 +
        Math.cos(lat1) *
        Math.cos(lat2) *
        Math.sin(longitudeDifference / 2) ** 2;

    const boundedHaversine = Math.min(1, Math.max(0, haversine));

    const distance = 6371 * 2 * Math.atan2(
        Math.sqrt(boundedHaversine),
        Math.sqrt(1 - boundedHaversine)
    );

    console.log("getDistanceInKm: ph lat: ", pharmacy.latitude, ", ph lng: ", pharmacy.longitude);
    console.log("getDistanceInKm: patient lat: ", patient.latitude, ", patient lng: ", patient.longitude);
    console.log("getDistanceInKm: distance: ", Number(distance.toFixed(2)));

    return Number(distance.toFixed(2));
};

export default getDistanceInKm;