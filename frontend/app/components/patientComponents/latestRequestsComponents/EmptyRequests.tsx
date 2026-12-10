type EmptyRequestsProps = {
    onCreateRequest: () => void
}

export default function EmptyRequests({ onCreateRequest }: EmptyRequestsProps) {
    return (
        <section
            aria-labelledby="empty-requests-title"
            className="flex flex-col items-center gap-4 py-8 text-center"
            dir="rtl"
        >
            <div className="grid h-40 w-40 place-items-center rounded-full bg-[#bff3e3] text-accent-3">
                <svg
                    aria-hidden="true"
                    className="h-20 w-20"
                    fill="none"
                    viewBox="0 0 64 64"
                    xmlns="http://www.w3.org/2000/svg"
                >
                    <path
                        d="M13 13 18 8l5 5 5-5 5 5 5-5 5 5 5-5 5 5v38a6 6 0 0 1-6 6H17a8 8 0 0 1-8-8V13l4 4V13Z"
                        fill="currentColor"
                    />
                    <path d="M18 22h23v4H18zm0 8h19v4H18zm0 8h19v4H18z" fill="#bff3e3" />
                    <circle cx="47" cy="24" r="3" fill="#bff3e3" />
                    <path
                        d="M9 49a8 8 0 0 0 8 8h28a6 6 0 0 0 6-6V17"
                        stroke="currentColor"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth="5"
                    />
                </svg>
            </div>

            <h2 className="text-3xl font-bold text-primary" id="empty-requests-title">
                سجل طلباتك فارغ
            </h2>
            <p className="max-w-xl text-xl text-grey-dark">
                لم تقم بإرسال أي طلبات أدوية بعد. ابدأ الآن وتابع ردود الصيدليات القريبة منك بسهولة
            </p>
            <button
                className="flex min-h-20 w-full items-center justify-center gap-3 rounded-3xl bg-primary px-6 text-2xl font-bold text-white transition hover:bg-accent-2"
                onClick={onCreateRequest}
                type="button"
            >
                <span>ابدأ أطلب الآن</span>
                <svg
                    aria-hidden="true"
                    className="h-9 w-9"
                    fill="none"
                    viewBox="0 0 36 36"
                    xmlns="http://www.w3.org/2000/svg"
                >
                    <circle cx="18" cy="18" r="15" stroke="currentColor" strokeWidth="3" />
                    <path d="M18 10v16m-8-8h16" stroke="currentColor" strokeLinecap="round" strokeWidth="3" />
                </svg>
            </button>
        </section>
    )
}
