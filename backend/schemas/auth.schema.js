import {z} from 'zod'

//غير مستخدمين 
export const patientSignupSchema = z.object({
    name: z.string().min(2).max(100),
    email: z.string().email("البريد الإلكتروني غير صحيح"),
    phone: z.string().regex(/^[0-9]{10}$/, "رقم الهاتف غير صحيح"),
    password: z.string().min(8, "Password must be at least 8 characters")
})

export const pharmacySignupSchema = z.object({
    name: z.string().min(2).max(100),
    email: z.string().email("البريد الإلكتروني غير صحيح"),
    phone: z.string().regex(/^[0-9]{10}$/, "رقم الهاتف غير صحيح"),
    password: z.string().min(8, "Password must be at least 8 characters"),
})

/*******/


export const signinSchema = z.object({
    email : z.string().email("البريد الإلكتروني غير صحيح"),
    password : z.string().min(8, "Password must be at least 8 characters")
})


export const forgotPasswordSchema = z.object({
    email: z.string().email("البريد الإلكتروني غير صحيح")
});


export const verifyOtpSchema = z.object({
    email: z.string().email("البريد الإلكتروني غير صحيح"),
    otp: z.string().length(6, "كود التحقق يجب أن يكون 6 أرقام")
});

export const resetPasswordSchema = z.object({
    access_token: z.string().min(1, "Access token is required"),
    new_password: z.string().min(8, "Password must be at least 8 characters"),
    confirm_password: z.string()
}).refine(
    (data) => data.new_password === data.confirm_password,
    {
        message: "كلمتا المرور غير متطابقتين",
        path: ["confirm_password"]
    }
);