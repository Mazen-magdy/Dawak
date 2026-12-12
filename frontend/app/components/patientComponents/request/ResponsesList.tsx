import ResponseCard from "./ResponseCard"
import ResponsesEmpty from "./ResponsesEmpty"
import type { PharmacyResponse } from "./types"

export default function ResponsesList({
    responses,
}: {
    responses: PharmacyResponse[]
}) {
    if (responses.length === 0) {
        return <ResponsesEmpty />
    }

    return (
        <div className="flex w-full flex-col gap-3">
            {responses.map(response => (
                <ResponseCard key={response.id} res={response} />
            ))}
        </div>
    )
}