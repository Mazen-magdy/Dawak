import Image from "next/image"

import logo from "../../../Icons/logo.svg"
import type { FlowStep } from  "../../../login/forgetPassword/types"

const stepNames = ["استعادة كلمة المرور", "التحقق من الرمز", "إعادة التعيين"]

export default function ResetFlowHeader({ step }: { step: FlowStep }) {
    return (
        <header className="mb-8 space-y-3" dir="rtl">
            <div className="flex items-center justify-between gap-3 text-sm font-medium text-primary">
                <span>{stepNames[step - 1]}</span>
                <span>الخطوة {step} من 3</span>
            </div>
            <div aria-label={`الخطوة ${step} من 3`} className="flex gap-2" dir="ltr">
                {[1, 2, 3].map((item) => (
                    <span
                        key={item}
                        className={`h-1 flex-1 rounded-full ${
                            item <= step ? "bg-primary" : "bg-stroke"
                        }`}
                    />
                ))}
            </div>
            <Image
                src={logo}
                alt="Dawak"
                className="mx-auto mt-8 size-14"
                priority
            />
        </header>
    )
}
