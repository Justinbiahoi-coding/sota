import { type GuideHighlight, museumGuides } from "./museum-guides"
import {
  type MuseumVisit,
  WASHINGTON_TIME_ZONE,
  getMuseumHours,
  getWashingtonDate,
  museumVisits,
} from "./museum-visit"

export type MuseumSlug = MuseumVisit["slug"]

/** One colour per museum, taken from what each house is known for. */
export const museumAccents: Record<MuseumSlug, { accent: string; soft: string; label: string }> = {
  "lich-su-tu-nhien": { accent: "#4f6b3a", soft: "#e6ecdc", label: "rêu hóa thạch" },
  "hang-khong-vu-tru": { accent: "#2456a6", soft: "#dfe8f6", label: "bầu trời" },
  "lich-su-hoa-ky": { accent: "#b23a2e", soft: "#f6e2de", label: "lá cờ" },
  "phong-tranh-chan-dung": { accent: "#9a6b1f", soft: "#f3e9d6", label: "khung tranh mạ vàng" },
  hirshhorn: { accent: "#5b4fb3", soft: "#e7e4f6", label: "nghệ thuật đương đại" },
  "nghe-thuat-chau-a": { accent: "#2c7a6b", soft: "#dcefea", label: "men ngọc" },
}

export function museumBySlug(slug: MuseumSlug) {
  return museumVisits.find((museum) => museum.slug === slug) ?? museumVisits[0]
}

/* ── Washington clock ───────────────────────────────────────────── */

const washingtonClock = new Intl.DateTimeFormat("en-GB", {
  timeZone: WASHINGTON_TIME_ZONE,
  hour: "2-digit",
  minute: "2-digit",
  hourCycle: "h23",
})

/** "HH:MM" in Washington, D.C. */
export function getWashingtonTime(now: Date) {
  return washingtonClock.format(now)
}

function minutesOf(time: string) {
  const [hours, minutes] = time.split(":").map(Number)
  return hours * 60 + minutes
}

export type OpenState =
  | { state: "open"; closes: string; minutesLeft: number }
  | { state: "later"; opens: string }
  | { state: "closed" }

export function getOpenState(museum: MuseumVisit, now: Date): OpenState {
  const hours = getMuseumHours(museum, getWashingtonDate(now))
  if (!hours) return { state: "closed" }
  const current = minutesOf(getWashingtonTime(now))
  if (current < minutesOf(hours.opens)) return { state: "later", opens: hours.opens }
  if (current >= minutesOf(hours.closes)) return { state: "closed" }
  return { state: "open", closes: hours.closes, minutesLeft: minutesOf(hours.closes) - current }
}

/* ── Earth's history squeezed into one day ──────────────────────── */

export const EARTH_AGE_YEARS = 4.54e9
const SECONDS_PER_DAY = 86_400

/** Where something from `yearsAgo` falls if Earth's 4.54 billion years were one 24-hour day. */
export function earthClock(yearsAgo: number) {
  const at = earthSeconds(yearsAgo)
  if (SECONDS_PER_DAY - at < 1) return "trong giây cuối cùng trước nửa đêm"
  return `lúc ${formatEarthClock(at)}`
}

/** Seconds after midnight on a clock where Earth's 4.54 billion years last one day. */
export function earthSeconds(yearsAgo: number) {
  return SECONDS_PER_DAY - (yearsAgo / EARTH_AGE_YEARS) * SECONDS_PER_DAY
}

/** "HH:MM:SS" for a moment on that clock; the present reads 24:00:00. */
export function formatEarthClock(seconds: number) {
  const at = Math.min(Math.max(seconds, 0), SECONDS_PER_DAY)
  const pad = (value: number) => String(value).padStart(2, "0")
  return `${pad(Math.floor(at / 3600))}:${pad(Math.floor((at % 3600) / 60))}:${pad(Math.floor(at % 60))}`
}

export type TimelineEra = "Trái Đất cổ đại" | "Thế giới cổ đại" | "Thế kỷ 18 và 19" | "Thế kỷ 20"

