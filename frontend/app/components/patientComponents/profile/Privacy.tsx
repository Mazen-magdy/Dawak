"use client";

import Image from "next/image"
import { useState } from "react";

import {Signout} from "../Nav"
import EditEmail from "./EditEmail";
import EditPassword from "./EditPassword";

import email from "../../../Icons/signupIcons/email_svgrepo.com.svg"
import lock from "../../../Icons/signupIcons/vectorlock.svg"
import arrow from "../../../Icons/patient/viewall.svg"
import logout from "../../../Icons/patient/log out.svg"

export default function Privacy(){
    const [activeDialog, setActiveDialog] = useState<"email" | "password" | null>(null);

    return<>
        {activeDialog === "email" && (
            <EditEmail onClose={() => setActiveDialog(null)} />
        )}
        {activeDialog === "password" && (
            <EditPassword onClose={() => setActiveDialog(null)} />
        )}
        <div className=' flex text-right flex-col gap-4 justify-center items-center w-full'>
        <h1 className='w-full text-right'>الأمان والخصوصية:</h1>
        <div className='flex flex-col  w-full gap-4 bg-white p-4  rounded-xl'>
            <button
                className='border-b-2 border-b-stroke pb-3 flex flex-row gap-4 flex-row-reverse justify-between w-full hover:opacity-70 transition-all cursor-pointer text-right'
                onClick={() => setActiveDialog("email")}
                type="button"
            >
                <div className=" flex flex-row flex-row-reverse items-center gap-4">
                    <Image src={email} alt="email" />
                    <p className="text-xl!">تعديل البريد الإلكتروني</p>
                </div>
                <Image src={arrow} alt="" />
            </button>
            <button
                className='flex flex-row gap-4 flex-row-reverse justify-between w-full hover:opacity-70 transition-all cursor-pointer text-right'
                onClick={() => setActiveDialog("password")}
                type="button"
            >
                <div className="flex flex-row flex-row-reverse items-center gap-4">
                    <Image src={lock} alt="lock" />
                    <p className="text-xl!">تعديل كلمة المرور</p>
                </div>
                <Image src={arrow} alt="" />
            </button>
        </div>
        <div className="rounded-xl flex flex-row text-error p-4 bg-white w-full justify-baseline gap-4 flex-row-reverse cursor-pointer hover:opacity-70 transition-all" onClick={Signout}>
            <Image src={logout} alt="logout" />
            <p className="text-xl!" >تسجيل الخروج</p>
        </div>
        </div>
    </>
}