import {z} from 'zod'

const signinSchema = z.object({
    email : z.string().email("email is required"),
    password : z.string()
})

export {signinSchema}