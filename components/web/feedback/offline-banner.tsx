"use client"

import { WifiOff } from "lucide-react"
import { useEffect, useState } from "react"

import { cn } from "@/lib/utils"

/** True once the browser fires `online`/`offline`; assumes online until proven otherwise (SSR-safe). */
export function useOnlineStatus(): boolean {
  const [online, setOnline] = useState(true)

  useEffect(() => {
    setOnline(navigator.onLine)
    const goOnline = () => setOnline(true)
    const goOffline = () => setOnline(false)
    window.addEventListener("online", goOnline)
    window.addEventListener("offline", goOffline)
    return () => {
      window.removeEventListener("online", goOnline)
      window.removeEventListener("offline", goOffline)
    }
  }, [])

  return online
}

export interface OfflineBannerProps {
  message?: string
  className?: string
}

/** Fixed top banner shown while `navigator.onLine` is false. Renders nothing while online. */
export function OfflineBanner({ message = "You're offline. Some actions may not be available.", className }: OfflineBannerProps) {
  const online = useOnlineStatus()
  if (online) return null

  return (
    <div
      role="status"
      aria-live="polite"
      className={cn("flex items-center justify-center gap-2 bg-warning px-4 py-2 text-caption font-medium text-warning-fg", className)}
    >
      <WifiOff className="size-4" aria-hidden="true" />
      {message}
    </div>
  )
}
