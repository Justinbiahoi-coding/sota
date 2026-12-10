import { createServerClient } from "@supabase/ssr"
import { NextResponse, type NextRequest } from "next/server"
import { isProtectedRoute, shouldCheckSupabaseSession } from "@/lib/middleware-utils"

export async function middleware(request: NextRequest) {
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL
  const supabaseKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY

  if (!supabaseUrl || !supabaseKey) {
    return NextResponse.next({ request })
  }

  const path = request.nextUrl.pathname
  if (!shouldCheckSupabaseSession(path, request.cookies.getAll())) {
    return NextResponse.next({ request })
  }

  let supabaseResponse = NextResponse.next({ request })

  try {
    const supabase = createServerClient(supabaseUrl, supabaseKey, {
      cookies: {
        getAll() {
          return request.cookies.getAll()
        },
        setAll(cookiesToSet) {
          cookiesToSet.forEach(({ name, value }) => {
            request.cookies.set(name, value)
          })
          supabaseResponse = NextResponse.next({ request })
          cookiesToSet.forEach(({ name, value, options }) => {
            supabaseResponse.cookies.set(name, value, options)
          })
        },
      },
    })

    // Refresh session — only executed when protected route or active auth cookie exists
    const {
      data: { user },
    } = await supabase.auth.getUser()

    if (isProtectedRoute(path) && !user) {
      const url = request.nextUrl.clone()
      url.pathname = "/dang-nhap"
      url.searchParams.set("redirect", path)
      return NextResponse.redirect(url)
    }
  } catch {
    // Phòng hộ SSR: không bao giờ để lỗi cấu hình Supabase làm sập trang 500
    return NextResponse.next({ request })
  }

  return supabaseResponse
}

export const config = {
  matcher: [
    "/((?!_next/static|_next/image|favicon.ico|auth/|.*\\.(?:svg|png|jpg|jpeg|gif|webp|mp4|webm|glb|gltf|wasm|ico|woff|woff2|ttf)$).*)",
  ],
}
