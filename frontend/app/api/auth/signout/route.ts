import { NextResponse } from "next/server";

export async function POST(request : Request){
    const response = NextResponse.json({status: true});
    response.cookies.set("access-token", "", {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: 0,
    });
    return response;
}