import type { RequestDetails } from "@/app/patient/request/[id]/page";
import VisitedPharmaciesHeader from "./visitedPharmacies/VisitedPharmaciesHeader";
import VisitedPharmaciesList from "./visitedPharmacies/VisitedPharmaciesList";

export default function VisitedPharmacies({request}: { request: RequestDetails | null}){
    const visitedPharmacies = request?.visited_pharmacies ?? [];

    return <>
    <VisitedPharmaciesHeader visited_pharmacies={visitedPharmacies} />
    <VisitedPharmaciesList visited_pharmacies={visitedPharmacies}/>
    </>
}