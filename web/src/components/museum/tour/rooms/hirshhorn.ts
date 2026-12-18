import { type TourObject, buildRoom } from "./shared"

const BUILDING = "Kiến trúc"
const STUDIO = "Xưởng thử nghiệm"
const PLACE = "Tòa nhà 1974"
const HANDS_ON = "Tự tay thử"

const objects: TourObject[] = [
  {
    id: "drum",
    name: "Tòa nhà hình trụ",
    year: "Mở cửa 1974",
    category: BUILDING,
    period: PLACE,
    keywords: "Gordon Bunshaft bê tông Hirshhorn kiến trúc National Mall",
    description:
      "Gordon Bunshaft đặt một hình trụ rỗng lên bốn trụ lớn, để sân bên dưới mở ra bốn phía. Kéo mặt trời đi hết một ngày, rồi tách các tầng để xem bên trong chiếc vòng.",
    facts: [
      { label: "Kiến trúc sư", value: "Gordon Bunshaft" },
      { label: "Đường kính", value: "70 m" },
      { label: "Chiều cao", value: "25 m, nâng 4,3 m" },
      { label: "Bề mặt", value: "Bê tông cốt liệu granite hồng" },
    ],
    question: ["Chấm đỏ cạnh tòa nhà là gì?", "Một người cao 1,7 m, đúng tỉ lệ với công trình."],
    study: "drum",
    viewingAngle: [0.62, 0.2, 1],
    closeness: 0.68,
    exposure: 0.68,
    hotspots: [
      {
        title: "Bốn trụ đỡ",
        text: "Cả vòng nhà được nâng khỏi mặt đất 4,3 m. Khách bước vào khoảng sân ngay bên dưới nó.",
        at: [18.6, 2.2, 22],
        from: [0.6, 0.15, 0.8],
      },
      {
        title: "Tường ngoài kín",
        text: "Nhìn từ phố, tòa nhà gần như không có cửa sổ. Ánh sáng dành cho phía trong.",
        at: [24.9, 14, 24.9],
        from: [0.7, 0.15, 0.7],
      },
      {
        title: "Sân tròn",
        text: "Khoảng trống rộng 35 m ở giữa kéo trời xuống tận đài phun nước.",
        at: [0, 22, -17],
        from: [0, 0.6, 1],
      },
    ],
    controls: [
      {
        kind: "range",
        id: "hour",
        label: "Giờ trong ngày",
        min: 7,
        max: 17,
        step: 0.25,
        value: 10,
        ends: ["Bình minh", "Hoàng hôn"],
      },
      {
        kind: "range",
        id: "lift",
        label: "Tách các tầng",
        min: 0,
        max: 100,
        step: 1,
        value: 0,
        ends: ["Khép", "Tách"],
      },
    ],
  },
  {
    id: "courtyard",
    name: "Sân trong và đài phun nước",
    year: "Mở cửa 1974",
    category: BUILDING,
    period: PLACE,
    keywords: "Hirshhorn fountain courtyard đài phun nước",
    description:
      "Đứng giữa sân, bạn được bao quanh bởi những khung cửa lặp lại. Ở đây một nửa vòng nhà được bỏ đi để bạn nhìn vào. Chỉnh cột nước và giờ trong ngày để tìm khoảnh khắc mình thích.",
    facts: [
      { label: "Đường kính sân", value: "35 m" },
      { label: "Đài phun", value: "Rộng 18 m" },
    ],
    question: [
      "Bóng nắng đi về phía nào trong ngày?",
      "Kéo thanh giờ từ sáng sang chiều. Bóng quét ngang mặt sân như kim đồng hồ.",
    ],
    study: "courtyard",
    viewingAngle: [0.35, 0.36, 1],
    closeness: 0.66,
    exposure: 0.7,
    hotspots: [
      {
        title: "Cột nước",
        text: "Trục đứng duy nhất giữa một không gian toàn đường cong.",
        at: [0, 9, 0],
        from: [0, 0.2, 1],
      },
      {
        title: "Khung bê tông",
        text: "Nhịp khung đều nhau lặp lại quanh sân và đổi sắc theo nắng.",
        at: [0, 15, -17],
        from: [0, 0.1, 1],
      },
    ],
    controls: [
      {
        kind: "range",
        id: "jet",
        label: "Độ cao cột nước",
        min: 2,
        max: 20,
        step: 0.5,
        value: 12,
        ends: ["Thấp", "Cao"],
      },
      {
        kind: "range",
        id: "hour",
        label: "Giờ trong ngày",
        min: 8,
        max: 16,
        step: 0.25,
        value: 11,
        ends: ["Sáng", "Chiều"],
      },
    ],
  },
  {
    id: "ring",
    name: "Đi trong một vòng tròn",
    year: "Gợi ý cách xem",
    category: BUILDING,
    period: PLACE,
    keywords: "Hirshhorn gallery hành lang vòng tròn sơ đồ",
    description:
      "Trong bảo tàng hình vòng, cứ đi tiếp là về chỗ cũ. Chọn lối đi sát cửa sổ hoặc lối giữa các phòng tranh, rồi dẫn người xem màu đỏ đi hết một vòng.",
    facts: [
      { label: "Một vòng phía trong", value: "Khoảng 140 m" },
      { label: "Một vòng phía ngoài", value: "Khoảng 190 m" },
      { label: "Lưu ý", value: "Vách và tác phẩm chỉ để minh họa" },
    ],
    question: [
      "Đi theo vòng tròn khác gì đi qua các phòng vuông?",
      "Bạn chỉ thấy một đoạn phía trước. Mỗi bước lộ ra thêm một chút, nên tác phẩm luôn đến bất ngờ.",
    ],
    study: "ring",
    viewingAngle: [0.3, 1, 0.9],
    closeness: 0.72,
    exposure: 0.72,
    controls: [
      {
        kind: "choice",
        id: "path",
        label: "Lối đi",
        value: "inner",
        options: [
          { id: "inner", label: "Sát cửa sổ" },
          { id: "outer", label: "Giữa các phòng tranh" },
        ],
      },
      {
        kind: "range",
        id: "walk",
        label: "Đi một vòng",
        min: 0,
        max: 100,
        step: 1,
        value: 0,
        ends: ["Bắt đầu", "Về chỗ cũ"],
      },
    ],
  },
  {
    id: "mobile",
    name: "Điêu khắc biết cân bằng",
    year: "Thử nghiệm",
    category: STUDIO,
    period: HANDS_ON,
    keywords: "mobile điêu khắc động kinetic cân bằng gió",
    description:
      "Điêu khắc động treo lơ lửng nhờ một quy tắc đơn giản: vật nặng ở gần điểm treo, vật nhẹ ở xa. Chạm vào một chiếc lá để đẩy nó, thổi thêm gió, hoặc làm nặng chiếc lá đầu tiên để phá thế cân bằng.",
    facts: [
      { label: "Quy tắc", value: "Khối lượng × khoảng cách bằng nhau ở hai bên" },
      { label: "Mô hình", value: "Sota dựng mới, không mô phỏng tác phẩm nào" },
    ],
    question: [
      "Điểm treo nằm ở đâu trên mỗi thanh?",
      "Lệch về phía nặng hơn. Nhờ vậy phần nhẹ hơn, ở xa hơn, vẫn giữ được thanh ngang.",
    ],
    study: "mobile",
    viewingAngle: [0.25, 0.08, 1],
    closeness: 0.9,
    exposure: 0.72,
    controls: [
      {
        kind: "range",
        id: "wind",
        label: "Gió",
        min: 0,
        max: 100,
        step: 1,
        value: 22,
        ends: ["Lặng", "Mạnh"],
      },
      {
        kind: "range",
        id: "weight",
        label: "Làm nặng chiếc lá đầu tiên",
        min: 0,
        max: 100,
        step: 1,
        value: 0,
        ends: ["Cân bằng", "Lệch"],
      },
    ],
    thread: {
      text: "Máy bay cũng là bài toán cân bằng trong không khí.",
      label: "Xem Wright Flyer",
      href: "/tham-quan/hang-khong-vu-tru#wright",
    },
  },
  {
    id: "matter",
    name: "Một khối, bốn chất liệu",
    year: "Thử nghiệm",
    category: STUDIO,
    period: HANDS_ON,
    keywords: "đồng thép đá cẩm thạch bê tông chất liệu điêu khắc",
    description:
      "Cùng một hình, nhưng đồng trông nặng, cẩm thạch trông mềm và thép gỉ trông cũ. Đổi chất liệu, đánh bóng bề mặt rồi xoay để xem ánh sáng kể câu chuyện khác đi thế nào.",
    facts: [
      { label: "Chất liệu", value: "Đồng, thép gỉ, cẩm thạch, bê tông" },
      { label: "Mô hình", value: "Sota dựng mới, không mô phỏng tác phẩm nào" },
    ],
    question: [
      "Chất liệu nào làm khối này trông nhẹ nhất?",
      "Thử cẩm thạch đánh bóng. Vệt sáng dài khiến mắt trượt đi và khối đá như mỏng lại.",
    ],
    study: "matter",
    viewingAngle: [0.5, 0.2, 1],
    exposure: 0.85,
    grounded: true,
    controls: [
      {
        kind: "choice",
        id: "matter",
        label: "Chất liệu",
        value: "bronze",
        options: [
          { id: "bronze", label: "Đồng" },
          { id: "steel", label: "Thép gỉ" },
          { id: "marble", label: "Cẩm thạch" },
          { id: "concrete", label: "Bê tông" },
        ],
      },
      {
        kind: "range",
        id: "polish",
        label: "Đánh bóng",
        min: 0,
        max: 100,
        step: 1,
        value: 45,
        ends: ["Thô", "Bóng"],
      },
    ],
    thread: {
      text: "Thợ đá thời Bắc Tề cũng chơi với độ nhẵn: chiếc bụng tròn sáng lên giữa những nếp cánh gồ ghề.",
      label: "Gặp quái thú có cánh",
      href: "/tham-quan/nghe-thuat-chau-a#winged-monster",
    },
  },
]

export const hirshhorn = buildRoom({
  folder: "hirshhorn",
  intro:
    "Kho 3D mở của Smithsonian hiện chưa có bản quét từ Hirshhorn, và nhiều tác phẩm ở đây còn bản quyền. Vì vậy phòng này mời bạn tự thử: kéo mặt trời qua tòa nhà, thổi gió vào điêu khắc, thay chất liệu cho một khối.",
  objects,
})
