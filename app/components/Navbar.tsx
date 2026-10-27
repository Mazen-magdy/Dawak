import Image from "next/image"

import login from "../Icons/Login.svg"
import logo from "../icon.svg"

export default function Nav()
{


    return(
        <nav className=" z-10 fixed w-full h-18 grid grid-cols-3 items-center bg-primary text-background *:m-3 text-center ">
                <button className="login cursor-pointer"> <Image src={login} className="w-10" alt="enter"/> </button>
                <span className="name"><h2>الصيدليات </h2></span>
                <span className="login flex flex-row justify-end items-center"><h2 className="text-4xl"> دواك </h2> <Image src={logo} alt="logo" className="ml-3 w-10" /> </span>
        </nav>
    )
}