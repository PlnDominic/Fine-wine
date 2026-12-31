"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import { Home, Package, Receipt, Settings, Users, Building2 } from "lucide-react"

import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import { LogoutButton } from "@/components/logout-button"

export function Sidebar() {
  const pathname = usePathname()
  const routes = [
    {
      name: "Dashboard",
      path: "/dashboard",
      icon: Home,
    },
    {
      name: "Clients",
      path: "/clients",
      icon: Users,
    },
    {
      name: "Sales",
      path: "/sales",
      icon: Package,
    },
    {
      name: "Payments",
      path: "/payments",
      icon: Receipt,
    },
    {
      name: "Settings",
      path: "/settings",
      icon: Settings,
    },
  ]

  return (
    <>
      {/* Phones: app bar on top */}
      <header className="md:hidden fixed inset-x-0 top-0 z-40 flex h-[calc(3.5rem+env(safe-area-inset-top))] items-center justify-between border-b border-ink/10 bg-background px-4 pt-[env(safe-area-inset-top)]">
        <span className="font-bold text-lg text-green-700 dark:text-green-400">Camp's Inputs</span>
        <LogoutButton className="w-auto" />
      </header>

      {/* Phones: tab bar along the bottom */}
      <nav
        aria-label="Main"
        className="md:hidden fixed inset-x-0 bottom-0 z-40 grid grid-cols-5 border-t border-ink/10 bg-background pb-[env(safe-area-inset-bottom)]"
      >
        {routes.map((route) => {
          const active = pathname === route.path || pathname.startsWith(`${route.path}/`)
          return (
            <Link
              key={route.path}
              href={route.path}
              aria-current={active ? "page" : undefined}
              className={cn(
                "flex h-16 flex-col items-center justify-center gap-1 text-[11px] leading-none",
                active ? "font-semibold text-green-700 dark:text-green-400" : "text-ink/60",
              )}
            >
              <route.icon className="h-6 w-6" aria-hidden="true" />
              {route.name}
            </Link>
          )
        })}
      </nav>

      {/* Desktop sidebar */}
      <div className="hidden md:flex w-64 bg-paper/40 backdrop-blur-xl border-r border-ink/10 h-full flex-col relative">
        <div className="p-6 border-b border-ink/10 flex-shrink-0">
          <div className="flex items-center gap-3 font-bold text-xl">
            <div className="h-10 w-10 rounded-xl flex items-center justify-center shadow-lg shadow-green-500/20 bg-green-600">
              <Building2 className="h-5 w-5 text-white" />
            </div>
            <span className="text-green-700 dark:text-green-400">
              Camp's Inputs
            </span>
          </div>
        </div>
        <div className="flex-1 py-6 px-3 space-y-1 overflow-auto min-h-0">
          {routes.map((route) => (
            <Link key={route.path} href={route.path}>
              <Button
                variant="ghost"
                className={cn(
                  "w-full justify-start gap-3 font-normal text-ink/70 hover:text-ink hover:bg-ink/10 rounded-xl h-11",
                  pathname === route.path &&
                    "bg-green-500/15 text-ink font-medium",
                )}
              >
                <route.icon className="h-5 w-5" />
                {route.name}
              </Button>
            </Link>
          ))}
        </div>
        <div className="p-3 border-t border-ink/10 flex-shrink-0">
          <LogoutButton />
        </div>
      </div>
    </>
  )
}
