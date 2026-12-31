"use client"

import type React from "react"
import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Building2, Eye, EyeOff, ArrowLeft, Loader2 } from "lucide-react"
import Image from "next/image"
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
    <div className="min-h-dvh grid lg:grid-cols-2 bg-background">
      <div className="relative hidden lg:block">
        <Image src="/images/hero-image.jpeg" alt="" fill sizes="50vw" className="object-cover object-top" priority />
        <div className="absolute bottom-8 left-8 right-8 rounded-xl bg-black/70 p-6">
          <p className="text-xl font-semibold text-white">Camp's Inputs</p>
          <p className="mt-1 text-sm text-white/80">Sales, clients, payments and documents in one place.</p>
        </div>
      </div>

      <div className="flex flex-col p-6 sm:p-10">
        <Link
          href="/"
          className="inline-flex w-fit items-center gap-2 rounded-md text-sm text-ink/60 hover:text-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-green-600"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to home
        </Link>

        <div className="flex flex-1 items-center justify-center py-10">
          <div className="w-full max-w-sm">
            <div className="mb-6 flex h-12 w-12 items-center justify-center rounded-xl bg-green-700">
              <Building2 className="h-6 w-6 text-white" />
            </div>
            <h1 className="text-3xl font-bold tracking-tight text-ink">Welcome back</h1>
            <p className="mt-2 text-sm text-ink/60">Sign in to your Camp's Inputs account</p>

            <form onSubmit={handleLogin} className="mt-8 space-y-5">
              <div className="space-y-2">
                <Label htmlFor="email">Email</Label>
                <Input
                  id="email"
                  type="email"
                  autoComplete="email"
                  placeholder="you@example.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="h-12 rounded-lg border-ink/15 bg-ink/5 text-base focus-visible:ring-green-600"
                  required
                  disabled={isLoading}
                />
              </div>
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <Label htmlFor="password">Password</Label>
                  <Link href="/reset-password" className="text-sm text-green-700 hover:underline dark:text-green-400">
                    Forgot password?
                  </Link>
                </div>
                <div className="relative">
                  <Input
                    id="password"
                    type={showPassword ? "text" : "password"}
                    autoComplete="current-password"
                    placeholder="Enter your password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="h-12 rounded-lg border-ink/15 bg-ink/5 pr-12 text-base focus-visible:ring-green-600"
                    required
                    disabled={isLoading}
                  />
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon"
                    aria-label={showPassword ? "Hide password" : "Show password"}
                    className="absolute right-0 top-0 h-full w-12 hover:bg-transparent"
                    onClick={() => setShowPassword(!showPassword)}
                    disabled={isLoading}
                  >
                    {showPassword ? <EyeOff className="h-4 w-4 text-ink/60" /> : <Eye className="h-4 w-4 text-ink/60" />}
                  </Button>
                </div>
              </div>
              <Button
                type="submit"
                className="h-12 w-full rounded-lg bg-green-700 text-base text-white hover:bg-green-800"
                disabled={isLoading}
              >
                {isLoading ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    Signing in...
                  </>
                ) : (
                  "Sign in"
                )}
              </Button>
            </form>

            <p className="mt-6 text-center text-sm text-ink/60">
              Don&apos;t have an account?{" "}
              <Link href="/signup" className="text-green-700 hover:underline dark:text-green-400">
                Sign up
              </Link>
            </p>
          </div>
        </div>
      </div>
    </div>
  )
}
