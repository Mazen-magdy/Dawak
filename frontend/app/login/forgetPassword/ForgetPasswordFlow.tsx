"use client"

import { useState } from "react"

import ResetPasswordScreen from "../../components/loginComponents/forgetpassword/ResetPasswordScreen"
import RequestCodeScreen from "../../components/loginComponents/forgetpassword/RequestCodeScreen"
import ResetFlowHeader from "../../components/loginComponents/forgetpassword/ResetFlowHeader"
import VerifyCodeScreen from "../../components/loginComponents/forgetpassword/VerifyCodeScreen"
import type { FlowStep } from "./types"

export default function ForgetPasswordFlow() {
    const [step, setStep] = useState<FlowStep>(1)
    const [email, setEmail] = useState("")
    const [accessToken, setAccessToken] = useState("")

    return (
        <main className="flex min-h-screen w-full items-center justify-center bg-background px-4 py-8">
            <section className="w-full max-w-lg rounded-2xl border border-stroke bg-background-2 p-5 shadow-sm sm:p-8">
                <ResetFlowHeader step={step} />
                {step === 1 && (
                    <RequestCodeScreen
                        email={email}
                        onEmailChange={setEmail}
                        onCodeSent={() => setStep(2)}
                    />
                )}
                {step === 2 && (
                    <VerifyCodeScreen
                        email={email}
                        onContinue={(token) => {
                            setAccessToken(token)
                            setStep(3)
                        }}
                    />
                )}
                {step === 3 && accessToken && (
                    <ResetPasswordScreen accessToken={accessToken} />
                )}
            </section>
        </main>
    )
}