export type TimelineEntry = {
  id: string
  /** shown as the date */
  when: string
  /** years before the present, for the 24-hour Earth clock */
  yearsAgo: number
  era: TimelineEra
  title: string
  text: string
  museum: MuseumSlug
  image: string
  /** cut-out objects sit on the dark background without a frame */
  cutout?: boolean
  href: string
}

const NOW_YEAR = 2026
const since = (year: number) => NOW_YEAR - year

export const timeline: TimelineEntry[] = [
  {
    id: "eurypterid",
    when: "Khoảng 420 triệu năm trước",
    yearsAgo: 420e6,
    era: "Trái Đất cổ đại",
    title: "Bọ cạp biển",
    text: "Họ hàng xa của bọ cạp ngày nay, sống ở các biển nông thời Silur. Một số loài cùng nhóm dài hơn 2 mét.",
    museum: "lich-su-tu-nhien",
    image: "/nhm/specimens/eurypterid.webp",
    href: "/tham-quan/lich-su-tu-nhien",
  },
  {
    id: "trex",
    when: "66 triệu năm trước",
    yearsAgo: 66e6,
    era: "Trái Đất cổ đại",
    title: "Khủng long bạo chúa",
    text: "T. rex sống ở cuối kỷ Phấn trắng, ngay trước khi tiểu hành tinh khép lại thời đại khủng long.",
    museum: "lich-su-tu-nhien",
    image: "/museum-photos/highlights/nations-trex.webp",
    href: "/tham-quan/lich-su-tu-nhien",
  },
  {
    id: "mammoth",
    when: "Khoảng 12.000 năm trước",
    yearsAgo: 12e3,
    era: "Trái Đất cổ đại",
    title: "Voi ma mút lông mịn",
    text: "Những đàn voi ma mút còn đi lại ở Bắc Mỹ khi kỷ băng hà cuối cùng khép lại.",
    museum: "lich-su-tu-nhien",
    image: "/nhm/specimens/mammoth.webp",
    href: "/tham-quan/lich-su-tu-nhien",
  },
  {
    id: "fangyi",
    when: "Khoảng 1050–975 TCN",
    yearsAgo: since(-1000),
    era: "Thế giới cổ đại",
    title: "Hộp đựng rượu fangyi",
    text: "Đồ đồng nghi lễ đầu thời Tây Chu, dùng để dâng rượu cúng tổ tiên.",
    museum: "nghe-thuat-chau-a",
    image: "/tour-3d/asian-art/fangyi-cutout.webp",
    cutout: true,
    href: "/tham-quan/nghe-thuat-chau-a#fangyi",
  },
  {
    id: "cosmic-buddha",
    when: "550–577",
    yearsAgo: since(560),
    era: "Thế giới cổ đại",
    title: "Phật Vũ trụ",
    text: "Cả vũ trụ Phật giáo được khắc nổi trên tấm áo của một pho tượng đá thời Bắc Tề.",
    museum: "nghe-thuat-chau-a",
    image: "/tour-3d/asian-art/cosmic-buddha-cutout.webp",
    cutout: true,
    href: "/tham-quan/nghe-thuat-chau-a#cosmic-buddha",
  },
  {
    id: "jefferson-desk",
    when: "1776",
    yearsAgo: since(1776),
    era: "Thế kỷ 18 và 19",
    title: "Bàn viết của Jefferson",
    text: "Trên chiếc bàn gấp nhỏ này, Thomas Jefferson thảo Tuyên ngôn Độc lập.",
    museum: "lich-su-hoa-ky",
    image: "/tour-3d/american-history/jefferson-desk-cutout.webp",
    cutout: true,
    href: "/tham-quan/lich-su-hoa-ky#jefferson-desk",
  },
  {
    id: "lansdowne",
    when: "1796",
    yearsAgo: since(1796),
    era: "Thế kỷ 18 và 19",
    title: "Chân dung Washington",
    text: "Gilbert Stuart vẽ George Washington toàn thân, đúng năm ông quyết định không tái tranh cử.",
    museum: "phong-tranh-chan-dung",
    image: "/museum-photos/highlights/lansdowne.webp",
    href: "/bao-tang/phong-tranh-chan-dung#cam-nang",
  },
  {
    id: "star-spangled-banner",
    when: "1814",
    yearsAgo: since(1814),
    era: "Thế kỷ 18 và 19",
    title: "Lá cờ của quốc ca",
    text: "Lá cờ vẫn tung bay sau trận pháo kích pháo đài McHenry đã cho Francis Scott Key cảm hứng viết lời quốc ca.",
    museum: "lich-su-hoa-ky",
    image: "/museum-photos/highlights/star-spangled-banner.webp",
    href: "/bao-tang/lich-su-hoa-ky#cam-nang",
  },
  {
    id: "thunder-god",
    when: "1847",
    yearsAgo: since(1847),
    era: "Thế kỷ 18 và 19",
    title: "Thần Sấm của Hokusai",
    text: "Hokusai vẽ vị thần cưỡi mây đen khi đã gần 90 tuổi, chỉ hai năm trước khi qua đời.",
    museum: "nghe-thuat-chau-a",
    image: "/museum-photos/highlights/thunder-god.webp",
    href: "/bao-tang/nghe-thuat-chau-a#cam-nang",
  },
  {
    id: "lincoln-patent",
    when: "1849",
    yearsAgo: since(1849),
    era: "Thế kỷ 18 và 19",
    title: "Sáng chế của Lincoln",
    text: "Lincoln là tổng thống Mỹ duy nhất có bằng sáng chế: một thiết bị nâng thuyền qua chỗ nước cạn.",
    museum: "lich-su-hoa-ky",
    image: "/tour-3d/american-history/lincoln-patent-cutout.webp",
    cutout: true,
    href: "/tham-quan/lich-su-hoa-ky#lincoln-patent",
  },
  {
    id: "peacock-room",
    when: "1876–1877",
    yearsAgo: since(1876),
    era: "Thế kỷ 18 và 19",
    title: "Phòng Chim Công",
    text: "Whistler phủ xanh lam và vàng lên cả một phòng ăn ở London. Charles Freer mua nguyên căn phòng và đưa sang Mỹ.",
    museum: "nghe-thuat-chau-a",
    image: "/museum-photos/highlights/peacock-room.webp",
    href: "/bao-tang/nghe-thuat-chau-a#cam-nang",
  },
  {
    id: "wright-flyer",
    when: "1903",
    yearsAgo: since(1903),
    era: "Thế kỷ 20",
    title: "Wright Flyer",
    text: "12 giây, 36,5 mét: chuyến bay có động cơ đầu tiên ở Kitty Hawk, bằng chính chiếc máy bay này.",
    museum: "hang-khong-vu-tru",
    image: "/air-space/wright-cutout.webp",
    cutout: true,
    href: "/tham-quan/hang-khong-vu-tru",
  },
  {
    id: "cher-ami",
    when: "1918",
    yearsAgo: since(1918),
    era: "Thế kỷ 20",
    title: "Cher Ami",
    text: "Bị trúng đạn, chú bồ câu vẫn mang thư về kịp, giúp giải cứu gần 200 lính Mỹ bị vây ở Pháp.",
    museum: "lich-su-hoa-ky",
    image: "/tour-3d/american-history/cher-ami-cutout.webp",
    cutout: true,
    href: "/tham-quan/lich-su-hoa-ky#cher-ami",
  },
  {
    id: "spirit-of-st-louis",
    when: "1927",
    yearsAgo: since(1927),
    era: "Thế kỷ 20",
    title: "Spirit of St. Louis",
    text: "Charles Lindbergh bay một mình 33,5 giờ từ New York đến Paris, không ngủ.",
    museum: "hang-khong-vu-tru",
    image: "/museum-photos/highlights/spirit-st-louis.webp",
    href: "/bao-tang/hang-khong-vu-tru#cam-nang",
  },
  {
    id: "ruby-slippers",
    when: "1939",
    yearsAgo: since(1939),
    era: "Thế kỷ 20",
    title: "Đôi giày đỏ của Dorothy",
    text: "Judy Garland mang đôi giày phủ kim sa này trong phim Phù thủy xứ Oz.",
    museum: "lich-su-hoa-ky",
    image: "/museum-photos/highlights/ruby-slippers.webp",
    href: "/bao-tang/lich-su-hoa-ky#cam-nang",
  },
  {
    id: "columbia",
    when: "1969",
    yearsAgo: since(1969),
    era: "Thế kỷ 20",
    title: "Khoang chỉ huy Columbia",
    text: "Phần duy nhất của Apollo 11 trở về Trái Đất, vẫn còn vết cháy xém khi lao qua bầu khí quyển.",
    museum: "hang-khong-vu-tru",
    image: "/air-space/columbia-cutout.webp",
    cutout: true,
    href: "/tham-quan/hang-khong-vu-tru",
  },
  {
    id: "hirshhorn",
    when: "1974",
    yearsAgo: since(1974),
    era: "Thế kỷ 20",
    title: "Chiếc bánh donut bê tông",
    text: "Bảo tàng Hirshhorn mở cửa trong tòa nhà tròn của Gordon Bunshaft, đặt trên bốn trụ lớn.",
    museum: "hirshhorn",
    image: "/tour-3d/hirshhorn/drum.webp",
    href: "/tham-quan/hirshhorn#drum",
  },
]

