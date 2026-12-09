import { Profiler, Suspense } from 'react'
import Image from 'next/image'
import {getUserData} from '../getUserData'
import Loader from '@/app/components/Loader'
import ProfileHead from "../../components/patientComponents/profile/ProfileHead"
import PersonalInfo from "../../components/patientComponents/profile/PersonalInfo"
import Privacy from "../../components/patientComponents/profile/Privacy"

async function Profile(){
    const userData = await getUserData()
    console.log(userData)
    return<div className='flex !flex-col justify-center gap-4 py-24 px-8 w-full text-primary text-xl'>
        <ProfileHead name={userData.name} img={userData.img} phone={userData.phone} address={userData.address} />
        <PersonalInfo email={userData.email} phone={userData.phone} address={userData.address} />
        <Privacy />
    </div>
}

export default function PatientProfile() {
    return<Suspense fallback={<Loader width="w-[100vw]" height="h-[100vh]" theme="light" />}>
        <Profile />
    </Suspense>

}