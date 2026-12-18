import Image from "next/image"

export function AuthShowcase() {
  return (
    <figure className="sota-auth-stage">
      <div className="sota-auth-stage__image">
        <Image
          src="/museum-photos/portrait.webp"
          alt="Sân trong Kogod dưới mái kính hình sóng"
          fill
          sizes="(min-width: 900px) 50vw, 100vw"
        />
      </div>
      <figcaption>Sân trong Kogod · Phòng tranh Chân dung Quốc gia</figcaption>
    </figure>
  )
}