export const timelineEras: TimelineEra[] = [
  "Trái Đất cổ đại",
  "Thế giới cổ đại",
  "Thế kỷ 18 và 19",
  "Thế kỷ 20",
]

/* ── Object of the day ──────────────────────────────────────────── */

export type DailyObject = GuideHighlight & { museum: MuseumSlug }

export const dailyObjects: DailyObject[] = museumVisits.flatMap((museum) =>
  museumGuides[museum.slug].highlights.map((highlight) => ({ ...highlight, museum: museum.slug }))
)

/** The same object for everyone on a given Washington date; the next one tomorrow. */
export function objectOfTheDay(date: string): DailyObject {
  const day = Math.floor(Date.parse(`${date}T00:00:00Z`) / 86_400_000)
  const index = ((day % dailyObjects.length) + dailyObjects.length) % dailyObjects.length
  return dailyObjects[index]
}

/* ── Did you know ───────────────────────────────────────────────── */

export type MuseumFact = { question: string; answer: string }

export const museumFacts: Record<MuseumSlug, MuseumFact[]> = {
  "lich-su-tu-nhien": [
    {
      question: "Kim cương Hope đến bảo tàng bằng cách nào?",
      answer:
        "Qua bưu điện. Năm 1958, nhà kim hoàn Harry Winston gửi viên đá 45,52 carat bằng thư bảo đảm, tổng cước khoảng 145 đô la, gần hết là tiền bảo hiểm.",
    },
    {
      question: "Chú voi ở sảnh mái vòm đứng đó từ bao giờ?",
      answer:
        "Từ năm 1959. Tiêu bản voi châu Phi này cao khoảng 4 mét và là điểm hẹn quen thuộc nhất của bảo tàng.",
    },
    {
      question: "Bảo tàng giữ bao nhiêu mẫu vật?",
      answer:
        "Hơn 146 triệu hiện vật và mẫu vật. Phần bạn thấy trong các phòng trưng bày chỉ là một phần rất nhỏ.",
    },
  ],
  "hang-khong-vu-tru": [
    {
      question: "Chuyến bay đầu tiên của anh em Wright dài bao xa?",
      answer: "36,5 mét trong 12 giây, ngắn hơn cả sải cánh của một chiếc Boeing 747.",
    },
    {
      question: "Phần nào của Apollo 11 đã trở về Trái Đất?",
      answer:
        "Chỉ khoang chỉ huy Columbia. Nó đang nằm ở bảo tàng, vẫn mang vết cháy xém từ lúc lao qua bầu khí quyển.",
    },
    {
      question: "Bảo tàng mở cửa năm nào?",
      answer:
        "Ngày 1/7/1976, đúng dịp nước Mỹ tròn 200 năm, và nhanh chóng thành một trong những bảo tàng đông khách nhất thế giới.",
    },
  ],
  "lich-su-hoa-ky": [
    {
      question: "Lá cờ Star-Spangled Banner lớn cỡ nào?",
      answer:
        "Ban đầu khoảng 9 × 13 mét. Nhiều mảnh đã bị cắt đem tặng làm kỷ niệm, nên nay chỉ còn khoảng 9 × 10 mét.",
    },
    {
      question: "Tổng thống Mỹ nào có bằng sáng chế?",
      answer:
        "Abraham Lincoln, năm 1849: một thiết bị giúp thuyền vượt chỗ nước cạn. Mô hình gốc của ông nằm ở bảo tàng này.",
    },
    {
      question: "Bảo tàng từng mang tên gì?",
      answer: "Bảo tàng Lịch sử và Công nghệ, khi mở cửa năm 1964. Tên hiện tại có từ năm 1980.",
    },
  ],
  "phong-tranh-chan-dung": [
    {
      question: "Tòa nhà từng tổ chức sự kiện nào của Lincoln?",
      answer:
        "Dạ hội mừng Lincoln nhậm chức nhiệm kỳ hai, tháng 3/1865, trong tòa nhà Cục Sáng chế cũ, nay là nơi đặt bảo tàng.",
    },
    {
      question: "Thời Nội chiến, tòa nhà được dùng làm gì?",
      answer:
        "Làm bệnh viện và doanh trại. Nhà thơ Walt Whitman từng đến đây thăm và đọc sách cho thương binh.",
    },
    {
      question: "Ai thiết kế mái kính của sân trong?",
      answer: "Foster + Partners. Tấm lưới kính uốn lượn phủ trọn sân Kogod, hoàn thành năm 2007.",
    },
  ],
  hirshhorn: [
    {
      question: "Vì sao tòa nhà có biệt danh “chiếc bánh donut”?",
      answer:
        "Gordon Bunshaft thiết kế một vành bê tông tròn đặt trên bốn trụ lớn, giữa là sân trong với đài phun nước.",
    },
    {
      question: "Joseph Hirshhorn đã tặng bao nhiêu tác phẩm?",
      answer: "Gần 6.000 tác phẩm vào năm 1966, làm nền cho bảo tàng mở cửa năm 1974.",
    },
    {
      question: "Vườn điêu khắc có gì đặc biệt?",
      answer:
        "Vườn nằm trũng thấp hơn mặt đường nên khá yên tĩnh, có tượng của Rodin và Matisse giữa National Mall.",
    },
  ],
  "nghe-thuat-chau-a": [
    {
      question: "Bảo tàng nghệ thuật đầu tiên của Smithsonian là gì?",
      answer: "Phòng trưng bày Freer, mở cửa năm 1923.",
    },
    {
      question: "Phòng Chim Công vốn nằm ở đâu?",
      answer:
        "Trong nhà một chủ tàu ở London. Charles Freer mua cả căn phòng năm 1904 rồi chuyển sang Mỹ.",
    },
    {
      question: "Vì sao hiện vật Freer không đi triển lãm nơi khác?",
      answer: "Di chúc của Charles Freer không cho mượn các tác phẩm trong bộ sưu tập của ông.",
    },
  ],
}

