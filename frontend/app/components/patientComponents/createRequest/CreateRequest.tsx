import { Dispatch, SetStateAction } from "react";

export default function CreateRequest({setRequest} : {setRequest: Dispatch<SetStateAction<boolean>>}){
    return <div className="bg-white absolute min-w-11/12 h-90 self-center rounded-2xl py-6 px-3 flex felx-col justify-center">
        <div className="flex flex-row w-full h-4 flex-row-reverse justify-between items-center">
            <button area-label="close" className="w-10 h-10 text-center hover:bg-background rounded-full p-1">x</button>
            <h1>اطلب دواك</h1>
        </div>

        <form action="#">
            <input type="text" placeholder="اسم الدواء" required/>
            <input type="file" />
        </form>
    </div>
}