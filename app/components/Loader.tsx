import Image from 'next/image'
import lightlogo from "../icon.svg"
import darklogo from "../Icons/logo-2.svg"

type DawakLoaderProps = {
    width: string
    height: string
    theme: "light" | "dark"
}

export default function DawakLoader({ width, height, theme }: DawakLoaderProps) {
    const logo = theme === "light" ? lightlogo : darklogo

    return(
        <div className={`${width} ${height} flex flex-row justify-center bg-transparent`}>
            <Image src={logo} className='w-1/4 animate-pulse'  alt='loading'/>
        </div>
    )
}