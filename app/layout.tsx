import type React from "react"
import type { Metadata, Viewport } from "next"
import { Inter } from "next/font/google"
import "../styles/globals.css"
import ClientLayout from "./client-layout"

const inter = Inter({ subsets: ["latin"], variable: '--font-inter' })

export const metadata: Metadata = {
  title: "Camp's Inputs - Input Supply Management",
  description: "Track sales, manage clients, handle payments, and store documentation for your input supply business",
  generator: 'v0.dev',
  // Lets "Add to Home Screen" on iPhone open the app full screen, without Safari's bars
  appleWebApp: { capable: true, title: "Camp's Inputs", statusBarStyle: "black" },
  other: { "apple-mobile-web-app-capable": "yes" },
}

export const viewport: Viewport = {
  themeColor: "#0a0a0b",
  // Lets the tab bar sit clear of the iPhone home indicator
  viewportFit: "cover",
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className={`${inter.variable} font-sans`}>
        <ClientLayout>{children}</ClientLayout>
      </body>
    </html>
  )
}
