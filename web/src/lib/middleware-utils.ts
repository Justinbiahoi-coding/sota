export const PROTECTED_ROUTES = ["/don-hang", "/ve-cua-toi"] as const

export function isProtectedRoute(pathname: string): boolean {
  return PROTECTED_ROUTES.some((route) => pathname === route || pathname.startsWith(`${route}/`))
}

export function hasSupabaseAuthCookie(
  cookies: ReadonlyArray<{ name: string; value?: string }>
): boolean {
  return cookies.some(
    (cookie) => /^sb-.*-auth-token/i.test(cookie.name) && Boolean(cookie.value)
  )
}

export function shouldCheckSupabaseSession(
  pathname: string,
  cookies: ReadonlyArray<{ name: string; value?: string }>
): boolean {
  return isProtectedRoute(pathname) || hasSupabaseAuthCookie(cookies)
}

