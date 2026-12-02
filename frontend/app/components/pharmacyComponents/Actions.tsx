import ActionCard from "./ActionCard"

import scan from "../../Icons/patient/Overlay.svg"
import reorder from "../../Icons/patient/Background.svg"
import map from "../../Icons/patient/arrow.svg"

export default function Actions()
{

    return<div className="flex flex-row justify-center gap-4 text-center w-full *:w-full *:hover:scale-105 *:transition-all *:p-4 *:bg-white">
        <ActionCard icon={scan} header= "روشته جديده" text = "تصوير او رفع" />
        <ActionCard icon={reorder} header= "إعادة طلب" text = "أدويتك السابقة" />
        <ActionCard icon={map} header= "اقرب صيدلية" text = "تصفح الخريطة" />
    </div>
}