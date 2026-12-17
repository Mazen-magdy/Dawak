"use client";
import type React from "react";

import Image from "next/image";
import Link from "next/link";
import { SubmitEvent, useState } from "react";

import eyeIcon from "../../Icons/signupIcons/eye_svgrepo.com.svg";
import lockIcon from "../../Icons/signupIcons/vectorlock.svg";
import useIcon from "../../Icons/signupIcons/user_svgrepo.com.svg";
import emailIcon from "../../Icons/signupIcons/email_svgrepo.com.svg";
import phoneIcon from "../../Icons/signupIcons/VectorPhone.svg";
import Loader from "../Loader";
import SignupOtpVerification from "./SignupOtpVerification";

/* types */
type FormData = {
    fullName: string;
    email: string;
    phone: string;
    password: string;
    confirmPassword: string;
};

type FormStateProps<T> = {
    formData: T;
    setFormData: React.Dispatch<React.SetStateAction<T>>;
};

type StringField<T> = {
    [K in keyof T]-?: T[K] extends string ? K : never;
}[keyof T] & string;

export function PasswordField<
    T extends { password: string; confirmPassword: string },
>({
    formData,
    setFormData,
    field,
    placeholder,
}: FormStateProps<T> & {
    field: "password" | "confirmPassword";
    placeholder: string;
}) {
    const [showPassword, setShowPassword] = useState(false);
    const password = formData[field];

    return (
        <div className="relative flex flex-row-reverse w-full items-center">
            
            {!password && (
                <Image
                    src={lockIcon}
                    alt=""
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-e-4"
                />
            )}
            <input
                name={field}
                value={password}
                onChange={(event) =>
                    setFormData((previous) => ({
                        ...previous,
                        [field]: event.target.value,
                    }))
                }
                type={showPassword ? "text" : "password"}
                placeholder={placeholder}
                className="h-full w-full px-10 "
                dir={(formData[field] == "")? "rtl" : "ltr" }
                required
            />
            <button
                type="button"
                onClick={() => setShowPassword((isVisible) => !isVisible)}
                aria-label={showPassword ? "Hide password" : "Show password"}
                className="absolute inset-s-4 w-auto! border-0 cursor-pointer"
            >
                <Image src={eyeIcon} alt="" aria-hidden="true" />
            </button>
            
        </div>
    );
}

export function InputField<T extends object, K extends StringField<T>>({
    formData,
    setFormData,
    field,
    type,
    placeholder,
    Icon,
}: FormStateProps<T> & {
    field: K;
    type: React.HTMLInputTypeAttribute;
    placeholder: string;
    Icon: string;
}) {
    return(
        <div className="relative flex flex-row-reverse w-full items-center">
            {!formData[field] && (
                <Image
                    src={Icon}
                    alt={placeholder}
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-e-4"
                />
            )}
            <input 
                className="w-full  px-10 h-full"
                dir={(formData[field] == "")? "rtl" : "ltr" }
                name={field}
                type={type}
                value={String(formData[field])}
                placeholder={placeholder}
                onChange={(event) =>
                    setFormData((previous) => ({
                        ...previous,
                        [field]: event.target.value,
                    }))
                }
            />
        </div>
    )
}

type signupProp = {
    server : string | undefined
}
export default function SignupForm({server} : signupProp)
{

    const [formData, setFormData] = useState<FormData>({
        fullName: "",
        email: "",
        phone: "",
        password: "",
        confirmPassword: "",
    });
    const [errormsg ,setErrormsg] = useState("");
    const [isLoading, setIsLoading] = useState(false);
    const [verificationEmail, setVerificationEmail] = useState<string | null>(null);
    const SubmissionHandler = async (e: SubmitEvent)=>{
        e.preventDefault();
        if(formData.password != formData.confirmPassword){
            setErrormsg("تحقق من تأكيد كلمة المرور")
            return;
        }
        setIsLoading(true);
        try{
            if (!server) {
                throw new Error("تعذر الاتصال بالخادم.")
            }
            const response = await fetch(`${server}/auth/patient/signup`, {
                method: "POST",
                headers : {
                    "Content-Type" : "application/json"
                },
                body : JSON.stringify(formData)
            })
            const result = await response.json() as { success?: boolean; message?: string }
            if (!response.ok || !result.success) {
                setErrormsg(result.message || "تعذر إنشاء الحساب.")
                return
            }

            setErrormsg("")
            setVerificationEmail(formData.email.trim())
        } catch (error) {
            setErrormsg(error instanceof Error ? error.message : "تعذر إنشاء الحساب.")
        } finally {
            setIsLoading(false)
        }
    }

    if (verificationEmail) {
        return <SignupOtpVerification email={verificationEmail} />
    }

    return(
        <section className='w-full lg:w-[600px] lg:bg-white border-stroke lg:border-[1px] rounded-xl flex flex-col items-end gap-2 lg:p-8 *:text-primary '>
            <h1>خطوتك الأولى مع دواك!</h1>  
            <p className="!text-grey">سجّل حسابك واطلب دواك بسهولة.</p>
            <form onSubmit={SubmissionHandler} action="#" className='w-full flex flex-col items-center gap-2 *:bg-white p-0 *:h-12 *:rounded-xl *:border-stroke *:border-[1px] *:w-full'>
                <InputField formData={formData} setFormData={setFormData} field="fullName" type="text" placeholder="الاسم" Icon={useIcon} />
                <InputField formData={formData} setFormData={setFormData} field="email" type="email" placeholder="البريد الإلكتروني" Icon={emailIcon} />
                <InputField formData={formData} setFormData={setFormData} field="phone" type="tel" placeholder="رقم الهاتف" Icon={phoneIcon} />
                <PasswordField formData={formData} setFormData={setFormData} field="password" placeholder="كلمة المرور" />
                <PasswordField formData={formData} setFormData={setFormData} field="confirmPassword" placeholder="تأكيد كلمة المرور" />
                <button disabled={isLoading} className="cursor-pointer transition-all hover:scale-105 !bg-primary text-white disabled:cursor-wait" type="submit">
                    {isLoading
                        ? <Loader width="w-full" height="h-full" theme="light" logoClassName="w-8 h-8 object-contain" />
                        : "إنشاء حساب"}
                </button>
            </form>
            <div className="w-full flex flex-row justify-center">
                <p className="font-thin "> لديك حساب بالفعل ؟ <Link href={"/login"} className="font-bold">تسجيل الدخول</Link> </p>
            </div>
            <p className="w-full text-center text-red-500!">{errormsg}</p>
        </section>
    )
}
