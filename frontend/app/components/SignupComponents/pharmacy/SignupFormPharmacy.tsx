
"use client";
import type React from "react";

import Image from "next/image";
import Link from "next/link";
import dynamic from "next/dynamic";
import {useRouter} from "next/navigation";
import { SubmitEvent, useState } from "react";


import eyeIcon from "../../../Icons/signupIcons/eye_svgrepo.com.svg";
import lockIcon from "../../../Icons/signupIcons/vectorlock.svg";
import useIcon from "../../../Icons/signupIcons/user_svgrepo.com.svg";
import emailIcon from "../../../Icons/signupIcons/email_svgrepo.com.svg";
import phoneIcon from "../../../Icons/signupIcons/VectorPhone.svg";
import locationIcon from "../../../Icons/location.svg";
import upload from "../../../Icons/signupIcons/upload.svg"
import Loader from "../../Loader";
import {InputField, PasswordField} from "../SignupForm"
import {MapField, FileField} from "./Fields"
const MapPicker = dynamic(() => import("./MapPicker"), { ssr: false });

/* types */
export type FormData = {
    fullName: string;
    address: string;
    email: string;
    phone: string;
    password: string;
    confirmPassword: string;
    documents : File | null;
    latitude  : string,
    longitude : string,
};

type FormField = keyof FormData;
type TextFormField = Exclude<FormField, "documents">;

export type FormStateProps = {
    formData: FormData;
    setFormData: React.Dispatch<React.SetStateAction<FormData>>;
};

type signupProp = {
    server : string | undefined
}

async function uploadDoc(file : File | null) { 
    if (!file) {
        return { status: false, message: "يرجى اختيار ملف PDF" };
    }

    const formData = new FormData();
    formData.append("file", file);

    const res = await fetch("/api/auth/pharmacy_document_save", {
        method: "POST",
        body: formData,
    })
    const data = await res.json();
    return data;
}

function CreateAccount(){

}

export default function SignupForm({server} : signupProp)
{

    const [formData, setFormData] = useState<FormData>({
        fullName: "",
        address: "",
        email: "",
        phone: "",
        password: "",
        confirmPassword: "",
        documents : null,
        latitude: "",
        longitude: ""
    });
    const router = useRouter();
    const [errormsg ,setErrormsg] = useState("");
    const [isLoading, setIsLoading] = useState(false);
    const SubmissionHandler = async (e: SubmitEvent)=>{
        e.preventDefault();
        console.log(formData);
        if(formData.password != formData.confirmPassword){
            setErrormsg("تحقق من تأكيد كلمة المرور")
            return;
        }
        if(!formData.address.trim()){
            setErrormsg("يرجى إدخال عنوان الصيدلية")
            return;
        }
        if(!formData.latitude || !formData.longitude){
            setErrormsg("يرجى تحديد موقع الصيدلية من الخريطة")
            return;
        }
        setIsLoading(true);
        try{
            const fileUpload = await uploadDoc(formData.documents);
            console.log(fileUpload);
            if(!fileUpload?.status){
                setErrormsg("حدث خطأ اثناء رفع الوثائق");
                setIsLoading(false);
                return;
            }
            const data = await fetch(`${server}/auth/pharmacy/signup`, {
                method: "POST",
                headers : {
                    "Content-Type" : "application/json"
                },
                body : JSON.stringify({
                    pharmacyName: formData.fullName,
                    address: formData.address,
                    email: formData.email,
                    phone: formData.phone,
                    password: formData.password,
                    legal_docs : fileUpload.link,
                    latitude: Number(formData.latitude),
                    longitude: Number(formData.longitude),
                })
            })
            console.log(data);
            const res =  await data.json();
            console.log(res);
            if(res.message == "Invalid login credentials" )
            {
                setErrormsg("invalid username or password");
            }
            if(res.success)
            {
                
                setErrormsg("");
                router.push("../../../login");
                return;
            }
            else{
                setErrormsg(res.message)
            }
            setIsLoading(false);
        }
        catch{
            setErrormsg("an error occured")
            setIsLoading(false);
            console.log("error");
        }
    }


    return(
        <section className='w-full lg:w-[600px] lg:bg-white border-stroke lg:border-[1px] rounded-xl flex flex-col items-end gap-2 lg:p-8 *:text-primary '>
            <h1>خطوتك الأولى مع دواك!</h1>  
            <p className="!text-grey">سجّل حسابك واطلب دواك بسهولة.</p>
            <form onSubmit={SubmissionHandler} action="#" className='w-full flex flex-col items-center gap-2 *:bg-white p-0 *:h-12 *:rounded-xl *:border-stroke *:border-[1px] *:w-full'>
                <InputField formData={formData} setFormData={setFormData} field="fullName" type="text" placeholder="اسم الصيدلية" Icon={useIcon} />
                <InputField formData={formData} setFormData={setFormData} field="email" type="email" placeholder="البريد الإلكتروني" Icon={emailIcon} />
                <InputField formData={formData} setFormData={setFormData} field="phone" type="tel" placeholder="رقم الهاتف" Icon={phoneIcon} />
                <PasswordField formData={formData} setFormData={setFormData} field="password" placeholder="كلمة المرور" />
                <PasswordField formData={formData} setFormData={setFormData} field="confirmPassword" placeholder="تأكيد كلمة المرور" />
                <FileField formData={formData} setFormData={setFormData} field="documents" placeholder="الوثائق الرسمية للصيدلية" />
                <MapField formData={formData} setFormData={setFormData} placeholder="موقع الصيدلية: " />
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