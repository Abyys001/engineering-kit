import type { Metadata } from "next"
import type { ReactNode } from "react"

import { Providers } from "~/components/providers"
import "~/styles/globals.css"
import { dmSans, inter } from "./fonts"

export const metadata: Metadata = { title: { default: "Workroom", template: "%s · Workroom" }, description: "Projects, files and notifications for your team." }

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en" data-preset="customer-portal" className={`${dmSans.variable} ${inter.variable}`} suppressHydrationWarning>
      <body className="min-h-dvh antialiased">
        <Providers>{children}</Providers>
      </body>
    </html>
  )
}
