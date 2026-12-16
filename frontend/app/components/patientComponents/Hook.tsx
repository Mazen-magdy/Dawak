'use client'
import CreateRequest from "./createRequest/CreateRequest";

import { Dispatch, SetStateAction, useEffect, useState } from "react"

type userData = {
    name : string,
    id : string
}


export default function Actions({userData, token, request, setRquest} 
    : {userData: userData, token: string, request : boolean, setRquest : Dispatch<SetStateAction<boolean>>})
{
    

    return<div className="flex flex-col gap-4" id="home">
    <h1 className="text-right text-primary" lang="ar"> 👋{userData.name} أهلاً</h1>
    <div className="!w-full gap-3 card  *:text-background *:text-right flex flex-col items-end bg-primary rounded-2xl p-3">
        <h1 className="p-0">بتدور على دواء؟</h1>
        <p>اطلب أدويتك من أقرب الصيدليات
            المعتمدة بسهولة وبأسرع وقت</p>
        <button className="bg-accent text-white px-6 py-2 !text-center rounded-lg hover:scale-105 cursor-pointer"
        onClick={(e) => setRquest((current) => (true))}
        >اطلب الآن</button>
    </div>
    {request? <CreateRequest setRequest={setRquest} token={token} /> : ""}
    </div>
}