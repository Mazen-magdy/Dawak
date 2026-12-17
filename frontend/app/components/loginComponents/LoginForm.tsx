"use client";
import type React from "react";

import Image from "next/image";
import Link from "next/link";
import {useRouter} from 'next/navigation'
import { SubmitEvent, useState, useRef } from "react";
import { toast } from "react-toastify";

import eyeIcon from "../../Icons/signupIcons/eye_svgrepo.com.svg";
import lockIcon from "../../Icons/signupIcons/vectorlock.svg";
import useIcon from "../../Icons/signupIcons/user_svgrepo.com.svg";
import emailIcon from "../../Icons/signupIcons/email_svgrepo.com.svg";
import phoneIcon from "../../Icons/signupIcons/VectorPhone.svg";
import Loader from "../Loader";


/* types */
type FormData = {
    email: string;
    password: string;
};

type LoginResponse = {
    success?: boolean
    message?: string
    code?: string
    user?: {
        user_metadata?: { account_type?: string }
    }
}

type FormField = keyof FormData;

type FormStateProps = {
    formData: FormData;
    setFormData: React.Dispatch<React.SetStateAction<FormData>>;
};

function PasswordField({
    formData,
    setFormData,
    field,
    placeholder,
}: FormStateProps & { field: "password"; placeholder: string }) {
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
                className="h-full w-full px-10 text-right"
                required
            />
            <button
                type="button"
                onClick={() => setShowPassword((isVisible) => !isVisible)}
                aria-label={showPassword ? "Hide password" : "Show password"}
                className="absolute inset-s-4 w-auto! border-0"
            >
                <Image src={eyeIcon} alt="" aria-hidden="true" />
            </button>
            
        </div>
    );
}

function InputField({
    formData,
    setFormData,
    field,
    type,
    placeholder,
    Icon,
}: FormStateProps & { field: FormField; type: React.HTMLInputTypeAttribute; placeholder: string; Icon: string }) {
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
                className="w-full text-right px-10 h-full"
                name={field}
                type={type}
                value={formData[field]}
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

type loginform = {
    server : string | undefined
}

export default function SignupForm({ server }: loginform)
{
const [formData, setFormData] = useState<FormData>({
    email: "",
    password: ""
})
const [isLoading, setIsLoading] = useState(false);

const router = useRouter();


    const SubmissionHandler = async (e: SubmitEvent)=>{
        e.preventDefault();
        toast.dismiss("login-error");
        setIsLoading(true);
        try {
            const response = await fetch(`/api/auth/login`, {
                method: "POST",
                headers : {
                    "Content-Type" : "application/json"
                },
                body : JSON.stringify(formData)
            })
            const result = await response.json() as LoginResponse
            console.log(result);
            if (!response.ok || !result.success) {
                const message = result.message?.toLowerCase() ?? ""
                if (result.code === "account_disabled") {
                    toast.error("هذا الحساب معطّل. يُرجى التواصل مع الإدارة.", { toastId: "login-error" })
                } else if (response.status === 403 || message.includes("verify your email")) {
                    toast.error("فعّل بريدك الإلكتروني من خلال رمز التحقق المرسل إليه.", { toastId: "login-error" })
                } else if (
                    response.status === 401 ||
                    message.includes("invalid email or password") ||
                    message.includes("invalid login credentials")
                ) {
                    toast.error("هناك خطأ في البريد الإلكتروني أو كلمة المرور.", { toastId: "login-error" })
                } else if (message.includes("invalid incoming data")) {
                    toast.error("تحقق من البريد الإلكتروني وكلمة المرور.", { toastId: "login-error" })
                } else {
                    toast.error(result.message || "تعذر تسجيل الدخول. حاول مرة أخرى.", { toastId: "login-error" })
                }
                return
            }

            const accountType = result.user?.user_metadata?.account_type
            if (accountType === "pharmacy") {
                router.push("/pharmacy")
            } else if (accountType === "patient") {
                router.push("/patient")
            } else if (accountType === "admin") {
                router.push("/admin")
            } else {
                toast.error("تعذر تحديد نوع الحساب. تواصل مع الدعم.", { toastId: "login-error" })
            }
        } catch {
            toast.error("تعذر الاتصال بالخادم. حاول مرة أخرى.", { toastId: "login-error" })
        } finally {
            setIsLoading(false)
        }
    }


    return(
        <section className='w-full lg:w-[600px] lg:bg-white border-stroke lg:border-[1px] rounded-xl flex flex-col items-end gap-5 lg:p-8 *:text-primary '>
            <h1 className=" lg:!text-5xl ">!أهلا بعودتك</h1>  
            <p className="!text-grey">سجل الدخول إلى حسابك للمتابعة.</p>
            <form onInput={() => toast.dismiss("login-error")} onSubmit={SubmissionHandler} action="#" className='w-full flex flex-col items-center gap-5 *:bg-white p-0 *:h-12 *:rounded-xl *:border-stroke *:border-[1px] *:w-full'>
                <InputField formData={formData} setFormData={setFormData} field="email" type="email" placeholder="البريد الإلكتروني" Icon={emailIcon} />
                <PasswordField formData={formData} setFormData={setFormData} field="password" placeholder="كلمة المرور" />
                <Link href="/login/forgetPassword" className="!border-none !bg-transparent text-sm cursor-pointer"><p >هل نسيت كلمة المرور؟</p></Link>
                <button disabled={isLoading} className="cursor-pointer !rounded-3xl transition-all hover:scale-105 bg-primary! text-white disabled:cursor-wait" type="submit">
                    {isLoading
                        ? <Loader width="w-full" height="h-full" theme="light" logoClassName="w-8 h-8 object-contain" />
                        : "تسجيل الدخول"}
                </button>
            </form>
            <div className="w-full">
                <p className="font-thin  !text-center">ليس لديك حساب ؟ <Link href={"/signup"} className="font-bold">إنشاء حساب جديد</Link> </p>
            </div>
            
        </section>
    )
}