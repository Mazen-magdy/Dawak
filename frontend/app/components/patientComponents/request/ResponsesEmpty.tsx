import Image from "next/image"
import waiting from "../../../Icons/patient/request/waiting.svg"
import expired from "../../../Icons/patient/rejected.svg"
export default function ResponsesEmpty() {
    return (
        <div
            className="flex min-h-[320px] w-full flex-col items-center justify-center rounded-2xl border border-stroke bg-white px-6 py-10 text-center"
            dir="rtl"
        >
            <div className="mb-4 grid h-20 w-20 place-items-center rounded-full bg-state-color-green/[40%]">
                <Image src={waiting} alt="" />
            </div>
            <h2 className="text-base font-bold text-primary">
                بانتظار ردود الصيدليات
            </h2>
            <p className="mt-2 max-w-[280px] text-sm leading-6 text-grey">
                تم إرسال طلبك للصيدليات القريبة، انتظر وسيصلك إشعار فور رد أي
                صيدلية بتوفر الدواء والسعر.
            </p>
        </div>
    )
}

export  function ResponsesExpired() {
    return (
        <div
            className="flex min-h-[320px] w-full flex-col items-center justify-center rounded-2xl border border-stroke bg-white px-6 py-10 text-center"
            dir="rtl"
        >
            <div className="mb-4 grid h-20 w-20 place-items-center rounded-full bg-state-color-red/[40%]">
                <Image src={expired} alt="" />
            </div>
            <h2 className="text-base font-bold text-error">
                لم تتلقى اي ردود الصيدليات
            </h2>
            <p className="mt-2 max-w-[280px] text-sm leading-6 text-error">
                تم إرسال طلبك للصيدليات القريبة، ولكن لم تقم اي صيدلية بالرد.
            </p>
        </div>
    )
}