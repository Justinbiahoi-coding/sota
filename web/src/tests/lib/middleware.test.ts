import { middleware } from "@/middleware"
import { NextRequest } from "next/server"
import { afterEach, describe, expect, it, vi } from "vitest"

const getUserMock = vi.fn()
const createServerClientMock = vi.fn<(...args: unknown[]) => void>()

vi.mock("@supabase/ssr", () => ({
  createServerClient: (
    url: string,
    key: string,
    options: {
      cookies: {
        getAll: () => unknown[]
        setAll: (
          c: Array<{ name: string; value: string; options?: Record<string, unknown> }>
        ) => void
      }
    }
  ) => {
    createServerClientMock(url, key, options)
    return {
      auth: {
        getUser: () => {
          options.cookies.getAll()
          options.cookies.setAll([{ name: "sb-proj-auth-token", value: "refreshed", options: {} }])
          return getUserMock()
        },
      },
    }
  },
}))

afterEach(() => {
  vi.clearAllMocks()
  delete process.env.NEXT_PUBLIC_SUPABASE_URL
  delete process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
})

describe("Next.js auth middleware fast-path", () => {
  it("skips Supabase when env vars are missing", async () => {
    const req = new NextRequest("http://localhost:3001/")
    const res = await middleware(req)
    expect(res.status).toBe(200)
    expect(createServerClientMock).not.toHaveBeenCalled()
  })

  it("bypasses remote Supabase auth.getUser() for guests on public routes", async () => {
    process.env.NEXT_PUBLIC_SUPABASE_URL = "https://demo.supabase.co"
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY = "anon"

    const req = new NextRequest("http://localhost:3001/dat-ve")
    const res = await middleware(req)

    expect(res.status).toBe(200)
    expect(createServerClientMock).not.toHaveBeenCalled()
    expect(getUserMock).not.toHaveBeenCalled()
  })

  it("redirects unauthenticated visitors away from protected routes", async () => {
    process.env.NEXT_PUBLIC_SUPABASE_URL = "https://demo.supabase.co"
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY = "anon"
    getUserMock.mockResolvedValueOnce({ data: { user: null } })

    const req = new NextRequest("http://localhost:3001/don-hang")
    const res = await middleware(req)

    expect(createServerClientMock).toHaveBeenCalledTimes(1)
    expect(res.status).toBe(307)
    expect(res.headers.get("location")).toContain("/dang-nhap?next=%2Fdon-hang")
  })

  it("refreshes session when an active Supabase cookie is present", async () => {
    process.env.NEXT_PUBLIC_SUPABASE_URL = "https://demo.supabase.co"
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY = "anon"
    getUserMock.mockResolvedValueOnce({ data: { user: { id: "u-1" } } })

    const req = new NextRequest("http://localhost:3001/", {
      headers: { cookie: "sb-proj-auth-token=valid-token" },
    })
    const res = await middleware(req)

    expect(createServerClientMock).toHaveBeenCalledTimes(1)
    expect(res.status).toBe(200)
    expect(res.cookies.get("sb-proj-auth-token")?.value).toBe("refreshed")
  })

  it("fails safely without throwing 500 when Supabase client errors", async () => {
    process.env.NEXT_PUBLIC_SUPABASE_URL = "https://demo.supabase.co"
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY = "anon"
    getUserMock.mockRejectedValueOnce(new Error("network timeout"))

    const req = new NextRequest("http://localhost:3001/", {
      headers: { cookie: "sb-proj-auth-token=valid-token" },
    })
    const res = await middleware(req)

    expect(res.status).toBe(200)
  })
})
