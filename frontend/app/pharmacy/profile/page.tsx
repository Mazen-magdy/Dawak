import { Profiler, Suspense } from 'react'
import Image from 'next/image'
import {getUserData} from '../getUserData'
import Loader from '@/app/components/Loader'
import ProfileHead from "../../components/pharmacyComponents/profile/ProfileHead"
import PersonalInfo from "../../components/pharmacyComponents/profile/PersonalInfo"
import Privacy from "../../components/pharmacyComponents/profile/Privacy"

async function Profile(){
    const userData = await getUserData()
    return<div className='flex !flex-col justify-center gap-4 py-18 w-full text-primary text-xl'>
        <ProfileHead name={userData.name} img={userData.img} />
        <div className="flex w-full flex-col gap-4 px-8">
            <PersonalInfo email={userData.email} phone={userData.phone} address={userData.address} />
            <Privacy />
        </div>
    </div>
}

export default function PatientProfile() {
    return<Suspense fallback={<Loader width="w-[100vw]" height="h-[100vh]" theme="light" />}>
        <Profile />
    </Suspense>

}