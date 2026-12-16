"use client"

import Image, { type ImageProps } from 'next/image'
import { useState } from 'react'

import phone from "../Icons/phone.svg"
import location from "../Icons/location.svg"
type card = {
    name : string,
    location : string | null,
    phone : string | null,
    img : ImageProps["src"] | null,
    latitude : number | null,
    longitude : number | null,
}

export default function Card(info:card)
{
    const [imageFailed, setImageFailed] = useState(false)
    const image = typeof info.img === "string" ? info.img.trim() : info.img
    const phoneNumber = info.phone?.replace(/[^\d+]/g, "")
    const mapUrl =
        info.latitude !== null && info.longitude !== null
            ? `https://www.google.com/maps/search/?api=1&query=${info.latitude},${info.longitude}`
            : info.location
              ? `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(info.location)}`
              : null

    return(
        <div className='flex bg-background overflow-hidden justify-between w-full gap-3 flex-row p-3 rounded-2xl card lg:flex-col'>
            {image && !imageFailed ? (
                <Image
                    src={image}
                    alt={info.name}
                    width={300}
                    height={300}
                    className='h-40 w-1/2 shrink-0 rounded-2xl object-cover lg:h-60 lg:w-full'
                    onError={() => setImageFailed(true)}
                />
            ) : (
                <div
                    aria-label={`No image available for ${info.name}`}
                    className='h-40 w-1/2 shrink-0 animate-pulse rounded-2xl bg-gray-300 lg:h-60 lg:w-full'
                />
            )}
            <div className='flex min-w-0 flex-1 flex-col gap-2 text-right *:text-primary lg:w-full'>
                <h1 className='break-words text-sm font-medium lg:text-2xl'>{info.name}</h1>
                {mapUrl ? (
                    <a
                        href={mapUrl}
                        target='_blank'
                        rel='noreferrer'
                        className='flex min-w-0 flex-row-reverse items-start gap-2 break-words text-sm lg:text-2xl'
                    >
                        <Image src={location} alt='Open location in maps' width={18} height={18} className='mt-1 shrink-0' />
                        <span className='min-w-0 break-words'>{info.location || "عرض الموقع"}</span>
                    </a>
                ) : (
                    <p className='flex flex-row-reverse items-start gap-2 break-words text-sm lg:text-2xl'>
                        <Image src={location} alt='' width={18} height={18} className='mt-1 shrink-0' />
                        العنوان غير متاح
                    </p>
                )}
                {phoneNumber ? (
                    <a
                        href={`tel:${phoneNumber}`}
                        className='flex flex-row-reverse items-start gap-2 break-words text-sm lg:text-2xl'
                        dir='ltr'
                    >
                        <Image src={phone} alt='Call pharmacy' width={18} height={18} className='mt-1 shrink-0' />
                        <span>{phoneNumber}</span>
                    </a>
                ) : (
                    <p className='flex flex-row-reverse items-start gap-2 break-words text-sm lg:text-2xl'>
                        <Image src={phone} alt='' width={18} height={18} className='mt-1 shrink-0' />
                        رقم الهاتف غير متاح
                    </p>
                )}
            </div>
        </div>
    )
}