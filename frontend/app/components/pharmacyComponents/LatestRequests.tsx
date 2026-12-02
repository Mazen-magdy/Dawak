import RequestsHeader from "./RequestsHeader"
import RequestsCard from "./RequestsCard"
export default function Actions()
{

    return<div className="flex flex-col gap-4">
        <RequestsHeader />
        <RequestsCard name="بنادول" date_day="21" date_month="November" date_year="2026" status={false} available={false} latest={true}    />
        <RequestsCard name="بنادول" date_day="21" date_month="November" date_year="2026" status={true}  available={true} latest={false}   />
        <RequestsCard name="بنادول" date_day="21" date_month="November" date_year="2026" status={true}  available={true} latest={false}   />
        <RequestsCard name="بنادول" date_day="21" date_month="November" date_year="2026" status={true}  available={true} latest={false}   />
        <RequestsCard name="بنادول" date_day="21" date_month="November" date_year="2026" status={true}  available={true} latest={false}   />
    </div>
}