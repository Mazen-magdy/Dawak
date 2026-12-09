
import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import {createAuthenticatedSupabaseClient} from "../../../../lib/supabase/server"
export async function POST(req : Request){
    const token = (await cookies()).get("access-token")?.value;
    if(!token){
        return NextResponse.json({status: false, message: "not Authorized, try relogin"},
            {status: 403}
        );
    }
    const file = await req.blob();
    console.log(file);
    if(!file) 
        return NextResponse.json({status: false, message:"no image sent"}, {status : 400});
    const supabase = await createAuthenticatedSupabaseClient();
    if(!supabase){
        return NextResponse.json({status: false, message : "internal server error"},
            {status: 500}
        )
    }

    const userData = await getUserData(token);


    const {data, error} = await supabase.storage
    .from("patient_images")
    .upload(`${userData.data.id}.png`, file, { upsert: true, contentType: file.type })
    console.log("data", data);
    console.log("\nerror: ",error);
    if(error){
        return NextResponse.json({status:false, message:error.message}, {status: error.status})
    }
    const imgUrl = supabase.storage
    .from("patient_images")
    .getPublicUrl(data.path)
    console.log(imgUrl);

    const updateData = await updateImg(imgUrl.data.publicUrl,token)
    console.log(updateData)
    if(!updateData){
        return NextResponse.json({status:false,where : "when updating patient entry", message:updateData.message}, {status: updateData.status})
    }
    return NextResponse.json({status: true, message: data, url: imgUrl});

}

async function getUserData(token : string){
    const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/patient/profile`, {
        method : "GET",
        headers : {
            "Authorization" : `Bearer ${token}`
        }
    });
    const data = await res.json();
    console.log("userData", data);
    return data;
}

async function updateImg(imgUrl : string, token : string){
    const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/patient/profile`, {
        method : "PATCH",
        headers : {
            "Authorization" : `Bearer ${token}`,
            "Content-Type" : 'application/json'
        },
        body : JSON.stringify({img : imgUrl})
    })

    const result = await res.json();
    return result;
}