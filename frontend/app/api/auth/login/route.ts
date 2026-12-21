import { NextResponse } from "next/server";

export async function POST(request : Request){
    const credentials = await request.json();

    const response =  await fetch(`${process.env.NEXT_PUBLIC_API_URL}/auth/login`, {
                method: "POST",
                headers : {
                    "Content-Type" : "application/json"
                },
                body : JSON.stringify(credentials),
                cache : "no-store"
            })
    const payload = await response.json();
    if(!response.ok)
        return NextResponse.json({
            ...payload, 
            status: false
        }, { status: response.status })

    const token = payload.session?.access_token;
    const refresh_token = payload.session?.refresh_token;
    const maxAge = payload.session?.expires_in;

    if(!token || typeof maxAge !== "number")
        return NextResponse.json(
        {
            success: false,
            message: "Login response did not include a valid session.",
            status: 502 
        }, { status: 502 })
    const Frontresponse = NextResponse.json({
        success: true,
        user: payload.user
    })
    Frontresponse.cookies.set("access-token", token, {
        httpOnly: true,
        secure: process.env.NODE_ENV == "production",
        sameSite : 'lax',
        path: "/",
        maxAge : maxAge,
    })
    Frontresponse.cookies.set("refresh-token", refresh_token, {
        httpOnly: true,
        secure: process.env.NODE_ENV == "production",
        sameSite : 'lax',
        path: "/",
        maxAge : maxAge,
    })
    return Frontresponse;
}