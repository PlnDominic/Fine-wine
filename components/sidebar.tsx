"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import { BarChart3, FileText, Home, Package, Receipt, Settings, Upload, Users, Building2, Menu, X } from "lucide-react"
import { useState } from "react"

import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import { LogoutButton } from "@/components/logout-button"

export function Sidebar() {
  const pathname = usePathname()
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false)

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
      name: "Documents",
      path: "/documents",
      icon: FileText,
    },
    {
      name: "Reports",
      path: "/reports",
      icon: BarChart3,
    },
    {
      name: "Settings",
      path: "/settings",
      icon: Settings,
    },
  ]

  return (
    <>
      {/* Mobile Menu Button */}
      <Button
        variant="ghost"
        size="icon"
        className="md:hidden fixed top-4 left-4 z-50 bg-paper/40 backdrop-blur-md border border-ink/10 rounded-xl"
        onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
      >
        {isMobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
      </Button>

      {/* Mobile Overlay */}
      {isMobileMenuOpen && (
        <div
          className="md:hidden fixed inset-0 bg-black/50 backdrop-blur-sm z-40"
          onClick={() => setIsMobileMenuOpen(false)}
        />
      )}

      {/* Sidebar */}
      <div
        className={cn(
          "w-64 bg-paper/40 backdrop-blur-xl border-r border-ink/10 h-full flex flex-col fixed md:relative z-40 transition-transform duration-300",
          isMobileMenuOpen ? "translate-x-0" : "-translate-x-full md:translate-x-0",
        )}
      >
        <div className="p-6 border-b border-ink/10 flex-shrink-0">
          <div className="flex items-center gap-3 font-bold text-xl">
            <div className="h-10 w-10 rounded-xl bg-gradient-to-br from-green-500 to-emerald-600 flex items-center justify-center shadow-lg shadow-green-500/20">
              <Building2 className="h-5 w-5 text-white" />
            </div>
            <span className="bg-clip-text text-transparent bg-gradient-to-r from-green-600 to-emerald-800 dark:from-green-400 dark:to-emerald-600">
              Camp's Inputs
            </span>
          </div>
        </div>
        <div className="flex-1 py-6 px-3 space-y-1 overflow-auto min-h-0">
          {routes.map((route) => (
            <Link key={route.path} href={route.path} onClick={() => setIsMobileMenuOpen(false)}>
              <Button
                variant="ghost"
                className={cn(
                  "w-full justify-start gap-3 font-normal text-ink/70 hover:text-ink hover:bg-ink/10 rounded-xl h-11",
                  pathname === route.path &&
                    "bg-gradient-to-r from-green-500/20 to-emerald-600/20 text-ink font-medium border-l-4 border-green-500",
                )}
              >
                <route.icon className="h-5 w-5" />
                {route.name}
              </Button>
            </Link>
          ))}
        </div>
        <div className="p-3 border-t border-ink/10 flex-shrink-0">
          <LogoutButton onClick={() => setIsMobileMenuOpen(false)} />
        </div>
      </div>
    </>
  )
}
