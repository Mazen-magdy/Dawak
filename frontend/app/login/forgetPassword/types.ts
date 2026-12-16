export type AuthApiResponse = {
    success: boolean
    message?: string
    session?: {
        access_token?: string | null
    } | null
}

export type FlowStep = 1 | 2 | 3
