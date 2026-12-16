"use client"

import Image from "next/image"
import { useState } from "react"

import eyeIcon from "../../../Icons/signupIcons/eye_svgrepo.com.svg"
import lockIcon from "../../../Icons/signupIcons/vectorlock.svg"

type PasswordFieldProps = {
    id: string
    label: string
    value: string
    onChange: (value: string) => void
}

export default function PasswordField({
    id,
    label,
    value,
    onChange,
}: PasswordFieldProps) {
    const [visible, setVisible] = useState(false)

    return (
        <div className="space-y-2" dir="rtl">
            <label className="block text-sm font-medium text-primary" htmlFor={id}>
                {label}
            </label>
            <div className="relative">
                <input
                    autoComplete="new-password"
                    className="h-12 w-full rounded-lg border border-stroke bg-background px-12 text-right text-primary outline-none focus:border-primary"
                    id={id}
                    minLength={8}
                    name={id}
                    onChange={(event) => onChange(event.target.value)}
                    placeholder={label}
                    required
                    type={visible ? "text" : "password"}
                    value={value}
                />
                <Image
                    alt=""
                    aria-hidden="true"
                    className="pointer-events-none absolute right-4 top-1/2 -translate-y-1/2"
                    height={16}
                    src={lockIcon}
                    width={16}
                />
                <button
                    aria-label={visible ? "إخفاء كلمة المرور" : "إظهار كلمة المرور"}
                    className="absolute left-4 top-1/2 -translate-y-1/2"
                    onClick={() => setVisible((current) => !current)}
                    type="button"
                >
                    <Image
                        alt=""
                        aria-hidden="true"
                        height={16}
                        src={eyeIcon}
                        width={16}
                    />
                </button>
            </div>
        </div>
    )
}
