import { cookies } from "next/headers";
import { NextResponse } from "next/server";

export async function POST(req : Request){
    const token = (await cookies()).get("access-token")?.value;
    const credentials = await req.json();
    if(!credentials){
        return NextResponse.json({status:false, message:"not specified"}, {status: 400})
    }
    const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/data-lists/requests?today=${credentials.today}&page=${credentials.page}&limit=${credentials.limit}`,{
        method : "GET",
        headers : {
            "Authorization" : `Bearer ${token}`
        }
    })

    const result = await res.json();

    console.log(result);

    if(!result){
        return NextResponse.json({status:false, message: result}, {status: 500});
    }
    return NextResponse.json({status:true, result});
}