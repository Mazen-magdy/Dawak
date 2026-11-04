import Image from "next/image"


import DawakLoader from "./components/Loader"
import Hero from "./components/Hero"
import Services from "./components/Services"
import Pharmacies from "./components/Pharmacies"
import Footer from "./components/Footer"

import wave from "./Icons/wave.svg"

export default function Home() {

  

  return (
    <>
      {/* <DawakLoader width="w-full" height="h-full" theme="light" /> */}
      <Hero />
      <Image src={wave} alt="wave" className="w-full !p-0 h-auto" />
      <Pharmacies />
      <Footer />
    </>
  );
}
