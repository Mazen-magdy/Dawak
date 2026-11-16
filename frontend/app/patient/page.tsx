import Nav from "../components/patientComponents/Nav"
import Hook from "../components/patientComponents/Hook"
import Actions from "../components/patientComponents/Actions"
import LatestRequests from "../components/patientComponents/LatestRequests"

export default function patient(){
    return<div className="px-5 flex flex-col gap-4 justify-center">
        <Nav />
        <Hook />
        <Actions />
        <LatestRequests />
    </div>
}