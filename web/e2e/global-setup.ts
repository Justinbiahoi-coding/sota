import { request } from "@playwright/test"
import path from "path"
import fs from "fs"

export const AUTH_STATE_PATH = path.join(__dirname, ".auth-state.json")

// Authenticate trực tiếp qua Supabase REST API — không qua browser UI
// Credentials không xuất hiện trong bất kỳ step title hay HTML report nào
export default async function globalSetup() {
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL
  const supabaseKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
  const email = process.env.E2E_USER_EMAIL
  const password = process.env.E2E_USER_PASSWORD

  // Nếu thiếu credentials thì bỏ qua — smoke tests vẫn chạy được
  if (!supabaseUrl || !supabaseKey || !email || !password) {
    fs.writeFileSync(AUTH_STATE_PATH, JSON.stringify({ cookies: [], origins: [] }))
    return
  }

  const ctx = await request.newContext()
  const res = await ctx.post(
    `${supabaseUrl}/auth/v1/token?grant_type=password`,
    {
      headers: {
        apikey: supabaseKey,
        "Content-Type": "application/json",
      },
      data: { email, password },
    },
  )

  if (!res.ok()) {
    console.warn("E2E global setup: auth failed, auth tests will be skipped")
    fs.writeFileSync(AUTH_STATE_PATH, JSON.stringify({ cookies: [], origins: [] }))
    await ctx.dispose()
    return
  }

  const { access_token, refresh_token } = await res.json()
  await ctx.dispose()

  // Lưu token vào storageState dưới dạng localStorage entry mà Supabase SSR đọc
  const projectRef = new URL(supabaseUrl).hostname.split(".")[0]
  fs.writeFileSync(
    AUTH_STATE_PATH,
    JSON.stringify({
      cookies: [],
      origins: [
        {
          origin: process.env.PLAYWRIGHT_BASE_URL ?? "http://localhost:3000",
          localStorage: [
            {
              name: `sb-${projectRef}-auth-token`,
              value: JSON.stringify({ access_token, refresh_token }),
            },
          ],
        },
      ],
    }),
  )
}
