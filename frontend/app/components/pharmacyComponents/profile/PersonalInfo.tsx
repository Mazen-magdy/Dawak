import Image from 'next/image'
import email from "../../../Icons/signupIcons/email_svgrepo.com.svg"
import phone from "../../../Icons/signupIcons/VectorPhone.svg"
import location from "../../../Icons/patient/location-gray.svg"
import type { UserData } from '@/app/pharmacy/getUserData'

type PersonalInfoData = Pick<UserData, "email" | "phone" | "address">
export default function PersonalInfo(data : PersonalInfoData){
    return<div className='flex text-right flex-col gap-4 justify-center items-center w-full'>
        <h1 className='w-full text-right'>البيانات الشخصية</h1>
        <div className='flex flex-col w-full gap-4 bg-white p-4 rounded-xl'>
            <div className='flex flex-col gap-2 items-end   pb-3 border-b-stroke border-b-[0.5px] hover:opacity-70 transition-all'>
                <div className='flex flex-row flex-row-reverse items-center justify-end gap-4 text-grey'>
                    <Image src={email} alt='email' />
                    <p>: البريد الإلكتروني </p>
                </div>
                <p>{data.email}</p>
            </div>
            <div className='flex flex-col items-end gap-2 pb-3 border-b-stroke border-b-[0.5px] hover:opacity-70 transition-all '>
                <div className='flex flex-row flex-row-reverse  justify-baseline gap-4 text-grey'>
                    <Image src={phone} alt='phone' />:رقم الهاتف </div>
                <p>{data.phone}</p>
            </div>
            <div className='flex flex-col items-end gap-2 hover:opacity-70 transition-all '  >
                <div className='flex flex-row flex-row-reverse  justify-baseline gap-4 text-grey'>
                    <Image src={location} alt='address' />:العنوان</div>
                <p>{data.address}</p>
            </div>
        </div>
    </div>
}