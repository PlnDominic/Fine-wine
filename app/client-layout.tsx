"use client"

import type React from "react"
import { Inter } from "next/font/google"
import { ThemeProvider } from "@/components/theme-provider"
import { Sidebar } from "@/components/sidebar"
import { usePathname } from "next/navigation"
import { AuthProvider } from "@/components/auth-provider"
import { Toaster } from "@/components/ui/toaster"
import { ErrorBoundary } from "react-error-boundary"

const inter = Inter({ subsets: ["latin"] })

function FallbackComponent() {
  return null // Silent fallback for auth errors
}

export default function ClientLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  const pathname = usePathname()

  // Pages that should not show the sidebar
  const noSidebarPages = ["/", "/login", "/signup", "/reset-password", "/reset-password/confirm"]
  const showSidebar = !noSidebarPages.includes(pathname)

  return (
    <ErrorBoundary FallbackComponent={FallbackComponent}>
    <AuthProvider>
      <ThemeProvider attribute="class" defaultTheme="dark" enableSystem disableTransitionOnChange>
          <div className="min-h-screen flex flex-col">
            <div className="flex-1">
        {showSidebar ? (
                <div className="flex h-dvh overflow-hidden bg-background">
            <Sidebar />
            <main className="flex-1 overflow-auto overscroll-contain pt-[calc(3.5rem+env(safe-area-inset-top))] pb-[calc(4rem+env(safe-area-inset-bottom))] md:pt-0 md:pb-0 md:ml-0">{children}</main>
          </div>
        ) : (
                <main className="min-h-screen">{children}</main>
        )}
            </div>
          </div>
        <Toaster />
      </ThemeProvider>
    </AuthProvider>
    </ErrorBoundary>
  )
}
