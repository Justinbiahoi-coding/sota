import { productBySlug, products } from "@/lib/mock-data"
import type { Metadata } from "next"
import { Suspense } from "react"
import { ProductDetailView } from "./product-detail-view"

type ProductPageProps = { params: Promise<{ slug: string }> }

function findProduct(slug: string) {
  return productBySlug(slug) ?? products.find((product) => product.id === slug)
}

export async function generateMetadata({ params }: ProductPageProps): Promise<Metadata> {
  const { slug } = await params
  const product = findProduct(slug)
  if (!product) {
    return {
      title: "Chi tiết vật phẩm lưu niệm",
      description:
        "Thông tin chi tiết, giá bán và bảo tàng phát hành vật phẩm lưu niệm tại cửa hàng Sota.",
    }
  }
  return {
    metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL || "https://sota-museum.vercel.app"),
    title: product.name,
    description: product.description,
    openGraph: {
      title: product.name,
      description: product.description,
      images: product.image ? [{ url: product.image, alt: product.name }] : undefined,
    },
  }
}

export function generateStaticParams() {
  return products.map((p) => ({ slug: p.slug }))
}

async function ProductFromParams({ params }: ProductPageProps) {
  const { slug } = await params
  return <ProductDetailView slug={slug} initialProduct={findProduct(slug) ?? null} />
}

export default function ProductDetailPage({ params }: ProductPageProps) {
  return (
    <Suspense
      fallback={
        <div className="mx-auto max-w-6xl px-5 py-24 text-center">
          <p className="font-heading text-2xl text-stone-400">Đang tải chi tiết vật phẩm...</p>
        </div>
      }
    >
      <ProductFromParams params={params} />
    </Suspense>
  )
}
