"use client"

import type React from "react"
import { useCallback, useEffect, useState } from "react"
import { createClient } from "@supabase/supabase-js"
import { Shield } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { useToast } from "@/components/ui/use-toast"
import { supabaseClient } from "@/lib/supabase"
import { verifyCode } from "@/lib/mfa"

// Signs in on a separate, unsaved client, so the current session is left as it is
async function passwordIsRight(email: string, password: string) {
  const checker = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!, {
    auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false, storageKey: "password-check" },
  })
  const { error } = await checker.auth.signInWithPassword({ email, password })
  if (error) return { error }
  await checker.auth.signOut({ scope: "local" })
  return { error: null }
}

function PasswordForm() {
  const { toast } = useToast()
  const [current, setCurrent] = useState("")
  const [next, setNext] = useState("")
  const [confirm, setConfirm] = useState("")
  const [saving, setSaving] = useState(false)

  const fail = (description: string) => {
    toast({ title: "Password not changed", description, variant: "destructive" })
    setSaving(false)
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (next.length < 8) return fail("Use at least 8 characters.")
    if (next !== confirm) return fail("The new passwords don't match.")

    setSaving(true)
    const { data } = await supabaseClient.auth.getUser()
    const email = data.user?.email
    if (!email) return fail("Sign in again, then retry.")

    const check = await passwordIsRight(email, current)
    if (check.error) {
      return fail(
        check.error.message === "Invalid login credentials" ? "The current password is wrong." : check.error.message,
      )
    }

    const { error } = await supabaseClient.auth.updateUser({ password: next })
    if (error) return fail(error.message)

    setCurrent("")
    setNext("")
    setConfirm("")
    setSaving(false)
    toast({ title: "Password changed" })
  }

  const fields = [
    { id: "current-password", label: "Current password", value: current, set: setCurrent, auto: "current-password" },
    { id: "new-password", label: "New password", value: next, set: setNext, auto: "new-password" },
    { id: "confirm-password", label: "Confirm new password", value: confirm, set: setConfirm, auto: "new-password" },
  ]

  return (
    <form onSubmit={handleSubmit} className="space-y-5">
      {fields.map((field) => (
        <div key={field.id} className="space-y-2">
          <Label htmlFor={field.id}>{field.label}</Label>
          <Input
            id={field.id}
            type="password"
            autoComplete={field.auto}
            value={field.value}
            onChange={(e) => field.set(e.target.value)}
            required
            disabled={saving}
          />
        </div>
      ))}
      <Button type="submit" className="w-full sm:w-auto" disabled={saving}>
        {saving ? "Saving..." : "Change password"}
      </Button>
    </form>
  )
}

type Step = "loading" | "unavailable" | "off" | "setup" | "on" | "removing"

