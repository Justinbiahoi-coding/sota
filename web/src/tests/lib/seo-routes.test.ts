import { generateMetadata, generateStaticParams } from "@/app/cua-hang/[slug]/page"
import robots from "@/app/robots"
import sitemap from "@/app/sitemap"
import { products } from "@/lib/mock-data"
import { museumVisits } from "@/lib/museum-visit"
import { afterEach, describe, expect, it, vi } from "vitest"

afterEach(() => {
  vi.unstubAllEnvs()
})

describe("SEO routes: robots, sitemap, and product metadata", () => {
  it("generates robots.txt disallowing admin and auth callbacks", () => {
    vi.stubEnv("NEXT_PUBLIC_SITE_URL", "https://sota.example.com/")
    const result = robots()
    expect(result.sitemap).toBe("https://sota.example.com/sitemap.xml")
    expect(result.rules).toEqual([{ userAgent: "*", allow: "/", disallow: ["/admin", "/auth/"] }])
  })

  it("generates sitemap including all 6 museums, 3D tours, and static products", () => {
    vi.stubEnv("NEXT_PUBLIC_SITE_URL", "https://sota.example.com")
    const entries = sitemap()
    const urls = entries.map((e) => e.url)

    expect(urls).toContain("https://sota.example.com/")
    expect(urls).toContain("https://sota.example.com/kham-pha")
    expect(urls).toContain("https://sota.example.com/cua-hang")
    expect(urls).toContain("https://sota.example.com/dat-ve")

    for (const museum of museumVisits) {
      expect(urls).toContain(`https://sota.example.com/bao-tang/${museum.slug}`)
    }
    for (const product of products) {
      expect(urls).toContain(`https://sota.example.com/cua-hang/${product.slug}`)
    }
  })

  it("generates dynamic OpenGraph metadata and static params for products", async () => {
    vi.stubEnv("NEXT_PUBLIC_SITE_URL", "https://sota.example.com")
    const sample = products[0]
    const staticMeta = await generateMetadata({ params: Promise.resolve({ slug: sample.slug }) })
    expect(staticMeta.metadataBase).toEqual(new URL("https://sota.example.com"))
    expect(staticMeta.title).toBe(sample.name)
    expect(staticMeta.openGraph?.title).toBe(sample.name)

    const liveMeta = await generateMetadata({
      params: Promise.resolve({ slug: "ec90895e-efa1-4f6a-8f88-63c340e4de61" }),
    })
    expect(liveMeta.title).toBe("Chi tiết vật phẩm lưu niệm")

    const staticParams = generateStaticParams()
    expect(staticParams.length).toBe(products.length)
    expect(staticParams[0]).toEqual({ slug: sample.slug })
  })
})
