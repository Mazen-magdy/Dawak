import Image, { type ImageProps } from 'next/image'

type ActionCardProps = {
    icon: ImageProps["src"]
    header: string
    text: string
}

export default function ActionCard({ icon, header, text }: ActionCardProps)
{
    return <div className='flex flex-col justify-center items-center rounded-2xl'>
        <Image src={icon} alt={header} />
        <h3>{header}</h3>
        <p>{text}</p>
    </div>
}