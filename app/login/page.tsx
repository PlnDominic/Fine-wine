"use client"

import type React from "react"
import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Building2, Eye, EyeOff, ArrowLeft, Loader2 } from "lucide-react"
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
    <div className="min-h-screen bg-gradient-to-br from-paper via-green-600/10 dark:via-green-900/20 to-paper dark:to-paper flex items-center justify-center p-4 relative overflow-hidden">
      {/* Background Effects */}
      <div className="absolute inset-0">
        <div className="absolute top-20 left-20 w-72 h-72 bg-green-500/10 rounded-full blur-3xl"></div>
        <div className="absolute bottom-20 right-20 w-96 h-96 bg-emerald-500/10 rounded-full blur-3xl"></div>
      </div>

      {/* Back Button */}
      <Link href="/" className="absolute top-6 left-6 z-20">
        <Button variant="outline" size="icon" className="rounded-xl bg-ink/5 border-ink/10 hover:bg-ink/10">
          <ArrowLeft className="h-4 w-4" />
        </Button>
      </Link>

      <div className="relative z-10 w-full max-w-md">
        <Card className="bg-paper/40 backdrop-blur-md border-ink/10 rounded-xl">
          <CardHeader className="text-center pb-6">
            <div className="flex justify-center mb-4">
              <div className="h-16 w-16 rounded-xl bg-gradient-to-br from-green-500 to-emerald-600 flex items-center justify-center shadow-lg shadow-green-500/20">
                <Building2 className="h-8 w-8 text-white" />
              </div>
            </div>
            <CardTitle className="text-2xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-green-600 to-emerald-800 dark:from-green-400 dark:to-emerald-600">
              Welcome Back
            </CardTitle>
            <CardDescription className="text-ink/60">Sign in to your Camp's Inputs account</CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleLogin} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="email">Email</Label>
                <Input
                  id="email"
                  type="email"
                  placeholder="Enter your email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="bg-ink/5 border-ink/10 rounded-lg focus-visible:ring-green-500"
                  required
                  disabled={isLoading}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="password">Password</Label>
                <div className="relative">
                  <Input
                    id="password"
                    type={showPassword ? "text" : "password"}
                    placeholder="Enter your password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="bg-ink/5 border-ink/10 rounded-lg focus-visible:ring-green-500 pr-10"
                    required
                    disabled={isLoading}
                  />
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon"
                    className="absolute right-0 top-0 h-full px-3 hover:bg-transparent"
                    onClick={() => setShowPassword(!showPassword)}
                    disabled={isLoading}
                  >
                    {showPassword ? (
                      <EyeOff className="h-4 w-4 text-ink/60" />
                    ) : (
                      <Eye className="h-4 w-4 text-ink/60" />
                    )}
                  </Button>
                </div>
              </div>
              <Button
                type="submit"
                className="w-full rounded-xl bg-gradient-to-r from-green-600 to-emerald-600 hover:from-green-700 hover:to-emerald-700 mt-6"
                disabled={isLoading}
              >
                {isLoading ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    Signing in...
                  </>
                ) : (
                  "Sign In"
                )}
              </Button>
            </form>
            <div className="mt-6 text-center">
              <Link href="/reset-password" className="text-sm text-green-700 dark:text-green-400 hover:text-green-700 dark:hover:text-green-300">
                Forgot your password?
              </Link>
            </div>
            <div className="mt-4 text-center">
              <p className="text-sm text-ink/60">
                Don&apos;t have an account?{" "}
                <Link href="/signup" className="text-green-700 dark:text-green-400 hover:text-green-700 dark:hover:text-green-300">
                  Sign up
                </Link>
              </p>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
