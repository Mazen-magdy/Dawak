type NotificationPermissionState = NotificationPermission | "unsupported"

type BrowserAlertSetup = {
    permission: NotificationPermissionState
    soundEnabled: boolean
    soundSupported: boolean
}

let audioContext: AudioContext | null = null

export async function enableBrowserAlerts(): Promise<BrowserAlertSetup> {
    let soundResume: Promise<void> = Promise.resolve()
    let soundSupported = false

    if (typeof window !== "undefined" && "AudioContext" in window) {
        soundSupported = true
        audioContext ??= new window.AudioContext()
        if (audioContext.state === "suspended") {
            soundResume = audioContext.resume()
        }
    }

    let permissionRequest: Promise<NotificationPermission> | null = null
    let permission: NotificationPermissionState = "unsupported"
    if (typeof window !== "undefined" && "Notification" in window) {
        permission = Notification.permission
        if (permission === "default") {
            permissionRequest = Notification.requestPermission()
        }
    }

    await soundResume
    if (permissionRequest) {
        permission = await permissionRequest
    }

    return {
        permission,
        soundEnabled: audioContext?.state === "running",
        soundSupported,
    }
}

export function notifyBrowser({
    title,
    body,
    tag,
}: {
    title: string
    body: string
    tag?: string
}) {
    playNotificationSound()

    if (
        typeof window === "undefined" ||
        !("Notification" in window) ||
        Notification.permission !== "granted"
    ) {
        return
    }

    try {
        const notification = new Notification(title, {
            body,
            ...(tag ? { tag } : {}),
        })
        notification.onclick = () => {
            window.focus()
            notification.close()
        }
    } catch (error) {
        console.error("Could not display browser notification:", error)
    }
}

function playNotificationSound() {
    if (!audioContext || audioContext.state !== "running") {
        return
    }

    const oscillator = audioContext.createOscillator()
    const gain = audioContext.createGain()
    const now = audioContext.currentTime

    oscillator.type = "sine"
    oscillator.frequency.setValueAtTime(880, now)
    gain.gain.setValueAtTime(0.0001, now)
    gain.gain.exponentialRampToValueAtTime(0.12, now + 0.02)
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.22)
    oscillator.connect(gain)
    gain.connect(audioContext.destination)
    oscillator.start(now)
    oscillator.stop(now + 0.23)
}
