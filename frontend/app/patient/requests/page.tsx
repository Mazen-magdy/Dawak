
import LatestRequests from "@/app/components/patientComponents/latestRequestsComponents/LatestRequests";
import page from "../page";

export default function Requests(){
    return<div className="pt-24 px-5">
        <LatestRequests view="all" />
    </div>
}