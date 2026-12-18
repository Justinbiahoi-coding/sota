import type { MetadataRoute } from "next"

export default function robots(): MetadataRoute.Robots {
  const baseUrl = (process.env.NEXT_PUBLIC_SITE_URL ?? "https://sota-museum.vercel.app").replace(
    /\/+$/,
    ""
  )

  return {
    rules: [
      {
        userAgent: "*",
        allow: "/",
        disallow: [
          "/admin",
          "/auth/",
          "/tai-khoan",
          "/gio-hang",
          "/dang-nhap",
          "/dang-ky",
          "/quen-mat-khau",
          "/dat-lai-mat-khau",
        ],
      },
    ],
    sitemap: `${baseUrl}/sitemap.xml`,
  }
}