/* ── How busy, hour by hour (an estimate, not live data) ────────── */

export type CrowdDay = "weekday" | "weekend"

/** Relative busyness (0–100) for each opening hour, from the hour the museum opens. */
export const crowdEstimates: Record<MuseumSlug, Record<CrowdDay, number[]>> = {
  "lich-su-tu-nhien": {
    weekday: [35, 60, 80, 85, 80, 65, 45, 20],
    weekend: [55, 80, 95, 100, 95, 80, 60, 30],
  },
  "hang-khong-vu-tru": {
    weekday: [40, 65, 75, 80, 75, 65, 45, 20],
    weekend: [60, 80, 90, 90, 85, 75, 55, 25],
  },
  "lich-su-hoa-ky": {
    weekday: [25, 45, 65, 70, 65, 55, 40, 15],
    weekend: [40, 65, 80, 85, 80, 65, 45, 20],
  },
  "phong-tranh-chan-dung": {
    weekday: [20, 40, 55, 50, 45, 40, 35, 25],
    weekend: [35, 60, 75, 75, 70, 60, 45, 30],
  },
  hirshhorn: {
    weekday: [15, 30, 45, 50, 45, 40, 30, 15],
    weekend: [30, 50, 70, 75, 70, 60, 40, 20],
  },
  "nghe-thuat-chau-a": {
    weekday: [10, 25, 35, 40, 35, 30, 20, 10],
    weekend: [20, 40, 55, 60, 55, 45, 30, 15],
  },
}

