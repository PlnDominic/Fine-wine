"use client"

import type React from "react"
import { useEffect, useState } from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { Loader2 } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { supabaseClient } from "@/lib/supabase"
import { needsCode, verifyCode } from "@/lib/mfa"

export default function ConfirmResetPage() {
  const router = useRouter()
  const [status, setStatus] = useState<"checking" | "ready" | "invalid">("checking")
  const [password, setPassword] = useState("")
  const [confirmPassword, setConfirmPassword] = useState("")
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState("")
  const [askCode, setAskCode] = useState(false)
  const [code, setCode] = useState("")

  useEffect(() => {
    // Supabase puts error details in the address when a link has expired or was already used
    const address = window.location.search + window.location.hash
    const linkFailed = address.includes("error_description=")

    // getSession() waits until the code in the link has been exchanged for a session
    supabaseClient.auth.getSession().then(async ({ data }) => {
      const valid = !linkFailed && !!data.session
      // With two-factor on, a new password also needs an authenticator code
      if (valid) setAskCode(await needsCode().catch(() => false))
      setStatus(valid ? "ready" : "invalid")
    })
  }, [])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (password.length < 8) {
      setError("Use at least 8 characters.")
      return
    }
    if (password !== confirmPassword) {
      setError("The passwords don't match.")
      return
    }

    setSaving(true)
    setError("")
    if (askCode) {
      const checked = await verifyCode(code)
      if (checked.error) {
        setError(checked.error.message)
        setSaving(false)
        return
      }
      setAskCode(false)
    }
    const { error } = await supabaseClient.auth.updateUser({ password })
    if (error) {
      setError(error.message)
      setSaving(false)
      return
    }
    router.replace("/dashboard")
  }

  return (
    <div className="min-h-screen flex items-center justify-center p-4 bg-background">
      <Card className="w-full max-w-md bg-card border-border rounded-xl">
        <CardHeader className="text-center">
          <CardTitle className="text-2xl font-bold tracking-tight text-foreground">Choose a new password</CardTitle>
          {status === "invalid" && (
            <CardDescription className="text-ink/60">
              This reset link has expired or has already been used. Open a new link in the same browser you request it
              from.
            </CardDescription>
          )}
        </CardHeader>
        <CardContent>
          {status === "checking" && (
            <Loader2 className="mx-auto h-6 w-6 animate-spin text-tint" aria-label="Checking your link" />
          )}

          {status === "invalid" && (
            <Button asChild className="w-full rounded-xl bg-primary">
              <Link href="/reset-password">Send a new link</Link>
            </Button>
          )}

          {status === "ready" && (
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="password">New password</Label>
                <Input
                  id="password"
                  type="password"
                  autoComplete="new-password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                  disabled={saving}
                  className="border-ink/10 rounded-lg"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="confirm-password">Confirm new password</Label>
                <Input
                  id="confirm-password"
                  type="password"
                  autoComplete="new-password"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  required
                  disabled={saving}
                  className="border-ink/10 rounded-lg"
                />
              </div>
              {askCode && (
                <div className="space-y-2">
                  <Label htmlFor="code">Code from your authenticator app</Label>
                  <Input
                    id="code"
                    inputMode="numeric"
                    autoComplete="one-time-code"
                    pattern="[0-9]{6}"
                    maxLength={6}
                    value={code}
                    onChange={(e) => setCode(e.target.value.replace(/\D/g, ""))}
                    required
                    disabled={saving}
                  />
                </div>
              )}
              {error && (
                <p role="alert" className="text-sm text-red-700 dark:text-red-400">
                  {error}
                </p>
              )}
              <Button
                type="submit"
                disabled={saving}
                className="w-full rounded-xl bg-primary"
              >
                {saving ? "Saving..." : "Save new password"}
              </Button>
            </form>
          )}
        </CardContent>
      </Card>
    </div>
  )
}
