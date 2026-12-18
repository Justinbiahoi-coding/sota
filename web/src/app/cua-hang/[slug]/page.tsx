import { productBySlug, products } from "@/lib/mock-data"
import { isLiveProduct } from "@/lib/shop-price"
import type { Metadata } from "next"
import { notFound } from "next/navigation"
import { Suspense } from "react"
import { ProductDetailView } from "./product-detail-view"

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>
}): Promise<Metadata> {
  const { slug } = await params
  const match = productBySlug(slug) || products.find((p) => p.id === slug)
  if (!match) {
    return {
      title: "Chi tiết vật phẩm lưu niệm",
      description:
        "Thông tin chi tiết, giá bán và bảo tàng phát hành vật phẩm lưu niệm tại cửa hàng Sota.",
    }
  }
  return {
    title: match.name,
    description: match.description,
    openGraph: {
      title: match.name,
      description: match.description,
      images: match.image ? [{ url: match.image, alt: match.name }] : undefined,
    },
  }
}

export function generateStaticParams() {
  return products.map((p) => ({ slug: p.slug }))
}

async function ProductFromParams({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params
  const initial = productBySlug(slug) || products.find((p) => p.id === slug) || null
  // sample slugs are known at build time and live ids are UUIDs; anything else is a real 404
  if (!initial && !isLiveProduct(slug)) notFound()
  return <ProductDetailView slug={slug} initialProduct={initial} />
}

export default function ProductDetailPage({ params }: { params: Promise<{ slug: string }> }) {
  return (
    <Suspense
      fallback={
        <div className="mx-auto max-w-6xl px-5 py-24 text-center">
          <p className="font-heading text-2xl text-stone-400">Đang tải chi tiết vật phẩm…</p>
        </div>
      }
    >
      <ProductFromParams params={params} />
    </Suspense>
  )
}
