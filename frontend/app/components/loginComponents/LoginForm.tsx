"use client";
import type React from "react";

import Image from "next/image";
import Link from "next/link";
import {useRouter} from 'next/navigation'
import { SubmitEvent, useState, useRef } from "react";

import eyeIcon from "../../Icons/signupIcons/eye_svgrepo.com.svg";
import lockIcon from "../../Icons/signupIcons/vectorlock.svg";
import useIcon from "../../Icons/signupIcons/user_svgrepo.com.svg";
import emailIcon from "../../Icons/signupIcons/email_svgrepo.com.svg";
import phoneIcon from "../../Icons/signupIcons/VectorPhone.svg";


/* types */
type FormData = {
    email: string;
    password: string;
};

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
const [errormsg, setErrormsg] = useState("");

const router = useRouter();
    if(localStorage.getItem("token"))
    {
        router.push("../../patient")
    }

    const SubmissionHandler = async (e: SubmitEvent)=>{
        e.preventDefault();
        try{
            console.log(formData);
            const data = await fetch(`${server}/auth/patient/login`, {
                method: "POST",
                headers : {
                    "Content-Type" : "application/json"
                },
                body : JSON.stringify(formData)
            })
            console.log(data);
            const res =  await data.json();

            if(res.message == "Invalid login credentials" )
            {
                setErrormsg("هناك خطأ في الإيميل او كلمة المرور");
            }
            if(res.statusText == "Unauthorized")
            {
                setErrormsg("فعل الإيميل الخاص بك تفقد صندوق البريد");

            }
            if(res.success)
            {

                setErrormsg("")
                localStorage.setItem('token', res.session.access_token)
                localStorage.setItem('id', res.user.id)
                
                router.push('../patient')
                
            }
            console.log(res);
        }
        catch(error){
            setErrormsg("حد خطأ في الخادم");
            const err = error as Error;
            console.log("error", err);
        }
    }


    return(
        <section className='w-full lg:w-[600px] lg:bg-white border-stroke lg:border-[1px] rounded-xl flex flex-col items-end gap-5 lg:p-8 *:text-primary '>
            <h1 className=" lg:!text-5xl ">!أهلا بعودتك</h1>  
            <p className="!text-grey">سجل الدخول إلى حسابك للمتابعة.</p>
            <form onSubmit={SubmissionHandler} action="#" className='w-full flex flex-col items-center gap-5 *:bg-white p-0 *:h-12 *:rounded-xl *:border-stroke *:border-[1px] *:w-full'>
                <InputField formData={formData} setFormData={setFormData} field="email" type="email" placeholder="البريد الإلكتروني" Icon={emailIcon} />
                <PasswordField formData={formData} setFormData={setFormData} field="password" placeholder="كلمة المرور" />
                <p className="!border-none !bg-transparent text-sm cursor-pointer">هل نسيت كلمة المرور؟</p>
                <button className="cursor-pointer !rounded-3xl transition-all hover:scale-105 bg-primary! text-white" type="submit">تسجيل الدخول</button>
            </form>
            <div className="w-full">
                <p className="font-thin  !text-center">ليس لديك حساب ؟ <Link href={"/signup"} className="font-bold">إنشاء حساب جديد</Link> </p>
            </div>

            <p className="w-full text-center text-red-500!">{errormsg}</p>
        </section>
    )
}