export type CrowdHour = { hour: number; label: string; level: number }

export function crowdHours(museum: MuseumVisit, day: CrowdDay): CrowdHour[] {
  const first = Math.floor(minutesOf(museum.opens) / 60)
  return crowdEstimates[museum.slug][day].map((level, index) => ({
    hour: first + index,
    label: `${String(first + index).padStart(2, "0")}:00`,
    level,
  }))
}

/** The quietest and busiest hours, leaving out the last half hour before closing. */
export function crowdSummary(hours: CrowdHour[]) {
  const open = hours.slice(0, -1)
  const quietest = open.reduce((best, hour) => (hour.level < best.level ? hour : best))
  const busiest = open.reduce((best, hour) => (hour.level > best.level ? hour : best))
  return { quietest, busiest }
}

export function crowdWord(level: number) {
  if (level >= 80) return "Rất đông"
  if (level >= 55) return "Đông"
  if (level >= 30) return "Vừa phải"
  return "Vắng"
}

/* ── Which museum suits you ─────────────────────────────────────── */

export type QuizOption = {
  label: string
  points: Partial<Record<MuseumSlug, number>>
  image?: string
}
export type QuizQuestion = { id: string; question: string; options: QuizOption[] }

export const quiz: QuizQuestion[] = [
  // the first answer weighs most: what you love beats how long you have
  {
    id: "interest",
    question: "Điều gì cuốn hút bạn nhất?",
    options: [
      {
        label: "Khủng long, đá quý và thế giới tự nhiên",
        points: { "lich-su-tu-nhien": 4 },
        image: "/museum-photos/highlights/nations-trex.webp",
      },
      {
        label: "Máy bay, tên lửa và vũ trụ",
        points: { "hang-khong-vu-tru": 4 },
        image: "/museum-photos/highlights/spirit-st-louis.webp",
      },
      {
        label: "Những con người và câu chuyện làm nên lịch sử",
        points: { "lich-su-hoa-ky": 3, "phong-tranh-chan-dung": 3 },
        image: "/museum-photos/highlights/lincoln-cracked-plate.webp",
      },
      {
        label: "Nghệ thuật, cổ xưa hay đương đại",
        points: { "nghe-thuat-chau-a": 3, hirshhorn: 3 },
        image: "/museum-photos/highlights/thunder-god.webp",
      },
    ],
  },
  {
    id: "company",
    question: "Bạn đi cùng ai?",
    options: [
      {
        label: "Có trẻ nhỏ đi cùng",
        points: { "lich-su-tu-nhien": 2, "hang-khong-vu-tru": 2, "lich-su-hoa-ky": 1 },
      },
      {
        label: "Nhóm bạn",
        points: { hirshhorn: 2, "hang-khong-vu-tru": 1, "phong-tranh-chan-dung": 1 },
      },
      {
        label: "Một mình, muốn yên tĩnh",
        points: { "nghe-thuat-chau-a": 3, "phong-tranh-chan-dung": 1 },
      },
      {
        label: "Ông bà, bố mẹ",
        points: { "lich-su-hoa-ky": 2, "phong-tranh-chan-dung": 1, "nghe-thuat-chau-a": 1 },
      },
    ],
  },
  {
    id: "time",
    question: "Bạn có bao nhiêu thời gian?",
    options: [
      {
        label: "Dưới một giờ",
        points: { hirshhorn: 2, "phong-tranh-chan-dung": 1, "nghe-thuat-chau-a": 1 },
      },
      {
        label: "Khoảng hai giờ",
        points: {
          "lich-su-hoa-ky": 1,
          "phong-tranh-chan-dung": 1,
          "nghe-thuat-chau-a": 1,
          hirshhorn: 1,
        },
      },
      { label: "Nửa ngày trở lên", points: { "lich-su-tu-nhien": 2, "hang-khong-vu-tru": 2 } },
    ],
  },
  {
    id: "photo",
    question: "Khung cảnh nào khiến bạn muốn chụp ảnh nhất?",
    options: [
      {
        label: "Bộ xương khổng lồ dưới mái vòm",
        points: { "lich-su-tu-nhien": 2 },
        image: "/museum-elephant.webp",
      },
      {
        label: "Một con tàu vũ trụ thật",
        points: { "hang-khong-vu-tru": 2 },
        image: "/museum-photos/highlights/columbia.webp",
      },
      {
        label: "Lá cờ đã thành quốc ca",
        points: { "lich-su-hoa-ky": 2 },
        image: "/museum-photos/highlights/star-spangled-banner.webp",
      },
      {
        label: "Sân trong dưới mái kính uốn lượn",
        points: { "phong-tranh-chan-dung": 2 },
        image: "/museum-photos/portrait.webp",
      },
      {
        label: "Căn phòng phủ toàn xanh lam và vàng",
        points: { "nghe-thuat-chau-a": 2 },
        image: "/museum-photos/highlights/peacock-room.webp",
      },
      {
        label: "Tòa nhà tròn giữa vườn tượng",
        points: { hirshhorn: 2 },
        image: "/museum-photos/highlights/hirshhorn-courtyard.webp",
      },
    ],
  },
]

