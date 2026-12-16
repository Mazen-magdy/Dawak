'use client'
import ActionCard from "./ActionCard"

import scan from "../../Icons/patient/Overlay.svg"
import Reorder from "../../Icons/patient/Background.svg"
import map from "../../Icons/patient/arrow.svg"

export default function Actions({newRosetta, reorder, explorePharmacies} 
    : { newRosetta : () => void,
        reorder : () => void,
        explorePharmacies: ()=> void})
{

    return<div className="flex flex-row justify-center gap-4 text-center w-full *:w-full *:hover:scale-105 *:transition-all *:p-4 *:bg-white">
        <ActionCard action={newRosetta} icon={scan} header= "روشته جديده" text = "تصوير او رفع" />
        <ActionCard action={reorder} icon={Reorder} header= "إعادة طلب" text = "أدويتك السابقة" />
        <ActionCard action={explorePharmacies} icon={map} header= "اقرب صيدلية" text = "تصفح الخريطة" />
    </div>
}
