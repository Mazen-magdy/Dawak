"use client";

import FormHeader from "../components/SignupComponents/FormHeader"
import LoginForm from "../components/loginComponents/LoginForm"

export default function Login() {
    return <section className="px-4 lg:px-96 flex flex-col items-center justify-center py-20 gap-10 w-full h-[100vh] bg-center  signup">
        <FormHeader />
        <LoginForm /> 
    </section>;
}   
