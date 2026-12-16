const AUTH_ERROR_MAP: Array<[RegExp, string]> = [
  [/invalid login credentials/i, "Email hoặc mật khẩu chưa chính xác. Vui lòng kiểm tra lại."],
  [/email not confirmed/i, "Tài khoản chưa xác nhận email. Vui lòng kiểm tra hộp thư của bạn."],
  [
    /user already registered|already been registered/i,
    "Email này đã được đăng ký. Vui lòng đăng nhập hoặc đặt lại mật khẩu.",
  ],
  [/password should be at least/i, "Mật khẩu cần có tối thiểu 8 ký tự."],
  [
    /rate limit|too many requests|for security purposes/i,
    "Bạn thao tác quá nhanh. Vui lòng đợi ít phút rồi thử lại.",
  ],
  [/same password|different from the old/i, "Mật khẩu mới cần khác với mật khẩu hiện tại."],
  [
    /auth session missing|session.*missing|token.*expired|invalid.*token|invalid_link/i,
    "Liên kết đặt lại đã hết hạn hoặc không hợp lệ. Vui lòng yêu cầu gửi lại email.",
  ],
  [/unable to validate email|invalid email/i, "Địa chỉ email không hợp lệ. Vui lòng kiểm tra lại."],
  [/network|fetch/i, "Không thể kết nối máy chủ xác thực. Vui lòng kiểm tra mạng và thử lại."],
]

const VIETNAMESE_DIACRITICS =
  /[àáạảãâầấậẩẫăằắặẳẵèéẹẻẽêềếệểễìíịỉĩòóọỏõôồốộổỗơờớợởỡùúụủũưừứựửữỳýỵỷỹđ]/i

export function translateAuthError(message?: string | null): string {
  const raw = (message ?? "").trim()
  if (!raw) {
    return "Không thể hoàn tất xác thực lúc này. Vui lòng thử lại."
  }

  for (const [pattern, vi] of AUTH_ERROR_MAP) {
    if (pattern.test(raw)) {
      return vi
    }
  }

  if (VIETNAMESE_DIACRITICS.test(raw)) {
    return raw
  }

  return "Không thể hoàn tất xác thực lúc này. Vui lòng thử lại."
}

const AUTH_ERROR_CODES: Record<string, string> = {
  invalid_link: "Liên kết xác thực đã hết hạn hoặc không hợp lệ. Vui lòng yêu cầu gửi lại email.",
}

/** Codes read from the URL (?error=) are only looked up, never echoed back onto the page. */
export function translateAuthErrorCode(code?: string | null): string {
  const key = (code ?? "").trim().toLowerCase()
  return AUTH_ERROR_CODES[key] ?? "Không thể hoàn tất xác thực lúc này. Vui lòng thử lại."
}

export function evaluatePasswordStrength(password: string): {
  score: 0 | 1 | 2 | 3 | 4
  label: string
} {
  if (!password) {
    return { score: 0, label: "Chưa nhập mật khẩu" }
  }

  let points = 0
  if (password.length >= 8) points += 1
  if (password.length >= 12) points += 1
  if (/[A-Z]/.test(password) && /[a-z]/.test(password)) points += 1
  if (/\d/.test(password) || /[^A-Za-z0-9]/.test(password)) points += 1

  const score = Math.min(4, Math.max(1, points)) as 1 | 2 | 3 | 4
  const labels: Record<1 | 2 | 3 | 4, string> = {
    1: "Yếu — nên thêm số hoặc chữ hoa",
    2: "Trung bình — có thể tăng độ dài",
    3: "Khá mạnh — đạt chuẩn an toàn",
    4: "Rất mạnh — bảo mật tối ưu",
  }

  return { score, label: labels[score] }
}

export function getSafeRedirect(nextParam: string | null): string {
  if (!nextParam) return "/tai-khoan"
  if (nextParam === "/") return "/"
  if (!/^\/[^/\\\t\n\r]/.test(nextParam)) return "/tai-khoan"
  try {
    const parsed = new URL(nextParam, "https://sota.local")
    if (parsed.origin !== "https://sota.local") return "/tai-khoan"
    // URL normalisation can turn "/.//evil.com" into "//evil.com", which the router treats as external.
    if (/^\/[/\\]/.test(parsed.pathname)) return "/tai-khoan"
    return `${parsed.pathname}${parsed.search}${parsed.hash}`
  } catch {
    return "/tai-khoan"
  }
}

export function buildAuthHref(
  basePath: "/dang-nhap" | "/dang-ky",
  nextParam: string | null
): string {
  const safeNext = getSafeRedirect(nextParam)
  if (!nextParam || safeNext === "/tai-khoan") {
    return basePath
  }
  return `${basePath}?next=${encodeURIComponent(safeNext)}`
}

export function buildPatronSerial(seedText: string): string {
  const clean = seedText.trim().toLowerCase()
  if (!clean || clean === "|") return "SOTA-26-0804"
  let hash = 2166136261
  for (let i = 0; i < clean.length; i += 1) {
    hash ^= clean.charCodeAt(i)
    hash = Math.imul(hash, 16777619)
  }
  const code = (Math.abs(hash) % 9000) + 1000
  return `SOTA-26-${code}`
}

export function buildBarcodePattern(
  seedText: string
): Array<{ id: string; x: number; width: number }> {
  const base = seedText.trim() || "SMITHSONIAN-SOTA-2026"
  const bars: Array<{ id: string; x: number; width: number }> = []
  let cursor = 0
  for (let i = 0; i < 24; i += 1) {
    const code = base.charCodeAt(i % base.length) + i * 7
    const w = (code % 3) + 1
    bars.push({ id: `bar-${i}-${code}`, x: cursor, width: w })
    cursor += w + (code % 2 === 0 ? 2 : 1.5)
  }
  return bars
}
