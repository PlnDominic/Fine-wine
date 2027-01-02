import { createServerClient } from "@supabase/ssr"
import { NextResponse } from "next/server"
import type { NextRequest } from "next/server"

export async function middleware(req: NextRequest) {
  let res = NextResponse.next({ request: req })

  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        getAll: () => req.cookies.getAll(),
        setAll: (cookiesToSet) => {
          // Pass refreshed tokens on to both this request and the browser
          cookiesToSet.forEach(({ name, value }) => req.cookies.set(name, value))
          res = NextResponse.next({ request: req })
          cookiesToSet.forEach(({ name, value, options }) => res.cookies.set(name, value, options))
        },
      },
    },
  )

  // getUser() checks the token with Supabase; getSession() only reads the cookie
  const {
    data: { user },
  } = await supabase.auth.getUser()

  const redirectTo = (path: string) => {
    const redirect = NextResponse.redirect(new URL(path, req.url))
    res.cookies.getAll().forEach((cookie) => redirect.cookies.set(cookie))
    return redirect
  }

  // Check auth condition
  const isAuthRoute = req.nextUrl.pathname === "/login" || req.nextUrl.pathname === "/signup"
  const isProtectedRoute =
    req.nextUrl.pathname.startsWith("/dashboard") ||
    req.nextUrl.pathname.startsWith("/clients") ||
    req.nextUrl.pathname.startsWith("/sales") ||
    req.nextUrl.pathname.startsWith("/payments") ||
    req.nextUrl.pathname.startsWith("/settings")

  // With two-factor on, a password alone isn't enough: the code must have been entered too
  let needsCode = false
  if (user?.factors?.some((factor) => factor.status === "verified")) {
    const { data } = await supabase.auth.mfa.getAuthenticatorAssuranceLevel()
    needsCode = data?.currentLevel !== "aal2"
  }

  if (needsCode && (isAuthRoute || isProtectedRoute)) {
    return redirectTo("/login/verify")
  }

  // Redirect logic
  if (user && isAuthRoute) {
    // User is logged in but trying to access login/signup, redirect to dashboard
    return redirectTo('/dashboard')
  } 
  
  if (!user && isProtectedRoute) {
    // User is not logged in but trying to access protected route, redirect to login
    return redirectTo('/login')
  }

  return res
}

export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon.ico|images|api/auth).*)"],
}
