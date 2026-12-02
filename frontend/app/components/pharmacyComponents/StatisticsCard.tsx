import Image, { type ImageProps } from 'next/image'

type ActionCardProps = {
    bg : string
    header: string
    header_color : string
    text: string
    text_color: string
}

export default function StatisticsCard({ bg, header, text, text_color, header_color }: ActionCardProps)
{
    return <div className={`${bg} flex flex-col justify-center items-center rounded-2xl shadow-lg`}>
        <h3 className={`${header_color} lg:text-3xl font-bold`}>{header}</h3>
        <p className={`${text_color} lg:text-2xl! font-bold!` }>{text}</p>
    </div>
}