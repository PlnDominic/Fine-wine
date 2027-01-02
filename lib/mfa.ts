import { supabaseClient } from "@/lib/supabase"

// True when the account has two-factor sign-in on and this session hasn't entered a code yet
export async function needsCode() {
  // listFactors asks the server, so it agrees with middleware.ts even if the saved session is old
  const factors = await supabaseClient.auth.mfa.listFactors()
  if (factors.error) throw factors.error
  if (factors.data.totp.length === 0) return false

  const { data, error } = await supabaseClient.auth.mfa.getAuthenticatorAssuranceLevel()
  if (error) throw error
  return data.currentLevel !== "aal2"
}

// Checks an authenticator code against the account's verified factors
export async function verifyCode(code: string) {
  const { data, error } = await supabaseClient.auth.mfa.listFactors()
  if (error) return { error }

  let lastError: Error = new Error("Two-factor sign-in is not set up on this account.")
  for (const factor of data.totp) {
    const result = await supabaseClient.auth.mfa.challengeAndVerify({ factorId: factor.id, code })
    if (!result.error) return { error: null }
    lastError = result.error
  }
  return { error: lastError }
}
