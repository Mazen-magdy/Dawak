import Nav from "../components/patientComponents/Nav"
import Hook from "../components/patientComponents/Hook"
import Actions from "../components/patientComponents/Actions"
import LatestRequests from "../components/patientComponents/LatestRequests"

export default function patient(){
    return<>
        <Nav />
        <Hook />
        <Actions />
        <LatestRequests />
    </>
}