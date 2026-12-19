import { type TourObject, buildRoom } from "./shared"

const EARLY = "Buổi đầu lập quốc"
const CENTURY = "Thế kỷ XIX"
const MODERN = "Thế kỷ XX"
const IDEAS = "Phát minh và công cụ"
const PEOPLE = "Con người và ký ức"

const objects: TourObject[] = [
  {
    id: "jefferson-desk",
    name: "Bàn viết của Thomas Jefferson",
    year: "1776",
    category: PEOPLE,
    period: EARLY,
    keywords: "Tuyên ngôn Độc lập Declaration of Independence writing desk",
    description:
      "Jefferson tự thiết kế chiếc bàn gỗ gụ gọn như một hộp sách và viết bản thảo Tuyên ngôn Độc lập trên đó. Mặt bàn gấp được dựng lên thành giá đọc, mở ra thành mặt viết, còn ngăn kéo có khóa giữ giấy, bút và lọ mực.",
    facts: [
      { label: "Chất liệu", value: "Gỗ gụ, viền gỗ sa tanh" },
      { label: "Đáy bàn", value: "Khoảng 25 × 36 cm" },
      { label: "Tặng lại cho cháu gái", value: "1825" },
    ],
    question: [
      "Vì sao mặt bàn lót nỉ xanh?",
      "Lớp len dày thấm bớt mực rơi. Ở tư thế mở hết, bàn có một mặt viết dốc phủ nỉ.",
    ],
    files: [
      "jefferson-desk-1",
      "jefferson-desk-2",
      "jefferson-desk-3",
      "jefferson-desk-4",
      "jefferson-desk-5",
    ],
    megabytes: 1.3,
    size: { width: 38, height: 17 },
    viewingAngle: [0.5, 0.52, 1.2],
    grounded: true,
    hotspots: [
      {
        title: "Tư thế đọc",
        text: "Tấm mặt bàn chống lên như giá sách. Jefferson muốn một chiếc bàn vừa đọc vừa viết đều thoải mái.",
        at: [-1, 9, 0],
        from: [-0.37, 0.93, 0],
      },
      {
        title: "Ngăn kéo có khóa",
        text: "Ngăn chứa lọ mực, cát thấm, giấy, bút lông và thư từ. Thử kéo thanh trượt bên dưới để mở.",
        at: [0, -0.5, 17.9],
        from: [0.3, 0.4, 0.86],
        part: 4,
      },
      {
        title: "Mẩu giấy của Jefferson",
        text: "Năm 1825, ông viết một ghi chú và gắn vào bàn trước khi tặng cháu gái Eleanora Randolph Coolidge nhân ngày cưới.",
        at: [7, 5, -1],
        from: [0.72, 0.7, 0.01],
      },
    ],
    controls: [
      {
        kind: "range",
        id: "drawer",
        label: "Mở ngăn kéo",
        min: 0,
        max: 100,
        step: 1,
        value: 0,
        ends: ["Đóng", "Mở"],
        move: { file: 4, offset: [0, 0, 12] },
      },
    ],
    thread: {
      text: "Cùng thời lập quốc, một nhà điêu khắc Pháp vượt Đại Tây Dương để lấy khuôn mặt của George Washington.",
      label: "Gặp George Washington",
      href: "/tham-quan/phong-tranh-chan-dung#washington-houdon",
    },
    scan: "portable-desk-thomas-jefferson:9a096c5a-4062-4c5d-87af-32eb717c6c3a",
  },
  {
    id: "deere-plow",
    name: "Lưỡi cày John Deere",
    year: "1838",
    category: IDEAS,
    period: CENTURY,
    keywords: "nông nghiệp plow thép prairie Illinois",
    description:
      "Đất đồng cỏ miền Trung Tây dính chặt vào những lưỡi cày cũ. Thợ rèn John Deere ghép lưỡi thép sắc với diệp cày bằng sắt rèn đánh bóng để đất tự trượt đi. Đây là một trong những chiếc cày đầu tiên ông làm ra.",
    facts: [
      { label: "Nơi làm", value: "Grand Detour, Illinois" },
      { label: "Chất liệu", value: "Gỗ, sắt rèn, thép" },
      { label: "Chiều dài", value: "123 cm" },
    ],
    question: [
      "Chiếc cày này thiếu bộ phận nào?",
      "Hai tay cầm. Cày nguyên bản có tay cầm gắn phía sau, nay đã mất.",
    ],
    megabytes: 0.9,
    size: { width: 123, height: 46 },
    viewingAngle: [-0.45, 0.35, 1],
    hotspots: [
      {
        title: "Lưỡi cày bằng thép",
        text: "Cạnh thép sắc và bền, cắt được lớp cỏ rễ dày của đồng cỏ.",
        at: [-7.9, -20.9, -8],
        from: [-0.11, 0.63, 0.77],
      },
      {
        title: "Diệp cày đánh bóng",
        text: "Mặt cong nhẵn lật đất sang bên. Độ bóng giữ cho đất dính không bám lại.",
        at: [-27, -12, 0],
        from: [0.74, 0.63, 0.23],
      },
      {
        title: "Chỗ của tay cầm",
        text: "Cày của Deere ban đầu có tay cầm để người nông dân giữ hướng.",
        at: [-40, 1.8, -2.3],
        from: [-0.36, 0.26, 0.9],
      },
      {
        title: "Con số của bảo tàng",
        text: "Công ty John Deere tặng chiếc cày năm 1938. Số đăng ký 148904 vẫn còn viết trên thân.",
        at: [-34, -3, 3],
        from: [-0.91, -0.36, -0.22],
      },
    ],
    scan: "john-deere-plow:d3ddac58-b467-40a4-93e6-8664b6a33997",
  },
  {
    id: "telegraph-key",
    name: "Khóa điện báo Morse–Vail",
    year: "1844",
    category: IDEAS,
    period: CENTURY,
    keywords: "Samuel Morse Alfred Vail telegraph điện tín",
    description:
      "Alfred Vail làm chiếc khóa này để cải tiến bộ phát của Samuel Morse. Người ta tin rằng nó thuộc tuyến điện báo đầu tiên nối Baltimore với Washington. Mỗi lần nhấn cần là một lần đóng mạch, và tin nhắn chạy đi nhanh hơn mọi con ngựa.",
    facts: [
      { label: "Người làm", value: "Alfred Vail" },
      { label: "Chất liệu", value: "Gỗ, đồng thau" },
      { label: "Chiều dài", value: "17,1 cm" },
    ],
    question: [
      "Điều gì giữ cho mạch điện luôn hở?",
      "Chiếc lò xo lá bên dưới đẩy cần lên. Chỉ khi ngón tay nhấn xuống, búa mới chạm đe.",
    ],
    megabytes: 0.7,
    size: { width: 17.1, height: 7.6 },
    viewingAngle: [0.55, 0.45, 1],
    grounded: true,
    hotspots: [
      {
        title: "Cần nhấn",
        text: "Người điện báo đặt ngón tay ở đây và gõ nhịp ngắn, nhịp dài.",
        at: [6, 2.1, 0.5],
        from: [0.1, 1, 0.3],
      },
      {
        title: "Búa",
        text: "Đầu chạm xuống đe khi cần được nhấn. Vít phía trên chỉnh khoảng cách.",
        at: [-2.8, 3.8, -0.4],
        from: [0, 0.9, 0.4],
      },
      {
        title: "Đe",
        text: "Miếng đồng thau nhận cú chạm và khép kín mạch điện.",
        at: [-2.8, -0.8, -0.5],
        from: [0.72, 0.03, -0.69],
      },
      {
        title: "Lò xo",
        text: "Nâng cần trở lại ngay sau mỗi nhịp gõ.",
        at: [0.6, -0.7, -0.2],
        from: [0.41, 0.36, 0.84],
      },
    ],
    thread: {
      text: "Hơn một thế kỷ sau, tín hiệu điện đi xa tới mức rời khỏi hệ Mặt Trời.",
      label: "Theo tín hiệu của Voyager",
      href: "/tham-quan/hang-khong-vu-tru#voyager",
    },
    scan: "morse-vail-telegraph-key:ed99f44d-3c60-4111-b666-e2908e1b64ef",
  },
  {
    id: "lincoln-patent",
    name: "Mô hình sáng chế của Abraham Lincoln",
    year: "1849",
    category: IDEAS,
    period: CENTURY,
    keywords: "tàu hơi nước patent bằng sáng chế steamboat",
    description:
      "Trước khi làm tổng thống, Lincoln nghĩ cách cứu những con tàu mắc cạn. Ông gắn các khoang phồng hai bên mạn, bơm khí vào để nâng tàu qua bãi nông. Ngày 22.5.1849, ông nhận bằng sáng chế cho ý tưởng này.",
    facts: [
      { label: "Ngày cấp bằng", value: "22.5.1849" },
      { label: "Chất liệu", value: "Gỗ, vải" },
      { label: "Kích thước", value: "66,7 × 24,8 × 12,1 cm" },
    ],
    question: [
      "Những cây cọc dọc thân tàu để làm gì?",
      "Chúng đẩy các khoang vải xuống nước khi cần nâng tàu và kéo lên khi tàu đã nổi.",
    ],
    megabytes: 1,
    size: { width: 66.7, height: 24.8 },
    viewingAngle: [1, 0.42, 0.62],
    grounded: true,
    hotspots: [
      {
        title: "Khoang nâng",
        text: "Dải vải gấp nếp dọc mạn tàu là các khoang phồng. Đầy khí, chúng nâng thân tàu lên khỏi bãi cạn.",
        at: [5.4, -4.8, 13.5],
        from: [0.85, 0.5, 0],
      },
      {
        title: "Cọc điều khiển",
        text: "Cọc dựng xuyên qua boong, nối với các khoang nâng bên dưới.",
        at: [4.8, 8, 21.4],
        from: [0.98, 0.1, -0.19],
      },
      {
        title: "Thân tàu",
        text: "Lincoln hiểu sông nước: thời trẻ ông từng đi thuyền chở hàng và thấy cảnh tàu mắc cạn.",
        at: [3.4, -4.7, -4.6],
        from: [1, 0.1, 0],
      },
    ],
    thread: {
      text: "Mười một năm sau, Lincoln ngồi yên cho một nhà điêu khắc đắp thạch cao lên mặt.",
      label: "Nhìn gương mặt năm 1860",
      href: "/tham-quan/phong-tranh-chan-dung#lincoln-1860",
    },
    scan: "abraham-lincolns-patent-model:9172faae-dbbe-424a-a9e7-56f4428a06dd",
  },
  {
    id: "fire-hat",
    name: "Mũ lính cứu hỏa Mechanic Engine Company",
    year: "1839–1859",
    category: PEOPLE,
    period: CENTURY,
    keywords: "Philadelphia fire hat tình nguyện",
    description:
      "Giữa đám cháy hỗn loạn, lính cứu hỏa tình nguyện ở Philadelphia nhận ra nhau nhờ chiếc mũ. Mũ nỉ ép vẽ tên đội, số hiệu và một người thợ rèn, đủ trang trọng để đội khi diễu hành.",
    facts: [
      { label: "Đội", value: "Mechanic Engine Co. số 26" },
      { label: "Thành lập", value: "1839, Philadelphia" },
      { label: "Chất liệu", value: "Nỉ ép, sơn vẽ tay" },
    ],
    question: [
      "Bạn tìm được bao nhiêu dấu hiệu nhận dạng?",
      "Tên đội ở mặt trước, số 26 trong ngôi sao phía sau và chữ viết tắt tên chủ nhân trên đỉnh mũ.",
    ],
    megabytes: 0.7,
    size: { width: 31.8, height: 17.1 },
    viewingAngle: [0.3, 0.28, 1],
    grounded: true,
    hotspots: [
      {
        title: "Người thợ rèn",
        text: "Hình vẽ lấy cảm hứng từ một người có thật: thợ rèn Pat Lyon nổi tiếng của Philadelphia.",
        at: [0, 6, 10],
        from: [0, 0, 1],
      },
      {
        title: "Tên đội",
        text: "Từ cuối thế kỷ XVIII, lính tình nguyện đã sơn tên đội lên mũ để dễ nhận ra nhau.",
        at: [7, 4, 6],
        from: [0.84, -0.07, 0.53],
      },
      {
        title: "Số 26",
        text: "Số càng nhỏ, đội thành lập càng sớm.",
        at: [0, -3, -10],
        from: [0, 0.08, -1],
      },
      {
        title: "Chữ viết tắt",
        text: "Tên chủ nhân được sơn trên đỉnh để mũ còn tìm được đường về sau đám cháy.",
        at: [0, 8, -1],
        from: [0, 1, 0.2],
      },
    ],
    scan: "mechanic-engine-company-fire-hat:17be92b7-269d-4a96-8bf7-2256338052c1",
  },
  {
    id: "dave-jar",
    name: "Chiếc chum của David Drake",
    year: "1862",
    category: PEOPLE,
    period: CENTURY,
    keywords: "Dave the Potter gốm Edgefield South Carolina nô lệ thơ",
    description:
      "David Drake là thợ gốm bị bắt làm nô lệ tại Nam Carolina. Nơi đó, người nô lệ bị cấm học chữ, nhưng ông vẫn ký tên và khắc thơ lên những chiếc chum khổng lồ của mình. Chiếc này mang câu thơ khắc cuối cùng còn được biết đến.",
    facts: [
      { label: "Ngày khắc", value: "3.5.1862" },
      { label: "Nơi làm", value: "Edgefield, Nam Carolina" },
      { label: "Kích thước", value: "Cao 52,1 cm · rộng 45,7 cm" },
    ],
    question: [
      "Bật ánh sáng xiên và rê đèn quanh vai chum. Bạn thấy gì?",
      "Nét chữ khắc vào đất ướt. Dưới ánh sáng thường chúng gần như chìm vào lớp men tro.",
    ],
    megabytes: 0.8,
    size: { width: 45.7, height: 52.1 },
    viewingAngle: [0.35, 0.4, 1],
    grounded: true,
    hotspots: [
      {
        title: "Câu thơ",
        text: "“I made this jar all of cross / If you don’t repent you will be lost”: “Chiếc chum này tôi làm với thập giá; nếu không sám hối, bạn sẽ lạc lối”.",
        at: [5, 21, -17],
        from: [0.16, 0.6, -0.79],
      },
      {
        title: "Chữ ký Dave",
        text: "Khoảng hai mươi tác phẩm còn lại có khắc thơ hai câu của ông, về gốm, tình yêu, tiền bạc và đức tin.",
        at: [3, 19, 20],
        from: [0.13, 0.67, 0.73],
      },
      {
        title: "Ghép từng đoạn",
        text: "Chum quá lớn để vuốt một lần. Nhìn kỹ sẽ thấy đường nối giữa các đoạn thân.",
        at: [17, -1, -12],
        from: [0.85, -0.05, -0.53],
      },
    ],
    thread: {
      text: "Cách nửa vòng Trái Đất, thợ gốm Cảnh Đức Trấn kể chuyện bằng nét cọ màu lam.",
      label: "Xem bình sứ men lam",
      href: "/tham-quan/nghe-thuat-chau-a#baluster-vase",
    },
    scan: "jar-made-dave:fc2bca6b-1f44-4d2c-a1b9-713a33ee0596",
  },
  {
    id: "cher-ami",
    name: "Cher Ami, chim bồ câu đưa thư",
    year: "1918",
    category: PEOPLE,
    period: MODERN,
    keywords: "Thế chiến thứ nhất World War I pigeon Lost Battalion",
    description:
      "Tháng 10.1918, một tiểu đoàn Mỹ bị bao vây và trúng pháo của chính quân mình. Họ thả Cher Ami mang theo lời cầu cứu. Chú chim về tới hậu phương dù bị thương nặng ở ngực và một chân.",
    facts: [
      { label: "Tên tiếng Pháp", value: "“Bạn thân mến”" },
      { label: "Vòng chân", value: "NURP 18 EAD 615" },
      { label: "Chiều cao cả đế", value: "24,1 cm" },
    ],
    question: [
      "Cher Ami là chim trống hay mái?",
      "Tài liệu cũ ghi mâu thuẫn suốt một thế kỷ. Năm 2021, xét nghiệm ADN của Smithsonian xác nhận đây là chim trống.",
    ],
    megabytes: 1,
    size: { width: 27.9, height: 24.1 },
    viewingAngle: [0.75, 0.16, 1],
    grounded: true,
    hotspots: [
      {
        title: "Vết thương ở ngực",
        text: "Một viên đạn hoặc mảnh pháo xuyên qua xương ức. Cher Ami mất ngày 13.6.1919.",
        at: [3, 6, 4],
        from: [0.8, 0.2, 0.6],
      },
      {
        title: "Chân phải",
        text: "Quân y phải cắt bỏ phần chân dưới bên phải sau chuyến bay.",
        at: [-2, -5, 1],
        from: [0.3, -0.1, 1],
      },
      {
        title: "Vòng nhận dạng",
        text: "Vòng nhôm ở chân trái ghi năm sinh 1918 và số hiệu 615.",
        at: [1, -8, 1],
        from: [0.94, 0.1, 0.35],
      },
    ],
    thread: {
      text: "Mười lăm năm trước chuyến bay của Cher Ami, con người mới lần đầu rời mặt đất bằng động cơ.",
      label: "Xem Wright Flyer",
      href: "/tham-quan/hang-khong-vu-tru#wright",
    },
    scan: "cher-ami:687b5a18-e20d-481c-bff3-698d506cd69b",
  },
  {
    id: "gottlieb-suitcase",
    name: "Vali của Camilla Gottlieb",
    year: "1946",
    category: PEOPLE,
    period: MODERN,
    keywords: "Holocaust Vienna New York di cư suitcase",
    description:
      "Camilla Gottlieb, một phụ nữ Do Thái ở Vienna, sống sót qua nạn diệt chủng. Tháng 6.1946, bà lên tàu SS Marine Perch tới New York với chiếc vali này để đoàn tụ với con gái.",
    facts: [
      { label: "Hành trình", value: "Vienna → New York" },
      { label: "Con tàu", value: "SS Marine Perch" },
      { label: "Chiều dài", value: "Khoảng 77 cm (đo từ bản quét)" },
    ],
    question: [
      "Tên bà xuất hiện ở bao nhiêu mặt?",
      "Bà viết tên lên khắp các mặt vali để chắc chắn nó tới đúng nơi. Xoay vali để đếm thử.",
    ],
    megabytes: 0.9,
    size: { width: 77, height: 40 },
    viewingAngle: [-0.4, 0.32, 1],
    grounded: true,
    hotspots: [
      {
        title: "Wien",
        text: "Tên tiếng Đức của Vienna, nơi Camilla sinh năm 1884 và sống phần lớn đời mình.",
        at: [-31, 9, 11],
        from: [0, -0.07, 1],
      },
      {
        title: "New York",
        text: "Điểm đến. Con gái bà đã sang Mỹ trước. Hạn ngạch nhập cư giữ bà ở lại châu Âu cho tới sau chiến tranh.",
        at: [-27, 5, 10],
        from: [0.04, -0.1, 0.98],
      },
      {
        title: "Tên trên cạnh vali",
        text: "Mỗi mặt đều có tên, phòng khi vali lạc trong hầm tàu.",
        at: [-38, 4, -4],
        from: [-1, 0.04, -0.07],
      },
    ],
    scan: "camilla-gottliebs-suitcase:0a0dc543-3c9b-421d-95fe-5f60f23addab",
  },
]

export const americanHistory = buildRoom({
  folder: "american-history",
  intro:
    "Tám đồ vật từng nằm trong tay người thật: để viết, cày, gõ, đội lên đầu hoặc mang theo khi phải ra đi. Mở ngăn kéo, rê đèn và đọc những gì họ để lại trên bề mặt.",
  objects,
})
