import { type TourObject, buildRoom } from "./shared"

const MASK = "Khuôn lấy từ người thật"
const STATUE = "Tượng và phù điêu"
const EARLY = "Buổi đầu lập quốc"
const WAR = "Quanh Nội chiến"
const LATER = "Sau 1880"

const objects: TourObject[] = [
  {
    id: "washington-houdon",
    name: "George Washington của Houdon",
    year: "Khoảng 1786",
    category: STATUE,
    period: EARLY,
    keywords: "Jean-Antoine Houdon tổng thống thạch cao bust",
    description:
      "Năm 1785, Jean-Antoine Houdon từ Pháp sang Mount Vernon và ở lại hai tuần. Ông lấy khuôn mặt Washington khi còn sống, rồi dùng khuôn ấy làm nhiều tượng bán thân, trong đó có bức này.",
    facts: [
      { label: "Nghệ sĩ", value: "Jean-Antoine Houdon" },
      { label: "Chất liệu", value: "Thạch cao" },
      { label: "Cao cả đế", value: "55,9 cm" },
    ],
    question: [
      "Washington đang nhìn đi đâu?",
      "Không nhìn bạn. Đầu ông hơi quay sang bên và ánh mắt hướng ra xa, như đang cân nhắc một việc khác.",
    ],
    megabytes: 0.9,
    size: { width: 33.7, height: 55.9 },
    viewingAngle: [0.3, 0.06, 1],
    exposure: 0.62,
    grounded: true,
    hotspots: [
      {
        title: "Ánh mắt",
        text: "Houdon khoét sâu con ngươi để bóng đổ tạo ra cái nhìn. Bật ánh sáng xiên để thấy ánh mắt đổi theo đèn.",
        at: [4.9, 18.8, 7.4],
        from: [0.3, -0.05, 1],
      },
      {
        title: "Mái tóc",
        text: "Tóc buông về sau, không đội tóc giả theo nghi thức.",
        at: [-7.3, 15.3, 5.7],
        from: [-0.7, 0.05, 0.6],
      },
      {
        title: "Áo choàng",
        text: "Nếp áo gợi trang phục La Mã cổ, cách người thời ấy nói về đức hạnh của một nền cộng hòa.",
        at: [-1.6, -4.7, 3.6],
        from: [-0.19, 0.2, 1],
      },
    ],
    thread: {
      text: "Cùng thời lập quốc, Jefferson viết Tuyên ngôn Độc lập trên một chiếc bàn gấp.",
      label: "Mở chiếc bàn năm 1776",
      href: "/tham-quan/lich-su-hoa-ky#jefferson-desk",
    },
    scan: "george-washington:ff28cb3a-ad00-43b3-a928-fa61ab0a288f",
  },
  {
    id: "jackson",
    name: "Andrew Jackson cưỡi ngựa",
    year: "1855",
    category: STATUE,
    period: WAR,
    keywords: "Clark Mills tổng thống kẽm equestrian tượng ngựa",
    description:
      "Con ngựa đứng trên hai chân sau, còn Jackson nhấc mũ chào quân. Đây là phiên bản thu nhỏ bằng kẽm của nhóm tượng Clark Mills làm cho Washington. Bài toán khó nhất là giữ cả khối nặng thăng bằng trên hai vó.",
    facts: [
      { label: "Nghệ sĩ", value: "Theo Clark Mills" },
      { label: "Chất liệu", value: "Kẽm đúc" },
      { label: "Kích thước", value: "61 × 53,3 × 19,7 cm" },
    ],
    question: [
      "Trọng tâm của bức tượng nằm ở đâu?",
      "Ngay phía trên hai vó sau. Thân ngựa ngả về sau và chiếc đuôi nặng giúp cân với phần trước.",
    ],
    megabytes: 0.9,
    size: { width: 53.3, height: 61 },
    viewingAngle: [1, 0.12, 0.4],
    exposure: 1.25,
    grounded: true,
    hotspots: [
      {
        title: "Chiếc mũ",
        text: "Jackson nhấc mũ chào hàng quân.",
        at: [-4.1, 28, -1.6],
        from: [0.95, -0.2, 0.15],
      },
      {
        title: "Hai vó sau",
        text: "Toàn bộ sức nặng dồn xuống đây. Thợ đúc phải phân bố kim loại để tượng tự đứng.",
        at: [2.8, -15.2, -3.3],
        from: [0.91, 0.15, 0.37],
      },
      {
        title: "Đầu ngựa",
        text: "Dây cương căng và cổ gập lại: con ngựa bị ghìm ngay giữa cú chồm.",
        at: [3.8, 21.5, 8.2],
        from: [0.92, -0.1, 0.35],
      },
    ],
    scan: "andrew-jackson:80a9e13c-8e58-4b74-8482-63fd5ee197d8",
  },
  {
    id: "lincoln-1860",
    name: "Mặt nạ Lincoln, 1860",
    year: "1860",
    category: MASK,
    period: WAR,
    keywords: "Abraham Lincoln Leonard Volk life mask tổng thống",
    description:
      "Lincoln khi ấy 51 tuổi, chưa để râu và chưa là tổng thống. Ông không có thời gian ngồi mẫu, nên Leonard Volk xin lấy khuôn mặt bằng thạch cao. Lincoln ngồi yên hơn một giờ cho tới khi khuôn khô.",
    facts: [
      { label: "Nghệ sĩ", value: "Leonard Wells Volk" },
      { label: "Bản đúc", value: "1917, thạch cao" },
      { label: "Kích thước", value: "14,6 × 21,6 × 23,5 cm" },
    ],
    question: [
      "Hai nửa khuôn mặt có giống nhau không?",
      "Không hẳn. Quay sang trái rồi sang phải để so hai bên má và hốc mắt.",
    ],
    megabytes: 0.9,
    size: { width: 21.6, height: 23.5 },
    viewingAngle: [0.4, 0.04, 1],
    exposure: 0.66,
    partner: "lincoln-1865",
    hotspots: [
      {
        title: "Chờ thạch cao khô",
        text: "Hơn một giờ dưới lớp khuôn. Khi thấy bức tượng làm từ khuôn này, Lincoln thốt lên: “Đúng là con vật ấy rồi.”",
        at: [4.6, -4.2, 2.2],
        from: [0.62, -0.3, 0.59],
      },
      {
        title: "Chân dung từ người thật",
        text: "Ngoài ảnh chụp, đây là chân dung đầu tiên của Lincoln lấy trực tiếp từ người thật. Volk dùng lại khuôn này suốt 32 năm.",
        at: [-6.1, -1.4, 2.2],
        from: [-0.83, 0.02, 0.55],
      },
      {
        title: "Sống mũi",
        text: "Xoay chậm để xem hai nửa khuôn mặt lệch nhau ra sao.",
        at: [-0.1, 5.8, 4.7],
        from: [0, 0.1, 1],
      },
    ],
    thread: {
      text: "Trước khi vào Nhà Trắng, Lincoln từng có bằng sáng chế cho một cách nâng tàu mắc cạn.",
      label: "Xem mô hình sáng chế",
      href: "/tham-quan/lich-su-hoa-ky#lincoln-patent",
    },
    scan: "abraham-lincoln:2b4a081a-9ea1-4b0c-b1c3-6f5389da3244",
  },
  {
    id: "lincoln-hands",
    name: "Đôi tay của Lincoln",
    year: "1860",
    category: MASK,
    period: WAR,
    keywords: "Abraham Lincoln Leonard Volk life cast bàn tay",
    description:
      "Tháng 5.1860, ngay sau khi Lincoln được đề cử, Volk lấy khuôn đôi tay ông. Volk gợi ý ông cầm một vật gì đó. Lincoln ra nhà kho lấy một đoạn cán chổi, rồi gọt nhẵn đầu gỗ vì muốn nó trông cho tử tế.",
    facts: [
      { label: "Nghệ sĩ", value: "Leonard Wells Volk" },
      { label: "Bản đúc", value: "Khoảng 1917, thạch cao" },
      { label: "Tay phải", value: "8,9 × 12,7 × 15,2 cm" },
    ],
    question: [
      "Tay nào cầm đoạn cán chổi?",
      "Tay phải. Bạn sẽ thấy hai đầu gỗ ló ra ở hai bên nắm tay.",
    ],
    files: ["lincoln-hands-1", "lincoln-hands-2"],
    megabytes: 1.4,
    viewingAngle: [0, 0.5, 1],
    exposure: 0.66,
    hotspots: [
      {
        title: "Đoạn cán chổi",
        text: "“Tôi muốn nó trông cho đẹp”, Lincoln được kể là đã nói khi gọt nhẵn miếng gỗ.",
        at: [-7.4, 2.5, 5.8],
        from: [0.7, 0.4, 0.6],
      },
      {
        title: "Bàn tay phải",
        text: "Nắm chặt quanh miếng gỗ. Chưa đầy ba năm sau, bàn tay này ký Tuyên ngôn Giải phóng Nô lệ.",
        at: [-14.8, 3.2, 5.7],
        from: [-0.2, 0.5, 0.8],
      },
      {
        title: "Bàn tay trái",
        text: "Khép lại, không cầm gì. Đặt tay bạn bên màn hình để so thử.",
        at: [6, 2.6, 7.1],
        from: [0.12, 0.7, 0.7],
      },
    ],
    scan: "abraham-lincoln:d8c642d6-4ebc-11ea-b77f-2e728ce88125",
  },
  {
    id: "lincoln-1865",
    name: "Mặt nạ Lincoln, 1865",
    year: "1865",
    category: MASK,
    period: WAR,
    keywords: "Abraham Lincoln Clark Mills life mask tổng thống",
    description:
      "Ngày 11.2.1865, hai tháng trước khi bị ám sát, Lincoln để Clark Mills lấy khuôn mặt. Nhiều người tưởng đây là mặt nạ người đã khuất. Năm năm và một cuộc nội chiến nằm giữa hai khuôn mặt.",
    facts: [
      { label: "Nghệ sĩ", value: "Clark Mills" },
      { label: "Bản đúc", value: "Khoảng 1917, thạch cao" },
      { label: "Kích thước", value: "17,1 × 20,3 × 29,8 cm" },
    ],
    question: [
      "Đặt cạnh khuôn mặt năm 1860, điều gì đã đổi?",
      "Má hóp sâu, hốc mắt trũng và hàm có râu. Dùng nút “So với” bên dưới mô hình để xoay hai khuôn mặt cùng lúc.",
    ],
    megabytes: 0.9,
    size: { width: 20.3, height: 17.1 },
    viewingAngle: [0.8, 0.3, 1],
    exposure: 0.66,
    partner: "lincoln-1860",
    hotspots: [
      {
        title: "Gò má",
        text: "Từng nếp nhăn được ghi lại từ chính da mặt, không qua mắt hay tay của người vẽ.",
        at: [5.6, 3.1, 3.4],
        from: [0.8, 0.3, 0.5],
      },
      {
        title: "Bộ râu",
        text: "Mills bôi trơn râu trước khi đắp khuôn. Năm 1860, khuôn mặt này chưa có râu.",
        at: [5.6, -7.6, 9.8],
        from: [0.7, 0.2, 0.7],
      },
      {
        title: "Trán",
        text: "Dưới ánh sáng xiên, những rãnh ngang trên trán hiện rõ hơn hẳn.",
        at: [0, 5.8, 4.3],
        from: [0.01, 0.6, 0.8],
      },
    ],
    scan: "abraham-lincoln:c02c239d-5ebf-4a7a-a368-e2288bbf4b31",
  },
  {
    id: "garfield",
    name: "James Garfield",
    year: "Khoảng 1883–1887",
    category: STATUE,
    period: LATER,
    keywords: "John Quincy Adams Ward tổng thống đồng bronze",
    description:
      "Garfield chỉ làm tổng thống vài tháng trước khi bị bắn năm 1881. John Quincy Adams Ward, tác giả đài tưởng niệm Garfield ở Washington, tạc ông đứng thẳng, một tay giấu trong áo khoác.",
    facts: [
      { label: "Nghệ sĩ", value: "John Quincy Adams Ward" },
      { label: "Chất liệu", value: "Đồng" },
      { label: "Cao cả đế", value: "47,6 cm" },
    ],
    question: [
      "Tượng nhỏ giúp gì cho nghệ sĩ?",
      "Nó cho phép thử dáng đứng, nếp áo và cách ánh sáng chạy trên đồng ở kích thước cầm được.",
    ],
    megabytes: 0.8,
    size: { width: 14.6, height: 47.6 },
    viewingAngle: [0.35, 0.08, 1],
    exposure: 1.2,
    grounded: true,
    hotspots: [
      {
        title: "Bàn tay trong áo",
        text: "Cử chỉ trang trọng quen thuộc của chân dung thế kỷ XIX.",
        at: [-1.6, 12.2, 4.9],
        from: [0.1, 0.2, 1],
      },
      {
        title: "Khuôn mặt",
        text: "Cao chừng vài centimet nhưng vẫn đủ râu, nếp trán và hướng nhìn.",
        at: [0.1, 19.4, 1.5],
        from: [0.34, 0.05, 0.94],
      },
      {
        title: "Đế đồng liền khối",
        text: "Tượng và đế là một khối đồng duy nhất.",
        at: [0, -22.2, 7],
        from: [0, 0.2, 1],
      },
    ],
    scan: "james-garfield:d2887438-0f09-4e72-887d-0966ff177149",
  },
  {
    id: "roosevelt",
    name: "Theodore Roosevelt",
    year: "1906",
    category: STATUE,
    period: LATER,
    keywords: "Sally James Farnham phù điêu relief tổng thống",
    description:
      "Sally James Farnham tạc Roosevelt nhìn nghiêng khi ông đang ở Nhà Trắng. Trên tấm đồng dày vài centimet, cặp kính, ria mép và quai hàm vẫn nổi lên rõ ràng.",
    facts: [
      { label: "Nghệ sĩ", value: "Sally James Farnham" },
      { label: "Chất liệu", value: "Phù điêu đồng" },
      { label: "Kích thước", value: "52,7 × 53 × 6,4 cm" },
    ],
    question: [
      "Phù điêu này sâu bao nhiêu?",
      "Chỉ vài centimet. Bật ánh sáng xiên rồi xoay sang cạnh để thấy chiều sâu được nén lại ra sao.",
    ],
    megabytes: 0.8,
    size: { width: 53, height: 52.7 },
    viewingAngle: [-0.3, 0.06, 1],
    exposure: 1.2,
    hotspots: [
      {
        title: "Cặp kính",
        text: "Dấu hiệu nhận ra Roosevelt ngay lập tức, gợi lên chỉ bằng vài đường nổi.",
        at: [10.4, 8, 0.9],
        from: [0.2, 0, 1],
      },
      {
        title: "Mái tóc",
        text: "Nét miết còn tươi, như đất sét vừa rời tay.",
        at: [-1.9, 17.4, 2],
        from: [-0.1, 0.1, 1],
      },
      {
        title: "Dòng chữ ở góc",
        text: "Nét chữ nông gần như biến mất dưới ánh sáng thường. Thử ánh sáng xiên.",
        at: [-16.3, 21.3, -0.5],
        from: [0, 0, 1],
      },
    ],
    scan: "theodore-roosevelt:1788235b-d2bc-4287-8fb5-f2965a069fd9",
  },
  {
    id: "keller",
    name: "Helen Keller",
    year: "1916",
    category: MASK,
    period: LATER,
    keywords: "Onorio Ruotolo life mask mặt nạ khiếm thị khiếm thính",
    description:
      "Helen Keller mất thị giác và thính giác từ nhỏ, và nhận ra người khác bằng cách chạm lên mặt họ. Onorio Ruotolo lấy khuôn mặt bà năm 1916: một chân dung mà chính người mẫu có thể đọc bằng tay.",
    facts: [
      { label: "Nghệ sĩ", value: "Onorio Ruotolo" },
      { label: "Chất liệu", value: "Thạch cao và sơn" },
      { label: "Cao cả đế", value: "50,5 cm" },
    ],
    question: [
      "Vì sao mô hình này không có màu?",
      "Bản quét của Smithsonian chỉ lưu hình khối. Bạn đang xem đúng thứ mà đầu ngón tay sẽ cảm nhận.",
    ],
    megabytes: 0.6,
    size: { width: 21.9, height: 50.5 },
    viewingAngle: [-0.45, 0.04, 1],
    exposure: 0.66,
    hotspots: [
      {
        title: "Đôi mắt khép",
        text: "Mắt phải nhắm khi đắp khuôn. Nét mặt giãn ra, gần như đang lắng nghe.",
        at: [-5.9, 19.7, 10.5],
        from: [0, 0, 1],
      },
      {
        title: "Khuôn miệng",
        text: "Keller học nói bằng cách đặt tay lên môi và cổ họng người đối diện.",
        at: [-3.2, 13, 12.4],
        from: [-0.1, -0.1, 1],
      },
    ],
    thread: {
      text: "Chiếc khóa điện báo cũng biến lời nói thành nhịp gõ của đầu ngón tay.",
      label: "Xem khóa điện báo 1844",
      href: "/tham-quan/lich-su-hoa-ky#telegraph-key",
    },
    scan: "helen-adams-keller:d8c64ccc-4ebc-11ea-b77f-2e728ce88125",
  },
]

export const portrait = buildRoom({
  folder: "portrait",
  intro:
    "Tám chân dung không treo trên tường. Một nửa được lấy khuôn trực tiếp từ người thật, nên từng nếp da đều là dấu vết, không phải lời kể của người vẽ.",
  objects,
})
