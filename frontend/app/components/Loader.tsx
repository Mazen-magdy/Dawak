import Image from 'next/image'
import lightlogo from "../icon.svg"
import darklogo from "../Icons/logo-2.svg"

type DawakLoaderProps = {
    width: string
    height: string
    theme: "light" | "dark"
    logoClassName?: string
}

export default function DawakLoader({ width, height, theme, logoClassName = "w-1/4" }: DawakLoaderProps) {
    const logo = theme === "light" ? lightlogo : darklogo

    return(
        <div className={`${width} ${height} flex flex-row justify-center items-center bg-transparent`}>
            <Image src={logo} className={`${logoClassName} animate-pulse`} alt="loading" />
        </div>
    )
}