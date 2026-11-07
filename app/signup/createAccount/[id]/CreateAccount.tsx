"use client";

import FormHeader from "../../../components/SignupComponents/FormHeader"
import SignupForm from "../../../components/SignupComponents/SignupForm"

type CreateAccountProps = {
    id: string;
};

export default function CreateAccount({ id }: CreateAccountProps) {
    return <section className="px-4 lg:px-96 flex flex-col items-center py-20 gap-10 w-full h-[100vh] bg-center  signup">
        <FormHeader />
        <SignupForm />
    </section>;
}
