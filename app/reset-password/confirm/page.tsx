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

export default function ConfirmResetPage() {
  const router = useRouter()
  const [status, setStatus] = useState<"checking" | "ready" | "invalid">("checking")
  const [password, setPassword] = useState("")
  const [confirmPassword, setConfirmPassword] = useState("")
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState("")

  useEffect(() => {
    // Supabase puts error details in the address when a link has expired or was already used
    const address = window.location.search + window.location.hash
    const linkFailed = address.includes("error_description=")

    // getSession() waits until the code in the link has been exchanged for a session
    supabaseClient.auth.getSession().then(({ data }) => {
      setStatus(!linkFailed && data.session ? "ready" : "invalid")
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
    const { error } = await supabaseClient.auth.updateUser({ password })
    if (error) {
      setError(error.message)
      setSaving(false)
      return
    }
    router.replace("/dashboard")
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-paper via-green-600/10 dark:via-green-900/20 to-paper dark:to-paper flex items-center justify-center p-4">
      <Card className="w-full max-w-md bg-paper/40 backdrop-blur-md border-ink/10 rounded-xl">
        <CardHeader className="text-center">
          <CardTitle className="text-2xl font-bold text-green-700 dark:text-green-400">Choose a new password</CardTitle>
          {status === "invalid" && (
            <CardDescription className="text-ink/60">
              This reset link has expired or has already been used. Open a new link in the same browser you request it
              from.
            </CardDescription>
          )}
        </CardHeader>
        <CardContent>
          {status === "checking" && (
            <Loader2 className="mx-auto h-6 w-6 animate-spin text-green-700 dark:text-green-400" aria-label="Checking your link" />
          )}

          {status === "invalid" && (
            <Button asChild className="w-full rounded-xl bg-gradient-to-r from-green-600 to-emerald-600">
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
                  className="bg-ink/5 border-ink/10 rounded-lg"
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
                  className="bg-ink/5 border-ink/10 rounded-lg"
                />
              </div>
              {error && (
                <p role="alert" className="text-sm text-red-700 dark:text-red-400">
                  {error}
                </p>
              )}
              <Button
                type="submit"
                disabled={saving}
                className="w-full rounded-xl bg-gradient-to-r from-green-600 to-emerald-600"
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
