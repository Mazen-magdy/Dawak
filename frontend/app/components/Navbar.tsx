import Image from "next/image"

import login from "../Icons/Login.svg"
import logo from "../icon.svg"

import Link from 'next/link'

export default function Nav()
{
    const enterHandler = () => {
        
    }

    return(
        <nav className=" z-10 fixed w-full h-18 flex flex-row justify-between items-center bg-primary text-background  ">
                <div className="flex flex-row *:hover:scale-105 *:hover:rotate-2 justify-start flex-row-reverse gap-10 items-center  lg:text-2xl *:cursor-pointer">
                    <span className="name"><a href="#hero">الرئيسية</a></span>
                    <span className="name"><a href="#pharmacies">الصيدليات</a></span>
                { /*   <span className="name"><a href="#footer">عن دواك</a></span> */}
                <Link href={"./signup"} className="login cursor-pointer"> <Image src={login} className="w-10" alt="enter"/> </Link>
                </div>
                <span className="login flex flex-row justify-end items-center "><h2 className="lg:text-4xl"> دواك </h2> <Image src={logo} alt="logo" className="ml-3 w-10 " /> </span>
        </nav>
    )
}