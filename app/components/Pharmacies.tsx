import Image from "next/image"
import left from "../Icons/left.svg"
import location from "../Icons/location icon.svg"
import settings from "../Icons/Screenshot From 2026-11-04 23-58-36.png"

import Card from "../components/PharamacyCard"

export default function Pharmacies()
{
    
    return(
        <section className="py-4 flex flex-col justify-center text-center !w-11/12 !self-center *:py-3" id="pharmacies">
            <h1 className="flex flex-row !items-center justify-end flex-row-reverse gap-4 !text-2xl text-primary ">صيدليات قريبة منك <Image src={location} alt="location"></Image> </h1>
            <div className="flex flex-col gap-6 p-3 lg:p-8 !py-8  lg:w-full   bg-white rounded-2xl">
                <h1 className="text-8xl w-full text-right  text-primary">اكتشف الصيدليات</h1>
                <div className="flex flex-row flex-wrap justify-around gap-4 *:transition-all *:hover:scale-105  ">
                    <Card name="نور الهدى" location="اسيوط" phone="01016359580" img={settings} />
                    <Card name="نور الهدى" location="اسيوط" phone="01016359580" img={settings} />
                    <Card name="نور الهدى" location="اسيوط" phone="01016359580" img={settings} />
                    <Card name="نور الهدى" location="اسيوط" phone="01016359580" img={settings} />
                </div>
                <p></p>
            </div>
        </section>
    )
}