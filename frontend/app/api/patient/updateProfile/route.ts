import { METHODS } from "http";
import { cookies } from "next/headers";
import { NextRequest, NextResponse } from "next/server";

export  async function POST(req : Request){
    const headers = req.headers;
    const token = (await cookies()).get("access-token")?.value;
    if(!token){
        return NextResponse.json({status : false, message:"authorization required, try to relogin"},
            {status: 403})
    }
    console.log(token,'\n')
    const body = await req.json();
    console.log(body);
    let res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/patient/profile`, {
        method : "PATCH",
        headers : {
            "Authorization" : `Bearer ${token}`,
            "Content-Type": "application/json",
        },
        body : JSON.stringify(body)
    })
    const result = await res.json();
    console.log(result);
    if(!result.success) 
    {   return NextResponse.json({status: false, message:result.errors[0].message}, {status:400}) }
    else{
        return NextResponse.json(result);
    }
}