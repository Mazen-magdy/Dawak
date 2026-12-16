import Link from "next/link"

import Image from "next/image"
import dummy from "../Icons/hero.svg"

export default function Hero()
{
    return(
        <section id="hero" className=" w-full min-h-150 bg-background-2 flex flex-col items-center mt-10 lg:mt-0 *:text-center py-10 lg:flex-row lg:justify-between">
            <Image src={dummy} alt="dummy" className="w-1xs motion-safe:animate-pulse"></Image>
            <div className="flex flex-col lg:items-end justify-center py-20 *:my-2 lg:text-right">
                <h1 className="!text-4xl font-bold text-primary">بتدور على دواء؟</h1>
                <h2 className="!text-4xl  font-bold text-accent-2">.دواك هيساعدك تلاقيه</h2>
                <p className="!text-lg text-grey !my-3">كل الصيدليات المسجّلة في مكان واحد، وردودها على طلبك أول بأول.</p>
                <div className="flex w-full flex-row gap-4 justify-center *:cursor-pointer *:hover:scale-105 *:transition-all">
                    <Link href="./signup"><button className="rounded-2xl bg-background p-2 w-40 text-primary  border-grey-25! cursor-pointer orderMed">اطلب دواءك</button></Link>
                    <Link href="./main/explorePharmacies"><button className="rounded-2xl bg-primary p-2 w-40 text-background ">تصفح الصيدليات</button>
                </Link> </div>
            </div>
        </section>
    )
}