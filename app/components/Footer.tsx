import Image from "next/image"
import Link from 'next/link'
import logo from "../icon.svg"

export default function Footer()
{
    return(
        <section id="footer" className="bg-primary text-background py-3 text-right *:p-2">
            <span className="login flex flex-row justify-end items-center text-4xl">
                <h2 className="text-4xl"> دواك </h2> 
                <Image src={logo} alt="logo" className="ml-3 w-10" />
            </span>
        
            <p>دواك، خطوة أسهل لصحتك.</p>
            <Link href="./Signin" className="underline underline-offset-1 text-accent">إنشاء حساب</Link>
            <p className="!text-left">Dawak 2026 &copy;</p>
        </section>
    )
}