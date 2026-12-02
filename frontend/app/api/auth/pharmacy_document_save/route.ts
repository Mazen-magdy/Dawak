import { NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";
import { randomUUID } from "node:crypto";
// request will have the file and return the url
export async function POST(request: Request) {
    const formData = await request.formData();
    const file = formData.get("file");
    if (!(file instanceof File)) {
        return NextResponse.json(
            { status: false, message: "No file was received" },
            { status: 400 },
        );
    }
    if (file.type !== "application/pdf")
        return NextResponse.json({status: false, message:"invalid file type send pdf file only"});
    
    const URL = process.env.NEXT_PUBLIC_SUPABASE_URL
    const KEY = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY
    if(!URL || !KEY)
        return NextResponse.json({status: false, message: "internal Next server Error"});
    const supabase = await createClient(URL, KEY);
    const objectPath = `${randomUUID()}.pdf`;
    const {data, error} = await supabase.storage.from("pharmacies-documents").upload(objectPath, file, {contentType : 'application/pdf'});
    if(error)
        return NextResponse.json({status: false, message: error});
    const url = data.fullPath;
    return NextResponse.json({status: true, link: url});
} 