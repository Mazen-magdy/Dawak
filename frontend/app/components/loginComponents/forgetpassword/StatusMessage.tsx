export default function StatusMessage({
    message,
    variant,
}: {
    message: string
    variant: "error" | "success"
}) {
    if (!message) return null

    return (
        <p
            className={`rounded-lg px-4 py-3 text-sm ${
                variant === "success"
                    ? "bg-state-color-green text-accent-3"
                    : "bg-state-color-red text-error"
            }`}
            dir="rtl"
            role={variant === "error" ? "alert" : "status"}
        >
            {message}
        </p>
    )
}
