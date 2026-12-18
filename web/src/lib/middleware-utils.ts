/**
 * The proxy only keeps an existing Supabase session fresh. It never turns visitors away:
 * pages that need an account (orders, VNPay results, admin) check the session themselves,
 * and `/tai-khoan` still shows device-only demo tickets to guests.
 */
export function hasSupabaseAuthCookie(
  cookies: ReadonlyArray<{ name: string; value?: string }>
): boolean {
  return cookies.some((cookie) => /^sb-.*-auth-token/i.test(cookie.name) && Boolean(cookie.value))
}

export function shouldCheckSupabaseSession(
  cookies: ReadonlyArray<{ name: string; value?: string }>
): boolean {
  return hasSupabaseAuthCookie(cookies)
}
