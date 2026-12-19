import { RequestDetails } from "@/app/patient/request/[id]/page";
import VisitedPharmaciesHeader from "./visitedPharmacies/VisitedPharmaciesHeader";
import VisitedPharmaciesList from "./visitedPharmacies/VisitedPharmaciesList";

export default function VisitedPharmacies({request}: { request: RequestDetails | null}){
    console.log(request);
    
    return <>
    <VisitedPharmaciesHeader visited_pharmacies={request?.visited_pharmacies} />
    <VisitedPharmaciesList visited_pharmacies={request?.visited_pharmacies}/>
    </>
}