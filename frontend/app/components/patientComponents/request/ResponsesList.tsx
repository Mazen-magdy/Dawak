import ResponseCard from "./ResponseCard"
import ResponsesEmpty, { ResponsesExpired } from "./ResponsesEmpty"
import type { PharmacyResponse } from "./types"

export default function ResponsesList({
    responses,
    requestStatus
}: {
    responses: PharmacyResponse[],
    requestStatus : "completed" | "expired" | "pending"
}) {
    console.log(requestStatus);
    
    if (responses.length === 0 && requestStatus == 'pending') {
        return <ResponsesEmpty />
    }
    else if(responses.length === 0 && requestStatus == "expired"){
        return <ResponsesExpired />
    }
    return (
        <div className="flex w-full flex-col gap-3">
            {responses.map(response => (
                <ResponseCard key={response.id} res={response} />
            ))}
        </div>
    )
}