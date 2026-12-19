import { products } from "@/lib/mock-data"
import { museumVisits } from "@/lib/museum-visit"
import type { MetadataRoute } from "next"

export default function sitemap(): MetadataRoute.Sitemap {
  const baseUrl = (process.env.NEXT_PUBLIC_SITE_URL ?? "https://sota-museum.vercel.app").replace(
    /\/+$/,
    ""
  )

  const staticRoutes: MetadataRoute.Sitemap = [
    { url: `${baseUrl}/`, changeFrequency: "weekly", priority: 1.0 },
    { url: `${baseUrl}/kham-pha`, changeFrequency: "weekly", priority: 0.9 },
    { url: `${baseUrl}/tham-quan`, changeFrequency: "monthly", priority: 0.85 },
    { url: `${baseUrl}/cong-dong`, changeFrequency: "daily", priority: 0.8 },
    { url: `${baseUrl}/dat-ve`, changeFrequency: "weekly", priority: 0.85 },
    { url: `${baseUrl}/cua-hang`, changeFrequency: "daily", priority: 0.9 },
  ]

  const museumRoutes: MetadataRoute.Sitemap = museumVisits.flatMap((museum) => {
    const entries: MetadataRoute.Sitemap = [
      {
        url: `${baseUrl}/bao-tang/${museum.slug}`,
        changeFrequency: "weekly",
        priority: 0.85,
      },
    ]
    if ("tour" in museum && museum.tour) {
      entries.push({
        url: `${baseUrl}${museum.tour}`,
        changeFrequency: "monthly",
        priority: 0.8,
      })
    }
    return entries
  })

  const productRoutes: MetadataRoute.Sitemap = products.map((product) => ({
    url: `${baseUrl}/cua-hang/${product.slug}`,
    changeFrequency: "weekly",
    priority: 0.7,
  }))

  return [...staticRoutes, ...museumRoutes, ...productRoutes]
}
