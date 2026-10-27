import DawakLoader from "./components/Loader"
import Hero from "./components/Hero"
import Divider from "./components/generalComponents/Divider"
import Services from "./components/Services"
export default function Home() {
  return (
    <>
      {/* <DawakLoader width="w-full" height="h-full" theme="light" /> */}
      <Hero />
      <Divider />
      <Services />
      {/* <Pharmacies />
      <Footer />  */}
    </>
  );
}
