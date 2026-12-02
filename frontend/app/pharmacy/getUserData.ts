import { cache } from "react"
import { cookies } from "next/headers"
import { redirect } from "next/navigation"

export type UserData = {
    id: string,
    name: string,
    email: string,
    phone: string,
    img: string,
    address: string,
    status : string
}

export const getUserData = cache(async (): Promise<UserData> => {
    const url = process.env.NEXT_PUBLIC_API_URL
    if (!url) {
        throw new Error("NEXT_PUBLIC_API_URL is not configured")
    }

    const token = (await cookies()).get("access-token")?.value
    if (!token) {
        redirect("/login")
    }

    const res = await fetch(`${url}/pharmacy/profile`, {
        headers: {
            Authorization: `Bearer ${token}`,
        },
        cache: "no-store",
    })

    if (res.status === 401) {
        redirect("/login")
    }
    if (!res.ok) {
        throw new Error(`Failed to load pharmacy profile (HTTP ${res.status})`)
    }

    const body: { data: UserData } = await res.json()
    return body.data
})
