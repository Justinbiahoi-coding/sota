export const WASHINGTON_TIME_ZONE = "America/New_York"

function openingHours(opens: string, closes: string, mondayOpens?: string) {
  return {
    opens,
    closes,
    mondayOpens,
    hours: `${opens}–${closes}${mondayOpens ? ` · Thứ Hai từ ${mondayOpens}` : ""}`,
  }
}

export const museumVisits = [
  {
    slug: "lich-su-tu-nhien",
    name: "Lịch sử Tự nhiên",
    nameEn: "National Museum of Natural History",
    subject: "Hóa thạch, khoáng vật và sự sống trên Trái Đất.",
    ...openingHours("10:00", "17:30"),
    entry: "Miễn phí · Không cần vé",
    entrance: "Constitution Ave. NW hoặc Madison Dr. NW",
    official: "https://naturalhistory.si.edu/visit",
    detail: "/bao-tang/lich-su-tu-nhien",
    tour: "/tham-quan/lich-su-tu-nhien",
  },
  {
    slug: "hang-khong-vu-tru",
    name: "Hàng không và Vũ trụ",
    nameEn: "National Air and Space Museum",
    subject: "Từ chuyến bay đầu tiên đến hành trình lên Mặt Trăng.",
    ...openingHours("10:00", "17:30"),
    entry: "Miễn phí · Cần vé theo giờ",
    entrance: "Jefferson Dr. SW",
    official: "https://airandspace.si.edu/visit/museum-dc",
    timedEntry: true,
    detail: "/bao-tang/hang-khong-vu-tru",
    tour: "/tham-quan/hang-khong-vu-tru",
  },
  {
    slug: "lich-su-hoa-ky",
    name: "Lịch sử Hoa Kỳ",
    nameEn: "National Museum of American History",
    subject: "Những hiện vật kể lại lịch sử và đời sống Hoa Kỳ.",
    ...openingHours("10:00", "17:30"),
    entry: "Miễn phí · Không cần vé",
    entrance: "Constitution Ave. NW hoặc Madison Dr. NW",
    official: "https://americanhistory.si.edu/visit",
    detail: "/bao-tang/lich-su-hoa-ky",
    tour: "/tham-quan/lich-su-hoa-ky",
  },
  {
    slug: "phong-tranh-chan-dung",
    name: "Phòng tranh Chân dung Quốc gia",
    nameEn: "National Portrait Gallery",
    subject: "Chân dung những người đã góp phần định hình nước Mỹ.",
    ...openingHours("11:30", "19:00"),
    entry: "Miễn phí · Không cần vé",
    entrance: "8th St. và G St. NW",
    official: "https://www.si.edu/museums/portrait-gallery",
    detail: "/bao-tang/phong-tranh-chan-dung",
    tour: "/tham-quan/phong-tranh-chan-dung",
  },
  {
    slug: "hirshhorn",
    name: "Bảo tàng Hirshhorn",
    nameEn: "Hirshhorn Museum and Sculpture Garden",
    subject: "Nghệ thuật hiện đại, đương đại và vườn điêu khắc.",
    ...openingHours("10:00", "17:30", "12:00"),
    entry: "Miễn phí · Một số triển lãm cần vé",
    entrance: "Independence Ave. SW và 7th St. SW",
    official: "https://hirshhorn.si.edu/visit/",
    detail: "/bao-tang/hirshhorn",
    tour: "/tham-quan/hirshhorn",
  },
  {
    slug: "nghe-thuat-chau-a",
    name: "Nghệ thuật châu Á",
    nameEn: "National Museum of Asian Art",
    subject: "Hội họa, đồ gốm và điêu khắc từ các nền văn hóa châu Á.",
    ...openingHours("10:00", "17:30"),
    entry: "Miễn phí · Không cần vé",
    entrance: "Independence Ave. SW",
    official: "https://asia.si.edu/visit/hours-admission/",
    detail: "/bao-tang/nghe-thuat-chau-a",
    tour: "/tham-quan/nghe-thuat-chau-a",
  },
] as const

export type MuseumVisit = (typeof museumVisits)[number]
export type FeaturedMuseum = Extract<MuseumVisit, { detail: string }>

export const museumPhotographs: Record<MuseumVisit["slug"], { src: string; alt: string }> = {
  "lich-su-tu-nhien": {
    src: "/museum-elephant.webp",
    alt: "Sảnh mái vòm với tiêu bản voi châu Phi",
  },
  "hang-khong-vu-tru": {
    src: "/museum-photos/air-space.webp",
    alt: "Máy bay treo trong sảnh trưng bày hàng không",
  },
  "lich-su-hoa-ky": {
    src: "/museum-photos/american-history.webp",
    alt: "Bảo tàng Lịch sử Hoa Kỳ và National Mall nhìn từ trên cao",
  },
  "phong-tranh-chan-dung": {
    src: "/museum-photos/portrait.webp",
    alt: "Sân trong Kogod dưới mái kính uốn lượn",
  },
  hirshhorn: {
    src: "/museum-photos/hirshhorn.webp",
    alt: "Kiến trúc hình trụ của Bảo tàng Hirshhorn",
  },
  "nghe-thuat-chau-a": {
    src: "/museum-photos/asian-art.webp",
    alt: "Mặt tiền bằng đá của Phòng trưng bày Freer",
  },
}

const washingtonDate = new Intl.DateTimeFormat("sv-SE", {
  timeZone: WASHINGTON_TIME_ZONE,
  year: "numeric",
  month: "2-digit",
  day: "2-digit",
})

export function getWashingtonDate(now = new Date()) {
  return washingtonDate.format(now)
}

export function isChristmasInWashington(date: Date) {
  return isChristmasDate(getWashingtonDate(date))
}

export function isChristmasDate(date: string) {
  return date.endsWith("-12-25")
}

export function getMuseumHours(museum: MuseumVisit, date: string) {
  if (isChristmasDate(date)) return null
  const monday = new Date(`${date}T00:00:00Z`).getUTCDay() === 1
  return {
    opens: (monday && museum.mondayOpens) || museum.opens,
    closes: museum.closes,
  }
}