function TwoFactor() {
  const { toast } = useToast()
  const [step, setStep] = useState<Step>("loading")
  const [setup, setSetup] = useState<{ id: string; qr: string; secret: string } | null>(null)
  const [code, setCode] = useState("")
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState("")

  const load = useCallback(async () => {
    const { data, error } = await supabaseClient.auth.mfa.listFactors()
    if (error) return setStep("unavailable")
    setStep(data.totp.length > 0 ? "on" : "off")
  }, [])

  useEffect(() => {
    load()
  }, [load])

  const reset = () => {
    setSetup(null)
    setCode("")
    setError("")
    setBusy(false)
  }

  // Nothing is switched on until a code from the app is accepted, so a failed setup can't lock anyone out
  const startSetup = async () => {
    setBusy(true)
    setError("")
    const { data: factors, error: listError } = await supabaseClient.auth.mfa.listFactors()
    if (listError) {
      setError(listError.message)
      return setBusy(false)
    }
    // Clear any setup that was started and never finished
    for (const factor of factors.all.filter((f) => f.status !== "verified")) {
      await supabaseClient.auth.mfa.unenroll({ factorId: factor.id })
    }

    const { data, error } = await supabaseClient.auth.mfa.enroll({ factorType: "totp", friendlyName: "Authenticator" })
    if (error) {
      setError(error.message)
      return setBusy(false)
    }
    setSetup({ id: data.id, qr: data.totp.qr_code, secret: data.totp.secret })
    setStep("setup")
    setBusy(false)
  }

  const cancelSetup = async () => {
    if (setup) await supabaseClient.auth.mfa.unenroll({ factorId: setup.id })
    reset()
    setStep("off")
  }

  const turnOn = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!setup) return
    setBusy(true)
    setError("")
    const { error } = await supabaseClient.auth.mfa.challengeAndVerify({ factorId: setup.id, code })
    if (error) {
      setError(error.message)
      return setBusy(false)
    }
    reset()
    setStep("on")
    toast({ title: "Two-factor sign-in is on" })
  }

  const turnOff = async (e: React.FormEvent) => {
    e.preventDefault()
    setBusy(true)
    setError("")
    const checked = await verifyCode(code)
    if (checked.error) {
      setError(checked.error.message)
      return setBusy(false)
    }
    const { data, error } = await supabaseClient.auth.mfa.listFactors()
    if (error) {
      setError(error.message)
      return setBusy(false)
    }
    for (const factor of data.totp) {
      const removed = await supabaseClient.auth.mfa.unenroll({ factorId: factor.id })
      if (removed.error) {
        setError(removed.error.message)
        return setBusy(false)
      }
    }
    await supabaseClient.auth.refreshSession()
    reset()
    setStep("off")
    toast({ title: "Two-factor sign-in is off" })
  }

  const codeField = (
    <div className="space-y-2">
      <Label htmlFor="mfa-code">Code from your authenticator app</Label>
      <Input
        id="mfa-code"
        inputMode="numeric"
        autoComplete="one-time-code"
        pattern="[0-9]{6}"
        maxLength={6}
        value={code}
        onChange={(e) => setCode(e.target.value.replace(/\D/g, ""))}
        required
        disabled={busy}
      />
    </div>
  )

  return (
    <div className="space-y-4 rounded-2xl border border-border p-4">
      <div className="flex items-center justify-between gap-3">
        <div>
          <h4 className="font-medium">Two-factor sign-in</h4>
          <p className="text-sm text-muted-foreground" role="status">
            {step === "loading" ? "Checking" : step === "on" || step === "removing" ? "On" : step === "unavailable" ? "Couldn't check" : "Off"}
          </p>
        </div>
        {step === "off" && (
          <Button type="button" variant="outline" onClick={startSetup} disabled={busy}>
            Set up
          </Button>
        )}
        {step === "on" && (
          <Button type="button" variant="outline" onClick={() => setStep("removing")}>
            Turn off
          </Button>
        )}
        {step === "unavailable" && (
          <Button type="button" variant="outline" onClick={load}>
            Retry
          </Button>
        )}
      </div>

      {step === "setup" && setup && (
        <form onSubmit={turnOn} className="space-y-4">
          <p className="text-sm">Scan with an authenticator app, then enter its code.</p>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={setup.qr} alt="QR code for your authenticator app" className="h-44 w-44 rounded-xl bg-white p-2" />
          <div className="space-y-1 text-sm">
            <p className="text-muted-foreground">Or type this key into the app</p>
            <code className="block select-all break-all">{setup.secret}</code>
          </div>
          {codeField}
          <div className="flex gap-3">
            <Button type="submit" disabled={busy}>
              Turn on
            </Button>
            <Button type="button" variant="ghost" onClick={cancelSetup} disabled={busy}>
              Cancel
            </Button>
          </div>
        </form>
      )}

      {step === "removing" && (
        <form onSubmit={turnOff} className="space-y-4">
          {codeField}
          <div className="flex gap-3">
            <Button type="submit" variant="destructive" disabled={busy}>
              Turn off
            </Button>
            <Button
              type="button"
              variant="ghost"
              onClick={() => {
                reset()
                setStep("on")
              }}
              disabled={busy}
            >
              Cancel
            </Button>
          </div>
        </form>
      )}

      {error && (
        <p role="alert" className="text-sm text-red-700 dark:text-red-400">
          {error}
        </p>
      )}
    </div>
  )
}

export function SecuritySettings() {
  return (
    <Card className="bg-card border-border rounded-xl">
      <CardHeader>
        <div className="flex items-center gap-3">
          <div className="h-10 w-10 rounded-xl flex items-center justify-center bg-red-500/15">
            <Shield className="h-5 w-5 text-red-700 dark:text-red-400" />
          </div>
          <div>
            <CardTitle className="text-lg font-semibold">Security Settings</CardTitle>
          </div>
        </div>
      </CardHeader>
      <CardContent className="space-y-5">
        <PasswordForm />
        <TwoFactor />
      </CardContent>
    </Card>
  )
}
