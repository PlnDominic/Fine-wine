"use client"

import type React from "react"
import { useEffect, useState } from "react"
import { Loader2 } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { needsCode, verifyCode } from "@/lib/mfa"
import { getSession, signOut } from "@/lib/supabase"

// Second step of signing in, for accounts with two-factor on
export default function VerifyCodePage() {
  const [code, setCode] = useState("")
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState("")

  useEffect(() => {
    const check = async () => {
      const { data } = await getSession()
      if (!data.session) return window.location.replace("/login")
      try {
        if (!(await needsCode())) window.location.replace("/dashboard")
      } catch {
        setError("Couldn't check your account. Reload to try again.")
      }
    }
    check()
  }, [])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setBusy(true)
    setError("")
    const { error } = await verifyCode(code)
    if (error) {
      setError(error.message)
      setBusy(false)
      return
    }
    // A full load, so no page cached from before the code is shown
    window.location.replace("/dashboard")
  }

  const leave = async () => {
    await signOut()
    window.location.replace("/login")
  }

  return (
    <div className="min-h-dvh flex items-center justify-center bg-background px-5 pb-16">
      <div className="w-full max-w-sm">
        <h1 className="text-center text-[28px] font-bold leading-[34px] tracking-tight text-foreground">Enter code</h1>
        <p className="mt-2 text-center text-[15px] text-muted-foreground">From your authenticator app</p>

        <form onSubmit={handleSubmit} className="mt-8">
          <Label htmlFor="code" className="sr-only">
            Six-digit code
          </Label>
          <Input
            id="code"
            inputMode="numeric"
            autoComplete="one-time-code"
            pattern="[0-9]{6}"
            maxLength={6}
            value={code}
            onChange={(e) => setCode(e.target.value.replace(/\D/g, ""))}
            className="h-12 text-center text-2xl tracking-[0.3em]"
            required
            disabled={busy}
          />
          {error && (
            <p role="alert" className="mt-3 text-center text-sm text-red-700 dark:text-red-400">
              {error}
            </p>
          )}
          <Button type="submit" size="lg" className="mt-6 w-full" disabled={busy}>
            {busy ? (
              <>
                <Loader2 className="animate-spin" aria-hidden="true" />
                Checking...
              </>
            ) : (
              "Continue"
            )}
          </Button>
        </form>

        <div className="mt-4 flex justify-center">
          <Button type="button" variant="link" onClick={leave}>
            Sign out
          </Button>
        </div>
      </div>
    </div>
  )
}
