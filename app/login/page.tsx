"use client"

import type React from "react"
import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Eye, EyeOff, ChevronLeft, Loader2 } from "lucide-react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { signIn, getSession } from "@/lib/supabase"
import { useToast } from "@/components/ui/use-toast"

export default function LoginPage() {
  const [showPassword, setShowPassword] = useState(false)
  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [isLoading, setIsLoading] = useState(false)
  const router = useRouter()
  const { toast } = useToast()

  // Check if user is already logged in
  useEffect(() => {
    const checkSession = async () => {
      const { data } = await getSession()
      if (data?.session) {
        console.log("User already logged in, redirecting to dashboard")
        router.replace("/dashboard")
      }
    }
    checkSession()
  }, [router])

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsLoading(true)

    if (!email || !password) {
      toast({
        title: "Missing fields",
        description: "Please fill in all fields",
        variant: "destructive",
      })
      setIsLoading(false)
      return
    }

    try {
      console.log("Attempting login...")
      const { data, error } = await signIn(email, password)
      console.log("Login response:", { data, error })

      if (error) {
        console.error("Login error:", error)
        toast({
          title: "Login failed",
          description: error.message || "Invalid email or password",
          variant: "destructive",
        })
        setIsLoading(false)
        return
      }

      if (!data?.session) {
        console.error("No session in response")
        toast({
          title: "Login failed",
          description: "Invalid credentials",
          variant: "destructive",
        })
        setIsLoading(false)
        return
      }

      // Success case - only redirect on successful login
      console.log("Login successful")
      toast({
        title: "Login successful",
        description: "Welcome back!",
      })
      
      // Wait a moment for the session to be properly set
      setTimeout(() => {
        router.replace("/dashboard")
      }, 100)
      
    } catch (error) {
      console.error("Login error:", error)
      toast({
        title: "Login failed",
        description: "An unexpected error occurred. Please try again.",
        variant: "destructive",
      })
      setIsLoading(false)
    }
  }

  return (
    <div className="min-h-dvh flex flex-col bg-background px-5 pt-[env(safe-area-inset-top)] pb-[env(safe-area-inset-bottom)]">
      <header className="py-3">
        <Link
          href="/"
          className="inline-flex min-h-11 items-center gap-1 rounded-md text-[17px] text-tint"
        >
          <ChevronLeft className="h-5 w-5" aria-hidden="true" />
          Home
        </Link>
      </header>

      <main className="flex flex-1 items-center justify-center pb-16">
        <div className="w-full max-w-sm">
          <h1 className="text-center text-[34px] font-bold leading-[41px] tracking-tight text-foreground">Sign in</h1>
          <p className="mt-2 text-center text-[17px] text-muted-foreground">Camp&apos;s Inputs</p>

          <form onSubmit={handleLogin} className="mt-8">
            {/* One grouped list of fields, as on iPhone */}
            <div className="card-surface divide-y divide-border rounded-2xl bg-card px-4">
              <div className="flex items-center gap-3 focus-within:shadow-[inset_0_-2px_0_hsl(var(--ring))]">
                <Label htmlFor="email" className="w-20 shrink-0 text-[17px] font-normal">
                  Email
                </Label>
                <Input
                  id="email"
                  type="email"
                  autoComplete="email"
                  placeholder="you@example.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="border-0 bg-transparent h-12 min-w-0 flex-1 rounded-none px-0 text-[17px] md:text-[17px] focus-visible:ring-0 focus-visible:ring-offset-0"
                  required
                  disabled={isLoading}
                />
              </div>
              <div className="flex items-center gap-3 focus-within:shadow-[inset_0_-2px_0_hsl(var(--ring))]">
                <Label htmlFor="password" className="w-20 shrink-0 text-[17px] font-normal">
                  Password
                </Label>
                <Input
                  id="password"
                  type={showPassword ? "text" : "password"}
                  autoComplete="current-password"
                  placeholder="Required"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="border-0 bg-transparent h-12 min-w-0 flex-1 rounded-none px-0 text-[17px] md:text-[17px] focus-visible:ring-0 focus-visible:ring-offset-0"
                  required
                  disabled={isLoading}
                />
                <Button
                  type="button"
                  variant="ghost"
                  size="icon"
                  aria-label={showPassword ? "Hide password" : "Show password"}
                  className="-mr-2 shrink-0 text-muted-foreground"
                  onClick={() => setShowPassword(!showPassword)}
                  disabled={isLoading}
                >
                  {showPassword ? <EyeOff aria-hidden="true" /> : <Eye aria-hidden="true" />}
                </Button>
              </div>
            </div>

            <Button type="submit" size="lg" className="mt-6 w-full" disabled={isLoading}>
              {isLoading ? (
                <>
                  <Loader2 className="animate-spin" aria-hidden="true" />
                  Signing in...
                </>
              ) : (
                "Sign in"
              )}
            </Button>
          </form>

          <div className="mt-4 flex flex-col items-center">
            <Link href="/reset-password" className="inline-flex min-h-11 items-center text-[17px] text-tint">
              Forgot password?
            </Link>
            <Link href="/signup" className="inline-flex min-h-11 items-center text-[17px] text-tint">
              Create account
            </Link>
          </div>
        </div>
      </main>
    </div>
  )
}
