export type PharmacyResponse = {
    id: number
    status: boolean
    price: number
    amount: number
    notes: string | null
    alternative?: string | null
    pharmacy: {
        id: string
        name: string
        image: string | null
        phone: string | null
        address: string | null
        latitude: number | null
        longitude: number | null
    } | null
}
