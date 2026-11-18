"use client";

import FormHeader from "../../../components/SignupComponents/FormHeader"
import SignupForm from "../../../components/SignupComponents/SignupForm"

type CreateAccountProps = {
    id: string;
};

export default function CreateAccount({ id }: CreateAccountProps) {
    const serverUrl = process.env.NEXT_PUBLIC_API_URL;
    return <section className="px-4 lg:px-96 w-[100vw] overflow-hidden! flex flex-col items-center py-20 gap-10 w-full h-[100vh] !min-h-fit bg-center  signup">
        <FormHeader />
        <SignupForm server={serverUrl} />
    </section>;
}
