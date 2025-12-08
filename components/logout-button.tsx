"use client"

import { LogOut } from "lucide-react"
import { Button } from "@/components/ui/button"
import { useAuth } from "@/components/auth-provider"
import { useRouter } from "next/navigation"
import { signOut } from "@/lib/supabase"
import { cn } from "@/lib/utils"

export function LogoutButton({ className, onClick }: { className?: string; onClick?: () => void }) {
  const { user } = useAuth()
  const router = useRouter()

  const handleLogout = async () => {
    try {
      onClick?.()
      await signOut()
      router.push("/login")
    } catch (error) {
      console.error("Logout error:", error)
    }
  }

  return (
    <Button
      variant="ghost"
      className={cn(
        "w-full justify-start gap-3 font-normal text-white/70 hover:text-white hover:bg-white/10 rounded-xl h-11",
        className
      )}
      onClick={handleLogout}
    >
      <LogOut className="h-5 w-5" />
      <span>Logout</span>
    </Button>
  )
}
