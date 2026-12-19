import ResponseCard from "../ResponseCard"
import PharmaciesEmpty from "./PharmaciesEmpty"
import type { PharmacyResponse } from "../types"
import PharmacyCard, { PharmacyDetailsModal } from "@/app/components/generalComponents/pharmacyDirectory/PharmacyCard"
import { PharmacyData } from "@/app/components/generalComponents/pharmacyDirectory/types"
import { useCallback, useState } from "react"

export default function VisitedPharmaciesList({
    visited_pharmacies,
}: {
    visited_pharmacies: PharmacyData[]
}) {
    const [selectedPharmacy, setSelectedPharmacy] = useState<PharmacyData | null>(null)
        
    if (visited_pharmacies.length === 0) {
        return <PharmaciesEmpty />
    }
    const closePharmacyDetails = useCallback(() => {
        setSelectedPharmacy(null)
    }, [])
    return (
        <div className="flex w-full flex-col gap-3">
            {visited_pharmacies.map(pharmacy => (
                <PharmacyCard key={pharmacy.id}  
                    pharmacy={pharmacy}
                    onSelect={() => setSelectedPharmacy(pharmacy)}
                                />
            ))}
            {selectedPharmacy && (
                <PharmacyDetailsModal
                    onClose={closePharmacyDetails}
                    pharmacy={selectedPharmacy}
                />
            )}
        </div>
    )
}