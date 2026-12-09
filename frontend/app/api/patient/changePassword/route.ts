import { cookies } from "next/headers";
import { NextResponse } from "next/server";

export async function POST(req : Request){
    const token = (await cookies()).get("access-token")?.value;
    const body = await req.json();
    console.log(JSON.stringify(body));
    if(!body.currentPassword)
        return NextResponse.json({status: false, message : "didn't send the currentPassword"}, {status:400})
    if(!body.newPassword)
        return NextResponse.json({status: false, message : "didn't send the newPassword"}, {status:400})
        
    const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/patient/profile/password`, {
        method : "PATCH",
        headers : {
            "Authorization" : `Bearer ${token}`,
            "Content-Type" : "application/json",
        },
        body : JSON.stringify(body)
    })

    const result = await res.json();
    console.log(result);
    if(!result.success){
        return NextResponse.json({status : false, message : "not success"}, {status : 500})
    }
    return NextResponse.json({status: true, message: result});
}