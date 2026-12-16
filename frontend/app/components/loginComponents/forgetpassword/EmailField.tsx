import Image from "next/image"

import emailIcon from "../../../Icons/signupIcons/email_svgrepo.com.svg"

type EmailFieldProps = {
    value: string
    onChange?: (value: string) => void
    readOnly?: boolean
}

export default function EmailField({
    value,
    onChange,
    readOnly = false,
}: EmailFieldProps) {
    return (
        <div className="space-y-2" dir="rtl">
            <label
                className="block text-sm font-medium text-primary"
                htmlFor="reset-email"
            >
                البريد الإلكتروني
            </label>
            <div className="relative">
                <input
                    autoComplete="email"
                    className="h-12 w-full rounded-lg border border-stroke bg-background px-4 pl-12 text-right text-primary outline-none focus:border-primary read-only:opacity-80"
                    dir="ltr"
                    id="reset-email"
                    name="email"
                    onChange={(event) => onChange?.(event.target.value)}
                    readOnly={readOnly}
                    required
                    type="email"
                    value={value}
                />
                <Image
                    alt=""
                    aria-hidden="true"
                    className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2"
                    height={16}
                    src={emailIcon}
                    width={23}
                />
            </div>
        </div>
    )
}
