import Image, { type ImageProps } from 'next/image'
import { redirect } from 'next/navigation'

type ActionCardProps = {
    icon: ImageProps["src"]
    header: string
    text: string
    action : () => void
}

export default function ActionCard({ icon, header, text, action }: ActionCardProps)
{
    return <div className='flex flex-col justify-center items-center rounded-2xl'
        onClick={e =>{
            e.preventDefault();
            action();         
        }}
    >
        <Image src={icon} alt={header} />
        <h3>{header}</h3>
        <p>{text}</p>
    </div>
}