export const quizReasons: Record<MuseumSlug, string> = {
  "lich-su-tu-nhien":
    "Bạn thích những thứ khổng lồ và có thật: từ T. rex đến kim cương Hope, đủ để cả nhà ở lại nửa ngày.",
  "hang-khong-vu-tru":
    "Bạn sẽ đứng ngay dưới chiếc máy bay đầu tiên và khoang tàu đã đưa người lên Mặt Trăng. Nhớ đặt vé theo giờ.",
  "lich-su-hoa-ky":
    "Mỗi hiện vật là một câu chuyện: lá cờ của quốc ca, bàn viết của Jefferson, đôi giày đỏ của Dorothy.",
  "phong-tranh-chan-dung":
    "Bạn thích gặp gỡ con người qua chân dung, và sân trong Kogod là chỗ nghỉ chân đẹp nhất khu trung tâm.",
  hirshhorn:
    "Gọn, lạ và đáng chụp: một vòng tròn nghệ thuật đương đại cộng vườn tượng, xem xong trong một giờ.",
  "nghe-thuat-chau-a":
    "Yên tĩnh và tinh tế: Phòng Chim Công, tranh Hokusai và những pho tượng Phật nghìn năm tuổi.",
}

export function scoreQuiz(answers: number[]): { slug: MuseumSlug; score: number }[] {
  const totals = new Map<MuseumSlug, number>(museumVisits.map(({ slug }) => [slug, 0]))
  answers.forEach((choice, index) => {
    const points = quiz[index]?.options[choice]?.points ?? {}
    for (const [slug, value] of Object.entries(points) as [MuseumSlug, number][]) {
      totals.set(slug, (totals.get(slug) ?? 0) + value)
    }
  })
  // stable sort keeps the museum order for ties
  return [...totals].map(([slug, score]) => ({ slug, score })).sort((a, b) => b.score - a.score)
}
