'use client'
import Responses from "@/app/components/patientComponents/request/Responses";
import Header from "@/app/components/patientComponents/request/Header";
import back from "../../Icons/patient/request/Back.svg"

import Image from "next/image";
import { redirect } from "next/navigation";
export default function request(){
    return <div className="pt-25 flex flex-col w-full items-end px-5">
        <div className="flex flex-row justify-between w-full flex-row-reverse">
            <h1>تفاصيل الطلب</h1>
            <div onClick={(e)=>redirect("../patient")}>
                <Image src={back} alt="back"></Image>
            </div>
        </div>
        <Header />
        <Responses />
    </div>
}