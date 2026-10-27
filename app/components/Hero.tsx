import Image from "next/image"
import dummy from "../Icons/dummyimg1.svg"

export default function Hero()
{
    return(
        <section className=" w-full h-150 bg-transparent flex flex-row justify-between ">
            <Image src={dummy} alt="dummy" className="motion-safe:animate-pulse"></Image>
            <div className="flex flex-col items-end justify-center py-20 *:my-2 text-right">
                <h1 className="!text-4xl font-bold text-primary">بتدور على دواء؟</h1>
                <h2 className="!text-4xl font-bold text-accent-2">.دواك هيساعدك تلاقيه</h2>
                <p className="!text-lg text-grey !my-3">كل الصيدليات المسجّلة في مكان واحد، وردودها على طلبك أول بأول.</p>
            </div>
        </section>
    )
}