"use client"

import type React from "react"
import { ThemeProvider } from "@/components/theme-provider"
import { Sidebar } from "@/components/sidebar"
import { usePathname } from "next/navigation"
import { AuthProvider } from "@/components/auth-provider"
import { Toaster } from "@/components/ui/toaster"
import { ErrorBoundary } from "react-error-boundary"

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
  const noSidebarPages = ["/", "/login", "/login/verify", "/signup", "/reset-password", "/reset-password/confirm"]
  const showSidebar = !noSidebarPages.includes(pathname)

  return (
    <ErrorBoundary FallbackComponent={FallbackComponent}>
    <AuthProvider>
      <ThemeProvider attribute="class" defaultTheme="dark" enableSystem disableTransitionOnChange>
        {showSidebar ? (
          // Phones scroll the page itself; only wider screens scroll inside <main>
          <div className="min-h-dvh bg-background md:flex md:h-dvh md:overflow-hidden">
            <Sidebar />
            <main className="min-w-0 pt-[calc(3.5rem+env(safe-area-inset-top))] pb-[calc(5rem+env(safe-area-inset-bottom))] md:flex-1 md:overflow-auto md:overscroll-contain md:pt-0 md:pb-0">{children}</main>
          </div>
        ) : (
          <main className="min-h-dvh">{children}</main>
        )}
        <Toaster />
      </ThemeProvider>
    </AuthProvider>
    </ErrorBoundary>
  )
}
