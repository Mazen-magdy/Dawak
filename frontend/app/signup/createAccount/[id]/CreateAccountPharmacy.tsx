import FormHeader from "@/app/components/SignupComponents/FormHeader";
import SignupFormPharmacy from "@/app/components/SignupComponents/pharmacy/SignupFormPharmacy";
export default function CreateAccountPharmacy() {
    const serverUrl = process.env.NEXT_PUBLIC_API_URL;
    return <section className="px-4 lg:px-96 w-[100vw] overflow-hidden! flex flex-col items-center py-20 gap-10 w-full h-[100vh] !min-h-fit bg-center  signup">
        <FormHeader />
        <SignupFormPharmacy server={serverUrl} />
    </section>;
}
