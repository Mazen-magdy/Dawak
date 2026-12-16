"use client"

import Image from "next/image"
import { useEffect, useState } from "react"

export default function PrescriptionPreview({ image }: { image: string }) {
    const [isOpen, setIsOpen] = useState(false)

    useEffect(() => {
        if (!isOpen) return

        function handleKeyDown(event: KeyboardEvent) {
            if (event.key === "Escape") {
                setIsOpen(false)
            }
        }

        window.addEventListener("keydown", handleKeyDown)
        return () => window.removeEventListener("keydown", handleKeyDown)
    }, [isOpen])

    return (
        <>
            <button
                className="shrink-0 rounded-lg cursor-pointer border border-stroke bg-background px-3 py-1 text-xs font-medium text-primary transition hover:bg-state-color-blue"
                onClick={() => setIsOpen(true)}
                type="button"
            >
                عرض الروشتة
            </button>
            {isOpen && (
                <div
                    className="fixed inset-0 z-[1200] flex items-center justify-center bg-primary/60 p-4 backdrop-blur-sm"
                    onMouseDown={(event) => {
                        if (event.target === event.currentTarget) {
                            setIsOpen(false)
                        }
                    }}
                >
                    <section
                        aria-labelledby="prescription-preview-title"
                        aria-modal="true"
                        className="flex h-[88dvh] w-full max-w-6xl flex-col rounded-2xl bg-background p-3 text-primary shadow-2xl sm:p-5"
                        dir="rtl"
                        role="dialog"
                    >
                        <header className="mb-3 flex items-center justify-between gap-4">
                            <h2
                                className="text-lg font-bold"
                                id="prescription-preview-title"
                            >
                                صورة الروشتة
                            </h2>
                            <button
                                aria-label="إغلاق معاينة الروشتة"
                                className="grid size-10 shrink-0 place-items-center rounded-full text-2xl text-grey-dark transition hover:bg-state-color-blue"
                                onClick={() => setIsOpen(false)}
                                type="button"
                            >
                                ×
                            </button>
                        </header>
                        <div className="relative min-h-0 flex-1 overflow-hidden rounded-xl bg-background-2">
                            <Image
                                alt="صورة الروشتة"
                                className="object-contain"
                                fill
                                sizes="(max-width: 640px) 100vw, 90vw"
                                src={image}
                            />
                        </div>
                    </section>
                </div>
            )}
        </>
    )
}
