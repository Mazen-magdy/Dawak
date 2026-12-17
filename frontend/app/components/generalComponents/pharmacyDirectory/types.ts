export type PharmacyData = {
    id: string
    name: string
    description?: string | null
    image: string | null
    phone: string | null
    address: string | null
    latitude: number | null
    longitude: number | null
}

export type PharmacySort = "nearest" | "latest" | "farthest" | "oldest"

export type PharmacyListResponse = {
    success: boolean
    message?: string
    pharmacies: PharmacyData[]
    pagination: {
        page: number
        limit: number
        total: number
        totalPages: number
        hasNextPage: boolean
        hasPreviousPage: boolean
    }
}
