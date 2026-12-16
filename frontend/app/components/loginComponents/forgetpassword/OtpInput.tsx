"use client"

import { useRef, type ClipboardEvent } from "react"

const OTP_LENGTH = 6

export default function OtpInput({
    value,
    onChange,
}: {
    value: string
    onChange: (value: string) => void
}) {
    const inputRefs = useRef<Array<HTMLInputElement | null>>([])
    const digits = value.padEnd(OTP_LENGTH, " ").slice(0, OTP_LENGTH)

    function updateDigit(index: number, digit: string) {
        const nextValue = digits.split("")
        nextValue[index] = digit
        onChange(nextValue.join("").replace(/ /g, ""))

        if (digit && index < OTP_LENGTH - 1) {
            inputRefs.current[index + 1]?.focus()
        }
    }

    function handlePaste(event: ClipboardEvent<HTMLDivElement>) {
        event.preventDefault()
        const pastedCode = event.clipboardData
            .getData("text")
            .replace(/\D/g, "")
            .slice(0, OTP_LENGTH)

        onChange(pastedCode)
        inputRefs.current[Math.min(pastedCode.length, OTP_LENGTH - 1)]?.focus()
    }

    return (
        <div
            aria-label="رمز التحقق"
            className="flex justify-center gap-2"
            dir="ltr"
            onPaste={handlePaste}
        >
            {Array.from({ length: OTP_LENGTH }, (_, index) => (
                <input
                    aria-label={`الخانة ${index + 1} من ${OTP_LENGTH}`}
                    autoComplete={index === 0 ? "one-time-code" : "off"}
                    className="h-12 w-10 rounded-lg border border-stroke bg-background text-center text-lg text-primary outline-none focus:border-primary sm:w-12"
                    inputMode="numeric"
                    key={index}
                    maxLength={1}
                    onChange={(event) => {
                        const digit = event.target.value.replace(/\D/g, "").slice(-1)
                        updateDigit(index, digit)
                    }}
                    onKeyDown={(event) => {
                        if (
                            event.key === "Backspace" &&
                            !digits[index] &&
                            index > 0
                        ) {
                            inputRefs.current[index - 1]?.focus()
                        }
                    }}
                    ref={(element) => {
                        inputRefs.current[index] = element
                    }}
                    type="text"
                    value={digits[index] === " " ? "" : digits[index]}
                />
            ))}
        </div>
    )
}
