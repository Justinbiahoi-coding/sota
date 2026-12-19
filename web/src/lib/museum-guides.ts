import type { MuseumVisit } from "./museum-visit"

type Slug = MuseumVisit["slug"]

export type GuideHighlight = {
  name: string
  year: string
  place: string
  text: string
  image: string
  alt: string
  /** Object in the 3D room of the same museum. */
  model?: string
}

export type MuseumGuide = {
  highlights: GuideHighlight[]
  routes: { minutes: 60 | 120; title: string; stops: string[] }[]
  tips: { title: string; text: string }[]
  access: string[]
  metro: { station: string; text: string }
}

const photo = "/museum-photos/highlights/"

const BAGS = "Nhân viên kiểm tra túi ở cửa. Mang ít đồ và để vali lại khách sạn."
const PHOTOS =
  "Chụp ảnh cá nhân thường được phép. Tắt đèn flash và xem biển báo ở từng phòng, nhất là các triển lãm mượn hiện vật."
const WHEELCHAIRS =
  "Có xe lăn tay cho mượn miễn phí, số lượng có hạn. Hỏi ở quầy thông tin khi đến."

export const museumGuides: Record<Slug, MuseumGuide> = {
  "lich-su-tu-nhien": {
    highlights: [
      {
        name: "Kim cương Hope",
        year: "45,52 carat",
        place: "Tầng 2 · Phòng đá quý và khoáng vật",
        text: "Viên kim cương xanh từng qua tay hoàng gia Pháp. Đi một vòng quanh tủ kính để thấy màu xanh đổi theo ánh đèn.",
        image: photo + "hope-diamond.webp",
        alt: "Kim cương Hope trong khung kim cương trắng trên giá trưng bày",
      },
      {
        name: "The Nation’s T. rex",
        year: "Khoảng 66 triệu năm trước",
        place: "Tầng 1 · Sảnh hóa thạch Deep Time",
        text: "Bộ xương được dựng ngay lúc khủng long bạo chúa cúi xuống con mồi ba sừng. Nhìn hàm răng ở ngang tầm mắt.",
        image: photo + "nations-trex.webp",
        alt: "Bộ xương T. rex cúi xuống con Triceratops",
        model: "trex",
      },
      {
        name: "Voi châu Phi ở sảnh mái vòm",
        year: "Từ 1959",
        place: "Tầng 1 · Rotunda",
        text: "Điểm hẹn quen thuộc nhất của bảo tàng. Từ ban công tầng 2, bạn nhìn được trọn con voi.",
        image: "/museum-elephant.webp",
        alt: "Tiêu bản voi châu Phi giữa sảnh mái vòm",
        model: "elephant",
      },
    ],
    routes: [
      {
        minutes: 60,
        title: "Những điểm không thể bỏ lỡ",
        stops: [
          "Chào chú voi ở sảnh mái vòm",
          "Xem T. rex trong sảnh Deep Time",
          "Lên tầng 2 ngắm kim cương Hope",
        ],
      },
      {
        minutes: 120,
        title: "Thêm đại dương và con người",
        stops: [
          "Bắt đầu từ sảnh mái vòm",
          "Đi trọn dòng thời gian Deep Time",
          "Sang Ocean Hall ở cùng tầng",
          "Ghé phòng Nguồn gốc loài người",
          "Kết thúc với đá quý ở tầng 2",
        ],
      },
    ],
    tips: [
      {
        title: "Giờ vắng",
        text: "Đến lúc mở cửa hoặc sau 15 giờ ngày thường. Cuối tuần và kỳ nghỉ xuân rất đông.",
      },
      {
        title: "Cửa vào",
        text: "Cửa Madison Dr. nhìn ra National Mall. Cửa Constitution Ave. ở phía đối diện thường tiện hơn khi đi Metro.",
      },
      { title: "Túi và ảnh", text: `${BAGS} ${PHOTOS}` },
    ],
    access: [
      "Cửa Constitution Ave. có lối vào không bậc thang.",
      "Thang máy nối các tầng trưng bày.",
      WHEELCHAIRS,
    ],
    metro: {
      station: "Federal Triangle hoặc Smithsonian",
      text: "Từ Federal Triangle đi về phía Constitution Ave. Từ Smithsonian, dùng lối ra The Mall.",
    },
  },
  "hang-khong-vu-tru": {
    highlights: [
      {
        name: "Wright Flyer",
        year: "1903",
        place: "Phòng The Wright Brothers",
        text: "Chiếc máy bay thật đã cất cánh tại Kill Devil Hills. Tìm chỗ phi công nằm sấp ở cánh dưới.",
        image: photo + "wright-flyer.webp",
        alt: "Máy bay Wright Flyer hai tầng cánh treo trong bảo tàng",
        model: "wright",
      },
      {
        name: "Khoang chỉ huy Columbia",
        year: "1969",
        place: "Phòng Destination Moon",
        text: "Phần duy nhất của tàu Apollo 11 trở về Trái Đất. Vệt cháy trên vỏ là dấu vết của lúc vào lại khí quyển.",
        image: photo + "columbia.webp",
        alt: "Khoang chỉ huy Columbia hình nón với lớp vỏ cháy sém",
        model: "columbia",
      },
      {
        name: "Spirit of St. Louis",
        year: "1927",
        place: "Sảnh Milestones of Flight",
        text: "Charles Lindbergh bay một mình từ New York tới Paris trong chiếc máy bay này. Phía trước buồng lái là bình xăng, không có kính chắn gió.",
        image: photo + "spirit-st-louis.webp",
        alt: "Máy bay Spirit of St. Louis màu bạc treo trong sảnh",
      },
    ],
    routes: [
      {
        minutes: 60,
        title: "Từ chuyến bay đầu tiên tới Mặt Trăng",
        stops: [
          "Ngước nhìn những chiếc máy bay ở sảnh chính",
          "Gặp Wright Flyer",
          "Đứng trước khoang Columbia",
        ],
      },
      {
        minutes: 120,
        title: "Đi chậm qua lịch sử bay",
        stops: [
          "Bắt đầu ở sảnh chính",
          "Phòng anh em Wright",
          "Theo hành trình Apollo ở Destination Moon",
          "Ghé các phòng về hành tinh và khám phá không gian",
          "Dành 20 phút cho một phòng mới mở lại",
        ],
      },
    ],
    tips: [
      {
        title: "Vé theo giờ",
        text: "Mọi khách, kể cả trẻ em, cần vé miễn phí theo khung giờ. Nếu hết vé, thử vé trong ngày mở lúc 8:30 sáng trên trang chính thức.",
      },
      {
        title: "Phòng đang mở",
        text: "Bảo tàng vừa kết thúc giai đoạn cải tạo nhiều năm. Xem sơ đồ mới nhất trước khi đi, vì vị trí hiện vật đã thay đổi.",
      },
      { title: "Túi và ảnh", text: `${BAGS} ${PHOTOS}` },
    ],
    access: [
      "Lối vào cho khách có ghi trên vé; nhân viên sẽ hướng dẫn lối không bậc thang.",
      "Thang máy nối các tầng trưng bày.",
      WHEELCHAIRS,
    ],
    metro: {
      station: "L’Enfant Plaza",
      text: "Dùng lối ra Maryland Ave. và 7th St., rồi đi bộ lên phía National Mall.",
    },
  },
  "lich-su-hoa-ky": {
    highlights: [
      {
        name: "The Star-Spangled Banner",
        year: "1814",
        place: "Tầng 2 · Phòng lá cờ",
        text: "Lá cờ tung bay trên pháo đài McHenry và gợi cảm hứng cho quốc ca Hoa Kỳ. Chờ một phút cho mắt quen với bóng tối.",
        image: photo + "star-spangled-banner.webp",
        alt: "Lá cờ Star-Spangled Banner treo đứng, ảnh chụp khoảng năm 1964",
      },
      {
        name: "Đôi giày đỏ của Dorothy",
        year: "1939",
        place: "Triển lãm Entertainment Nation",
        text: "Judy Garland mang đôi giày này trong Phù thủy xứ Oz. Nhìn gần sẽ thấy hàng nghìn hạt sequin đỏ.",
        image: photo + "ruby-slippers.webp",
        alt: "Đôi giày đỏ đính sequin trong tủ kính",
      },
      {
        name: "Bàn viết của Thomas Jefferson",
        year: "1776",
        place: "Có trong phòng 3D của Sota",
        text: "Bản thảo Tuyên ngôn Độc lập được viết trên chiếc bàn gấp nhỏ này. Mở thử ngăn kéo trong mô hình 3D trước khi đến.",
        image: "/tour-3d/american-history/jefferson-desk.webp",
        alt: "Bản quét 3D chiếc bàn viết gấp bằng gỗ gụ",
        model: "jefferson-desk",
      },
    ],
    routes: [
      {
        minutes: 60,
        title: "Ba câu chuyện nước Mỹ",
        stops: [
          "Lên tầng 2 xem lá cờ 1814",
          "Dừng ở quầy ăn Greensboro tại Unity Square",
          "Tìm đôi giày đỏ ở Entertainment Nation",
        ],
      },
      {
        minutes: 120,
        title: "Thêm phát minh và đời sống",
        stops: [
          "Lá cờ Star-Spangled Banner",
          "Quầy ăn Greensboro và câu chuyện năm 1960",
          "Triển lãm Entertainment Nation",
          "Các phòng về giao thông và phát minh ở tầng 1",
          "Nghỉ ở quán cà phê tầng 1",
        ],
      },
    ],
    tips: [
      { title: "Giờ vắng", text: "Xem lá cờ ngay khi vào cửa, trước lúc các đoàn học sinh đến." },
      {
        title: "Phòng tối",
        text: "Phòng lá cờ giữ ánh sáng rất thấp và không cho chụp ảnh để bảo vệ sợi vải.",
      },
      {
        title: "Ăn uống",
        text: "Có quán cà phê và cửa hàng chính ở tầng 1. Không mang đồ ăn vào phòng trưng bày.",
      },
      { title: "Túi", text: BAGS },
    ],
    access: [
      "Cả hai cửa Constitution Ave. và Madison Dr. đều có lối tiếp cận.",
      "Thang máy nối các tầng trưng bày.",
      WHEELCHAIRS,
    ],
    metro: {
      station: "Federal Triangle",
      text: "Ga gần nhất, cách bảo tàng vài phút đi bộ theo 12th St.",
    },
  },
  "phong-tranh-chan-dung": {
    highlights: [
      {
        name: "George Washington (Lansdowne)",
        year: "1796",
        place: "Tầng 2 · America’s Presidents",
        text: "Gilbert Stuart vẽ Washington đứng toàn thân, tay phải đưa ra như đang nói. Tìm cầu vồng nhỏ ở góc trên.",
        image: photo + "lansdowne.webp",
        alt: "Tranh toàn thân George Washington của Gilbert Stuart",
      },
      {
        name: "Lincoln và tấm kính nứt",
        year: "1865",
        place: "Bộ sưu tập ảnh · không trưng bày thường xuyên",
        text: "Alexander Gardner chụp Lincoln vài tuần trước khi ông bị ám sát. Tấm kính âm bản nứt ngang trán, và chỉ một bản in được giữ lại.",
        image: photo + "lincoln-cracked-plate.webp",
        alt: "Ảnh chân dung Abraham Lincoln với vết nứt ngang phía trên đầu",
      },
      {
        name: "Sân trong Kogod",
        year: "2007",
        place: "Tầng 1 · Sân trong",
        text: "Mái kính uốn lượn của Foster + Partners che khoảng sân giữa tòa nhà thế kỷ XIX. Chỗ nghỉ chân đẹp nhất trong khu.",
        image: "/museum-photos/portrait.webp",
        alt: "Sân trong Kogod dưới mái kính uốn lượn",
      },
    ],
    routes: [
      {
        minutes: 60,
        title: "Những gương mặt quyền lực",
        stops: [
          "Đi qua phòng America’s Presidents ở tầng 2",
          "Dừng trước bức Lansdowne",
          "Nghỉ dưới mái kính Kogod",
        ],
      },
      {
        minutes: 120,
        title: "Đi hết ba tầng",
        stops: [
          "Bắt đầu với các tổng thống ở tầng 2",
          "Lên Great Hall ở tầng 3",
          "Xem chân dung người nổi tiếng thế kỷ XX",
          "Sang Bảo tàng Mỹ thuật Hoa Kỳ trong cùng tòa nhà",
          "Kết thúc ở sân Kogod",
        ],
      },
    ],
    tips: [
      {
        title: "Giờ mở cửa muộn",
        text: "Mở từ 11:30 đến 19:00. Hợp làm điểm cuối trong ngày, khi các bảo tàng trên Mall đã đóng cửa.",
      },
      {
        title: "Hai bảo tàng, một tòa nhà",
        text: "Bảo tàng Mỹ thuật Hoa Kỳ nằm cùng tòa nhà. Bạn đi qua lại tự do, không cần vé.",
      },
      { title: "Túi và ảnh", text: `${BAGS} ${PHOTOS}` },
    ],
    access: [
      "Cửa G St. có đường dốc và là lối vào không bậc thang.",
      "Thang máy nối ba tầng trưng bày.",
      WHEELCHAIRS,
    ],
    metro: {
      station: "Gallery Place–Chinatown",
      text: "Dùng lối ra 9th St.; bảo tàng ở ngay gần đó.",
    },
  },
  hirshhorn: {
    highlights: [
      {
        name: "Tòa nhà hình trụ",
        year: "1974",
        place: "Quảng trường quanh bảo tàng",
        text: "Gordon Bunshaft nâng cả vòng nhà lên bốn trụ lớn. Đứng ngay bên dưới rồi nhìn lên trước khi vào trong.",
        image: "/museum-photos/hirshhorn.webp",
        alt: "Tòa nhà hình trụ của Hirshhorn",
        model: "drum",
      },
      {
        name: "Sân trong và đài phun nước",
        year: "1974",
        place: "Giữa tòa nhà",
        text: "Từ cửa kính của các phòng trưng bày, bạn nhìn xuống sân tròn từ mọi phía. Mỗi tầng cho một góc khác.",
        image: photo + "hirshhorn-courtyard.webp",
        alt: "Sân trong hình tròn của Hirshhorn với đài phun nước",
        model: "courtyard",
      },
      {
        name: "Những người dân thành Calais",
        year: "Sáng tác 1884–1889",
        place: "Bộ sưu tập điêu khắc ngoài trời",
        text: "Auguste Rodin khắc sáu người chuẩn bị hy sinh để cứu thành phố. Đi vòng quanh: mỗi người mang một nỗi sợ khác nhau.",
        image: photo + "rodin.webp",
        alt: "Nhóm tượng đồng Những người dân thành Calais giữa vườn",
      },
    ],
    routes: [
      {
        minutes: 60,
        title: "Một vòng trong, một vòng ngoài",
        stops: [
          "Đi dưới vòng nhà ra đài phun nước",
          "Chọn một tầng và đi trọn vòng tròn",
          "Xuống Vườn điêu khắc phía National Mall",
        ],
      },
      {
        minutes: 120,
        title: "Xem chậm nghệ thuật hôm nay",
        stops: [
          "Sân trong và đài phun nước",
          "Triển lãm sắp đặt ở tầng dưới",
          "Đi trọn vòng các tầng trên",
          "Ra Vườn điêu khắc qua lối hầm",
          "Chọn một tác phẩm và ngồi lại mười phút",
        ],
      },
    ],
    tips: [
      {
        title: "Vườn đã mở lại",
        text: "Vườn điêu khắc mở lại ngày 31.10.2026 sau đợt cải tạo do Hiroshi Sugimoto thiết kế. Vị trí tác phẩm có thể khác ảnh cũ.",
      },
      {
        title: "Triển lãm thay đổi",
        text: "Phần lớn phòng trưng bày đổi theo mùa. Một số triển lãm cần vé riêng, hãy xem trang chính thức.",
      },
      { title: "Thứ Hai", text: "Bảo tàng mở từ 12:00, muộn hơn các ngày khác." },
      { title: "Túi", text: BAGS },
    ],
    access: [
      "Thang máy nối các tầng trưng bày.",
      "Hỏi nhân viên lối không bậc thang xuống Vườn điêu khắc.",
      WHEELCHAIRS,
    ],
    metro: {
      station: "L’Enfant Plaza",
      text: "Dùng lối ra Maryland Ave. và 7th St., rồi đi dọc 7th St. lên phía National Mall.",
    },
  },
  "nghe-thuat-chau-a": {
    highlights: [
      {
        name: "Phòng Chim Công",
        year: "1876–1877",
        place: "Tòa nhà Freer",
        text: "James McNeill Whistler phủ xanh và vàng cả phòng ăn để bày gốm sứ. Tìm hai con công đang đánh nhau: bức biếm họa người chủ nhà.",
        image: photo + "peacock-room.webp",
        alt: "Cánh cửa vẽ chim công bằng vàng trong Phòng Chim Công",
      },
      {
        name: "Thần Sấm của Hokusai",
        year: "1847",
        place: "Bộ sưu tập Freer · trưng bày luân phiên",
        text: "Hokusai vẽ bức này khi đã gần 90 tuổi. Nét mực văng ra như tiếng sấm trên giấy.",
        image: photo + "thunder-god.webp",
        alt: "Tranh cuộn vẽ Thần Sấm màu đỏ giữa mây đen",
      },
      {
        name: "Phật Vũ trụ",
        year: "550–577",
        place: "Bộ sưu tập Freer",
        text: "Tấm áo khắc cả một vũ trụ Phật giáo, nông đến mức dễ bỏ qua. Rê đèn trong phòng 3D để đọc trước.",
        image: "/tour-3d/asian-art/cosmic-buddha.webp",
        alt: "Bản quét 3D tượng Phật Vũ trụ bằng đá vôi",
        model: "cosmic-buddha",
      },
    ],
    routes: [
      {
        minutes: 60,
        title: "Từ Phòng Chim Công đến Phật giáo",
        stops: [
          "Vào thẳng Phòng Chim Công ở Freer",
          "Xem các phòng điêu khắc Phật giáo",
          "Tìm một món gốm bạn muốn mang về",
        ],
      },
      {
        minutes: 120,
        title: "Nối hai tòa nhà",
        stops: [
          "Phòng Chim Công",
          "Tranh cuộn và bình phong Nhật Bản",
          "Đồ đồng và ngọc Trung Hoa",
          "Qua lối nối dưới đất sang tòa Sackler",
          "Kết thúc ở một triển lãm đang diễn ra",
        ],
      },
    ],
    tips: [
      {
        title: "Giờ vắng",
        text: "Đây là một trong những nơi yên tĩnh nhất trên Mall, hợp để nghỉ giữa hai bảo tàng đông.",
      },
      {
        title: "Tranh luân phiên",
        text: "Tranh giấy và lụa nhạy sáng nên chỉ bày từng đợt. Xem trang chính thức nếu bạn đến vì một tác phẩm cụ thể.",
      },
      { title: "Túi và ảnh", text: `${BAGS} ${PHOTOS}` },
    ],
    access: [
      "Tòa Sackler (1050 Independence Ave. SW) có lối vào không bậc thang.",
      "Freer có cửa tiếp cận ở góc Independence Ave. và 12th St.",
      WHEELCHAIRS,
    ],
    metro: {
      station: "Smithsonian",
      text: "Lối ra ở góc 12th St. và Independence Ave. có thang máy, gần cả hai tòa nhà.",
    },
  },
}
