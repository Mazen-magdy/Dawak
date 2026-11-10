import Image from "next/image"


import Hero from "../components/Hero"
import Pharmacies from "../components/Pharmacies"
import Footer from "../components/Footer"

import wave from "../Icons/wave.svg"

export default function Home() {

  

  return (
    <>
      <Hero />
      {/* <Image src={wave} alt="wave" className="w-full !p-0 h-auto" /> */}
      <Pharmacies />
      <Footer />
    </>
  );
}
