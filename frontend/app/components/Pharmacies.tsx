
import Image from "next/image"
import location from "../Icons/location icon.svg"
import arrow from "../Icons/patient/viewall.svg"
import Card from "../components/PharamacyCard"
import { Suspense } from "react"
import { headers } from "next/headers"
import Link from "next/link"

export default function Pharmacies()
{
    
    return(
        <Suspense>
            <GetPharmacies />
            {/* <section className="py-4 flex flex-col justify-center text-center !w-full !self-center *:py-3" id="pharmacies">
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
            </section> */}
        </Suspense>
    )
}
type pharmacy = {
    name : string,
    phone : string | null,
    image : string |null,
    address : string | null,
    latitude : number | null,
    longitude : number | null
}
async function GetPharmacies(){
    const requestHeaders = await headers()
    const host = requestHeaders.get("host")
    const protocol = requestHeaders.get("x-forwarded-proto") ?? "http"

    const response = await fetch(`${protocol}://${host}/api/data-lists/pharmacies?page=1&limit=4`)
    const result = await response.json()
    console.log(result);
    const pharmacies = result.pharmacies;
    //get pharmacies addresses
    return <section className="py-4 flex overflow-hidden! flex-col justify-center text-center !w-full !self-center *:py-3" id="pharmacies">
        <h1 className="flex flex-row !items-center justify-end flex-row-reverse gap-4 !text-2xl text-primary ">صيدليات قريبة منك <Image src={location} alt="location"></Image> </h1>
        <div className="flex flex-col gap-6 p-3 lg:p-8 !py-8  lg:w-full   bg-white rounded-2xl">
            <div className="text-8xl w-full text-right flex flex-row justify-between  text-primary">
                <Link href="./main/explorePharmacies"><Image src={arrow} alt="viewAll" /></Link>
                <h1>اكتشف الصيدليات</h1>
            </div>
            <div className="flex flex-row flex-wrap justify-around gap-4 *:transition-all *:hover:scale-105  ">
            {pharmacies.map((ph : pharmacy) =>{
                return (
                    <Card
                        key={`${ph.name}-${ph.latitude}-${ph.longitude}`}
                        name={ph.name}
                        location={ph.address}
                        phone={ph.phone}
                        img={ph.image}
                        latitude={ph.latitude}
                        longitude={ph.longitude}
                    />
                )
            })}
            </div>
        </div>
    </section>
}