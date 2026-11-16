import RequestsHeader from "./RequestsHeader"
import RequestsCard from "./RequestsCard"
export default function Actions()
{

    return<div className="flex flex-col gap-4">
        <RequestsHeader />
        <RequestsCard />
    </div>
}