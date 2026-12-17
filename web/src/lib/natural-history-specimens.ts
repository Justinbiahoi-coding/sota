export type Era = "paleozoic" | "creta" | "pleistocene" | "recent"
export type Category =
  | "khung-long"
  | "co-sinh-vat"
  | "thu-tien-su"
  | "dong-vat-song"
  | "san-ho"
  | "dia-chat"
  | "thuc-vat"
  | "khao-co"

export interface Trait {
  icon: "ruler" | "speed" | "fish" | "globe" | "weight" | "depth"
  label: string
  value: string
}

export interface NHSpecimen {
  id: string
  name: string
  nameVi: string
  latin: string
  family: string
  era: Era
  eraLabel: string
  eraRange: string
  category: Category
  sketchfabUid: string
  image: string
  tags: string[]
  description: string
  traits: Trait[]
  habitat: string
  caption: string
  closeup: { text: string; lensPosition: string }
  featured: { title: string; text: string }
}

const specimenRecords: Omit<NHSpecimen, "image">[] = [
  // ── KHỦNG LONG & HÓA THẠCH ──────────────────────────────────────────────────
  {
    id: "trex",
    name: "Wankel T. Rex",
    nameVi: "Khủng long bạo chúa",
    latin: "Tyrannosaurus rex",
    family: "TYRANNOSAURIDAE",
    era: "creta",
    eraLabel: "c. 66 triệu năm trước",
    eraRange: "Creta muộn",
    category: "khung-long",
    sketchfabUid: "62c596640dad4f15b36e751225bf6fca",
    tags: ["Theropoda", "Đỉnh sinh thái", "Hoàn chỉnh nhất"],
    description:
      "Tiêu bản hoàn chỉnh nhất của loài T. rex từng được tìm thấy, khai quật tại Montana năm 1988 bởi Kathy Wankel. Với hộp sọ dài 1,5 m và hàm răng sắc bén như dao găm, đây là loài săn mồi thống trị hệ sinh thái Creta muộn Bắc Mỹ.",
    traits: [
      { icon: "ruler", label: "Chiều dài", value: "12,3 m" },
      { icon: "weight", label: "Khối lượng", value: "8–14 tấn" },
      { icon: "fish", label: "Thức ăn", value: "Khủng long lớn, xác chết" },
      { icon: "globe", label: "Địa điểm", value: "Tây Bắc Mỹ" },
    ],
    habitat: "Đồng bằng ngập lụt ven sông, rừng thưa nhiệt đới ấm.",
    caption: "Vua của thế giới Creta — và thời gian cũng không xóa được dấu ấn đó.",
    closeup: {
      text: "Mỗi răng có kích thước bằng chuối cả cùi — và mọc lại mỗi lần rụng.",
      lensPosition: "55% 30%",
    },
    featured: {
      title: "Bạo chúa của kỷ Creta.",
      text: "Hộp sọ dài 1,5 m. Tiêu bản hoàn chỉnh nhất thế giới.",
    },
  },
  {
    id: "triceratops",
    name: "Triceratops horridus Skull",
    nameVi: "Hộp sọ Khủng long ba sừng",
    latin: "Triceratops horridus",
    family: "CERATOPSIDAE",
    era: "creta",
    eraLabel: "c. 68–66 triệu năm trước",
    eraRange: "Creta muộn",
    category: "khung-long",
    sketchfabUid: "e9c507f179ed4455aac3b208c9e6c973",
    tags: ["Ceratopsia", "Thực vật", "Có sừng"],
    description:
      "Hộp sọ Triceratops với ba chiếc sừng đặc trưng — hai sừng trán dài đến 1 m — dùng để phòng thủ và cạnh tranh giữa cá thể cùng loài. Cổ dù rộng được đặt ra nhiều giả thuyết về chức năng hiển thị và điều hoà thân nhiệt.",
    traits: [
      { icon: "ruler", label: "Chiều dài hộp sọ", value: "~2 m" },
      { icon: "ruler", label: "Chiều dài cơ thể", value: "8–9 m" },
      { icon: "fish", label: "Thức ăn", value: "Dương xỉ, cọ thấp" },
      { icon: "globe", label: "Địa điểm", value: "Tây Bắc Mỹ" },
    ],
    habitat: "Rừng thưa và đồng cỏ ven sông kỷ Creta.",
    caption: "Ba sừng và một cái nhìn — đủ để giữ kẻ thù đứng im.",
    closeup: {
      text: "Cổ dù tuy trông cứng nhắc nhưng thực ra gồm hàng chục tấm xương nhỏ hợp thành.",
      lensPosition: "40% 25%",
    },
    featured: {
      title: "Ba sừng, một ý chí.",
      text: "Đối thủ ngang ngửa của T. rex — không phải con mồi.",
    },
  },
  {
    id: "trex-triceratops-diorama",
    name: "T. rex & Triceratops",
    nameVi: "Diorama đối đầu",
    latin: "T. rex vs Triceratops horridus",
    family: "DIORAMA — CRETA MUỘN",
    era: "creta",
    eraLabel: "c. 66–68 triệu năm trước",
    eraRange: "Creta muộn",
    category: "khung-long",
    sketchfabUid: "e9fa58a7f25645db99b9519073c88b40",
    tags: ["Diorama", "Hai loài", "Khủng long nổi tiếng"],
    description:
      "Cảnh tái hiện cuộc chạm trán kinh điển cuối kỷ Creta — T. rex săn mồi đối mặt Triceratops phòng thủ, hai biểu tượng khủng long nổi tiếng nhất lịch sử cổ sinh vật học.",
    traits: [
      { icon: "ruler", label: "Hai loài", value: "T. rex + Triceratops" },
      { icon: "globe", label: "Thời đại", value: "66–68 triệu năm" },
      { icon: "fish", label: "Tương tác", value: "Săn mồi / Phòng thủ" },
      { icon: "globe", label: "Địa điểm", value: "Tây Bắc Mỹ" },
    ],
    habitat: "Đồng bằng và rừng ven sông cuối kỷ Creta Bắc Mỹ.",
    caption: "Khoảnh khắc 66 triệu năm trước — đóng băng mãi mãi.",
    closeup: {
      text: "Cả hai loài sống cùng thời điểm địa chất cuối kỷ Creta — cùng tuyệt chủng trong sự kiện K-Pg.",
      lensPosition: "50% 35%",
    },
    featured: {
      title: "Cuộc chạm trán huyền thoại.",
      text: "Hai biểu tượng. Một khoảnh khắc. Mãi mãi.",
    },
  },
  {
    id: "trex-skull-scale",
    name: "Hộp sọ T. rex (1:20)",
    nameVi: "Mô hình hộp sọ T. rex tỉ lệ 1:20",
    latin: "Tyrannosaurus rex",
    family: "TYRANNOSAURIDAE — MÔ HÌNH",
    era: "creta",
    eraLabel: "c. 66 triệu năm trước",
    eraRange: "Creta muộn",
    category: "khung-long",
    sketchfabUid: "250dc8f51ee444679ad7ba6c3010c7a7",
    tags: ["Mô hình 3D", "Tỉ lệ 1:20", "Giáo dục"],
    description:
      "Phiên bản thu nhỏ chính xác của hộp sọ Tyrannosaurus rex, scan 3D độ phân giải cao phục vụ nghiên cứu và giáo dục mà không cần tiếp cận mẫu vật gốc dễ vỡ.",
    traits: [
      { icon: "ruler", label: "Tỉ lệ", value: "1:20 bản gốc" },
      { icon: "ruler", label: "Hộp sọ gốc", value: "1,5 m" },
      { icon: "fish", label: "Phương pháp", value: "Scan 3D độ cao" },
      { icon: "globe", label: "Nguồn gốc", value: "NMNH Digitization" },
    ],
    habitat: "Tiêu bản nghiên cứu và trưng bày trong nhà.",
    caption: "Thu nhỏ — nhưng không một chi tiết nào bị bỏ qua.",
    closeup: {
      text: "Từng lỗ dây thần kinh, từng khớp xương đều được scan với độ chính xác dưới milimét.",
      lensPosition: "50% 30%",
    },
    featured: {
      title: "Chính xác từng milimét.",
      text: "Hộp sọ T. rex thu nhỏ — từ scan 3D bản gốc.",
    },
  },

  // ── SINH VẬT CỔ ĐẠI ─────────────────────────────────────────────────────────
  {
    id: "silurian-sea",
    name: "Diorama Biển Nông Kỷ Silur",
    nameVi: "Hệ sinh thái biển cổ đại",
    latin: "Silurian Shallow Sea Ecosystem",
    family: "DIORAMA PALEOZOIC",
    era: "paleozoic",
    eraLabel: "c. 443–419 triệu năm trước",
    eraRange: "Kỷ Silur",
    category: "co-sinh-vat",
    sketchfabUid: "8909d3307e9544e1ad0d0d9d1b97e1f7",
    tags: ["Hóa thạch biển", "Bọ ba thùy", "Kỷ Silur"],
    description:
      "Tái hiện hệ sinh thái biển nông kỷ Silur với san hô cổ, bọ ba thùy và các loài không xương sống biển — thời kỳ sự sống trên cạn vừa mới bắt đầu, đại dương đã phong phú đến kinh ngạc.",
    traits: [
      { icon: "ruler", label: "Thời đại", value: "443–419 triệu năm" },
      { icon: "depth", label: "Môi trường", value: "Biển nông ven rạn" },
      { icon: "fish", label: "Sinh vật", value: "Bọ ba thùy, san hô cổ" },
      { icon: "globe", label: "Phân bố", value: "Toàn cầu — đại dương cổ" },
    ],
    habitat: "Thềm biển nông ấm, nơi rạn san hô đầu tiên hình thành.",
    caption: "Trước khi có bước chân đầu tiên trên cạn — đại dương đã như thế này.",
    closeup: {
      text: "Bọ ba thùy có thị giác kép tinh vi — đôi mắt phức hợp bằng canxit tinh thể, nhìn được góc gần 360°.",
      lensPosition: "45% 40%",
    },
    featured: {
      title: "Thế giới trước khi có con người.",
      text: "443 triệu năm tuổi — và vẫn còn sống động.",
    },
  },
  {
    id: "eurypterid",
    name: "Diorama Bọ Cạp Biển",
    nameVi: "Eurypterid — Bọ cạp biển khổng lồ",
    latin: "Eurypterida sp.",
    family: "EURYPTERIDA",
    era: "paleozoic",
    eraLabel: "c. 460–250 triệu năm trước",
    eraRange: "Ordovic–Permi",
    category: "co-sinh-vat",
    sketchfabUid: "f24d3cc749674cffaaa25b79ffd87fb8",
    tags: ["Chân khớp cổ đại", "Khổng lồ", "Hóa thạch"],
    description:
      'Eurypterid — "bọ cạp biển" cổ đại, một trong những động vật chân khớp lớn nhất từng tồn tại, có loài dài tới 2,5 mét, thống trị các vùng biển cổ sinh từ Ordovic đến Permi.',
    traits: [
      { icon: "ruler", label: "Chiều dài lớn nhất", value: "~2,5 m" },
      { icon: "ruler", label: "Thời đại", value: "460–250 triệu năm" },
      { icon: "fish", label: "Thức ăn", value: "Cá, động vật nhỏ hơn" },
      { icon: "globe", label: "Môi trường", value: "Biển, cửa sông, nước ngọt" },
    ],
    habitat: "Biển nông, đầm phá và cửa sông kỷ Paleozoic.",
    caption: "2,5 mét chân khớp — và chúng bơi, không trườn.",
    closeup: {
      text: "Các phần phụ bơi phẳng như mái chèo cho thấy Eurypterid là tay bơi thành thạo, không phải sinh vật đáy.",
      lensPosition: "40% 35%",
    },
    featured: {
      title: "Chúa tể biển Paleozoic.",
      text: "2,5 m chân khớp. Thống trị 200 triệu năm.",
    },
  },

  // ── THÚ TIỀN SỬ ─────────────────────────────────────────────────────────────
  {
    id: "mammoth",
    name: "Woolly Mammoth",
    nameVi: "Voi ma mút lông mịn",
    latin: "Mammuthus primigenius",
    family: "ELEPHANTIDAE",
    era: "pleistocene",
    eraLabel: "c. 400.000–4.000 năm trước",
    eraRange: "Pleistocene–Holocene",
    category: "thu-tien-su",
    sketchfabUid: "229976b3db4646b39c44e57a7e3d8744",
    tags: ["Proboscidea", "Thảo nguyên", "Băng hà"],
    description:
      "Loài voi khổng lồ thích nghi hoàn hảo với khí hậu băng giá: lớp mỡ dày 10 cm, bộ lông dày 90 cm và ngà cong dài 4 m dùng để gạt tuyết tìm cỏ. Tuyệt chủng do biến đổi khí hậu và săn bắt của người tiền sử.",
    traits: [
      { icon: "ruler", label: "Chiều cao", value: "3,4 m (vai)" },
      { icon: "weight", label: "Khối lượng", value: "5–6 tấn" },
      { icon: "fish", label: "Thức ăn", value: "Cỏ, thực vật tundra" },
      { icon: "globe", label: "Phạm vi", value: "Á–Âu, Bắc Mỹ" },
    ],
    habitat: "Thảo nguyên mammoth — đồng cỏ lạnh rộng lớn ở Bắc bán cầu.",
    caption: "Hơi thở đông thành sương — và thế giới của chúng lạnh hơn ta nghĩ.",
    closeup: {
      text: "Mỗi sợi lông có lõi rỗng để giữ ấm — cấu trúc tương tự lông gấu Bắc cực ngày nay.",
      lensPosition: "50% 35%",
    },
    featured: {
      title: "Người khổng lồ của kỷ Băng hà.",
      text: "Lông dày, ngà cong và sức sống bền bỉ 400.000 năm.",
    },
  },
  {
    id: "sloth",
    name: "Giant Ground Sloth",
    nameVi: "Lười đất khổng lồ",
    latin: "Eremotherium laurillardi",
    family: "MEGATHERIIDAE",
    era: "pleistocene",
    eraLabel: "c. 5 triệu–10.000 năm trước",
    eraRange: "Pliocene–Pleistocene",
    category: "thu-tien-su",
    sketchfabUid: "216182910e0345d2a021d56787a63b96",
    tags: ["Xenarthra", "Thực vật", "Nam Mỹ"],
    description:
      "Với chiều cao đứng thẳng lên tới 6 m và khối lượng 5 tấn, Eremotherium là một trong những động vật trên cạn lớn nhất từng tồn tại. Móng vuốt khổng lồ dùng để kéo cành, không phải tấn công — loài này hoàn toàn ăn thực vật.",
    traits: [
      { icon: "ruler", label: "Chiều dài", value: "~6 m" },
      { icon: "weight", label: "Khối lượng", value: "3–5 tấn" },
      { icon: "fish", label: "Thức ăn", value: "Lá, cành, trái cây" },
      { icon: "globe", label: "Địa điểm", value: "Nam và Trung Mỹ" },
    ],
    habitat: "Rừng thưa và xavan nhiệt đới Tân Thế giới.",
    caption: "Chậm rãi, khổng lồ — và hoàn toàn không cần phải vội.",
    closeup: {
      text: "Móng vuốt dài 30 cm không thể duỗi thẳng — con vật đi trên mu bàn tay như tinh tinh.",
      lensPosition: "45% 40%",
    },
    featured: {
      title: "Người khổng lồ chậm chạp.",
      text: "6 m chiều cao, 5 tấn — và ăn chay hoàn toàn.",
    },
  },
  {
    id: "rufus",
    name: "Rufus the Columbian Mammoth",
    nameVi: "Ma mút Rufus",
    latin: "Mammuthus columbi",
    family: "ELEPHANTIDAE",
    era: "pleistocene",
    eraLabel: "c. 1 triệu–11.000 năm trước",
    eraRange: "Pleistocene",
    category: "thu-tien-su",
    sketchfabUid: "a36c8c4c7c764d858d558c8b5fc66eeb",
    tags: ["Proboscidea", "Đồng bằng", "Bắc Mỹ"],
    description:
      "Lớn hơn ma mút lông mịn và không có lớp lông dày, Mammuthus columbi thích nghi với đồng bằng ấm hơn của Bắc Mỹ. Tiêu bản Rufus được tìm thấy ở Hot Springs, South Dakota — nguyên vẹn đến mức còn giữ được nhiều xương nhỏ.",
    traits: [
      { icon: "ruler", label: "Chiều cao", value: "3,7–4 m (vai)" },
      { icon: "weight", label: "Khối lượng", value: "8–10 tấn" },
      { icon: "fish", label: "Thức ăn", value: "Cỏ, thực vật ôn đới" },
      { icon: "globe", label: "Phạm vi", value: "Bắc và Trung Mỹ" },
    ],
    habitat: "Đồng cỏ và thảo nguyên ôn đới Bắc Mỹ.",
    caption: "Từ đất sét triệu năm — Rufus trỗi dậy hoàn chỉnh.",
    closeup: {
      text: "Ngà xoắn dài đến 4,9 m — dài nhất ghi nhận được ở bất kỳ voi nào.",
      lensPosition: "35% 30%",
    },
    featured: {
      title: "Rufus — sống lại từ đất.",
      text: "10 tấn uy nghi. Tiêu bản hoàn chỉnh nhất của loài.",
    },
  },

  // ── ĐỘNG VẬT SỐNG ──────────────────────────────────────────────────────────
  {
    id: "elephant",
    name: "African Bush Elephant",
    nameVi: "Voi châu Phi Rotunda",
    latin: "Loxodonta africana",
    family: "ELEPHANTIDAE",
    era: "recent",
    eraLabel: "Hiện đại",
    eraRange: "Holocene–Nay",
    category: "dong-vat-song",
    sketchfabUid: "369fbb83c21f4aeb8358b8738cae460f",
    tags: ["Proboscidea", "Xã hội", "Nguy cấp"],
    description:
      "Tiêu bản trong Rotunda của bảo tàng là con voi đực châu Phi lớn nhất từng được đo đạc, cao 4,04 m tại vai. Voi châu Phi sống theo bầy gia đình do con cái dẫn đầu, với trí nhớ và khả năng giao tiếp phức tạp đáng kinh ngạc.",
    traits: [
      { icon: "ruler", label: "Chiều cao", value: "3–4 m (vai)" },
      { icon: "weight", label: "Khối lượng", value: "4–7 tấn" },
      { icon: "fish", label: "Thức ăn", value: "Cỏ, lá, trái cây, vỏ cây" },
      { icon: "globe", label: "Phạm vi", value: "Châu Phi hạ Sahara" },
    ],
    habitat: "Xavan, rừng thưa, và đồng bằng khô châu Phi.",
    caption: "4 mét hiên ngang — và vẫn còn đó để ta ngước nhìn.",
    closeup: {
      text: "Vành tai hình bản đồ châu Phi — mỗi đường gân là dấu hiệu tuổi và sức khoẻ.",
      lensPosition: "60% 20%",
    },
    featured: {
      title: "Người khổng lồ còn lại.",
      text: "Lớn nhất trên mặt đất — và đang cần được bảo vệ.",
    },
  },
  {
    id: "red-footed-tortoise",
    name: "Red-footed Tortoise",
    nameVi: "Rùa Cạn Chân Đỏ",
    latin: "Geochelone carbonaria",
    family: "TESTUDINIDAE",
    era: "recent",
    eraLabel: "Hiện đại",
    eraRange: "Holocene",
    category: "dong-vat-song",
    sketchfabUid: "0bc47e68d77243efa50a22b881970626",
    tags: ["Bò sát", "Nam Mỹ", "Mai hoa văn"],
    description:
      "Geochelone carbonaria — loài rùa cạn vùng Nam Mỹ với mai hoa văn đặc trưng và vảy chân màu đỏ cam, một trong những mẫu vật động vật học tiêu biểu của NMNH.",
    traits: [
      { icon: "ruler", label: "Kích thước mai", value: "30–40 cm" },
      { icon: "weight", label: "Tuổi thọ", value: "50–60 năm" },
      { icon: "fish", label: "Thức ăn", value: "Trái cây, nấm, xác chết nhỏ" },
      { icon: "globe", label: "Phạm vi", value: "Nam Mỹ nhiệt đới" },
    ],
    habitat: "Rừng thưa và xavan ẩm Trung–Nam Mỹ.",
    caption: "Vảy chân đỏ — dấu hiệu không nhầm được của tốc độ chậm và tuổi thọ cao.",
    closeup: {
      text: "Mỗi tấm mai là sự kết hợp hoàn hảo của xương sống, xương sườn và sừng — tất cả hợp nhất qua hàng triệu năm tiến hoá.",
      lensPosition: "50% 30%",
    },
    featured: {
      title: "Chậm mà chắc — 60 năm tuổi thọ.",
      text: "Mai hoa văn, vảy đỏ cam. Sống ở Nam Mỹ nhiệt đới.",
    },
  },
  {
    id: "lobster",
    name: "Long-legged Spiny Lobster",
    nameVi: "Tôm Hùm Gai Chân Dài",
    latin: "Panulirus longipes",
    family: "PALINURIDAE",
    era: "recent",
    eraLabel: "Hiện đại",
    eraRange: "Holocene",
    category: "dong-vat-song",
    sketchfabUid: "d7cc2b585ad943ef81274e014e6f745b",
    tags: ["Giáp xác", "Rạn san hô", "Ấn Độ–TBD"],
    description:
      "Panulirus longipes — loài tôm hùm gai Ấn Độ Dương–Thái Bình Dương, không có càng lớn như tôm hùm Đại Tây Dương nhưng bù lại bằng cặp râu dài và gai giáp cứng cáp.",
    traits: [
      { icon: "ruler", label: "Chiều dài", value: "25–30 cm" },
      { icon: "depth", label: "Độ sâu sống", value: "1–50 m" },
      { icon: "fish", label: "Thức ăn", value: "San hô, nhuyễn thể, động vật nhỏ" },
      { icon: "globe", label: "Phạm vi", value: "Ấn Độ–Thái Bình Dương" },
    ],
    habitat: "Rạn san hô nhiệt đới và vùng đá ngầm ven bờ.",
    caption: "Không có càng — nhưng râu dài hơn thân gấp đôi.",
    closeup: {
      text: "Gai trên giáp không phải để tấn công — mà để vướng vào hang đá khi bị kéo ra, không thể rút ra dễ dàng.",
      lensPosition: "40% 35%",
    },
    featured: {
      title: "Gai không càng — chiến thuật đơn giản nhất.",
      text: "Râu dài, gai cứng. Sống ở rạn san hô Ấn–Thái.",
    },
  },
  {
    id: "bignose-shark",
    name: "Bignose Shark",
    nameVi: "Cá Mập Mũi To",
    latin: "Carcharhinus altimus",
    family: "CARCHARHINIDAE",
    era: "recent",
    eraLabel: "Hiện đại",
    eraRange: "Holocene",
    category: "dong-vat-song",
    sketchfabUid: "2a21cb5975984e8c86e2d7fa0e7cc773",
    tags: ["Cá mập", "Biển sâu", "Ven thềm lục địa"],
    description:
      "Carcharhinus altimus sống ở vùng nước sâu ven thềm lục địa nhiệt đới, được nhận diện qua chiếc mũi to bản đặc trưng — một trong các mẫu cá mập nghiên cứu của NMNH.",
    traits: [
      { icon: "ruler", label: "Chiều dài", value: "2,8–3 m" },
      { icon: "depth", label: "Độ sâu sống", value: "25–430 m" },
      { icon: "fish", label: "Thức ăn", value: "Cá xương, mực, giáp xác" },
      { icon: "globe", label: "Phạm vi", value: "Nhiệt đới toàn cầu" },
    ],
    habitat: "Thềm lục địa nhiệt đới ở độ sâu trung bình.",
    caption: "Dưới thềm lục địa — ở tầng mà ánh sáng gần biến mất.",
    closeup: {
      text: "Chiếc mũi to giúp tăng diện tích cơ quan điện thụ Ampullae de Lorenzini — cảm nhận trường điện của con mồi trong bóng tối.",
      lensPosition: "30% 25%",
    },
    featured: {
      title: "Cá mập vùng nước sâu.",
      text: "Mũi to, giác quan nhạy — thống trị thềm lục địa.",
    },
  },

  // ── SAN HÔ & ĐẠI DƯƠNG ───────────────────────────────────────────────────────
  {
    id: "giant-clam",
    name: "Fluted Giant Clam",
    nameVi: "Sò Tai Tượng Có Vảy",
    latin: "Tridacna squamosa",
    family: "CARDIIDAE",
    era: "recent",
    eraLabel: "Hiện đại",
    eraRange: "Holocene",
    category: "san-ho",
    sketchfabUid: "4f08856d40e14a9780a7f7714a4ff5a7",
    tags: ["Nhuyễn thể", "Cộng sinh tảo", "Rạn san hô"],
    description:
      "Tridacna squamosa — một trong các loài sò tai tượng Ấn Độ Dương–Thái Bình Dương, có các vảy xoắn đặc trưng dọc theo mép vỏ, sống cộng sinh với tảo trong mô.",
    traits: [
      { icon: "ruler", label: "Kích thước vỏ", value: "20–30 cm" },
      { icon: "ruler", label: "Tuổi thọ", value: "đến 100 năm" },
      { icon: "fish", label: "Dinh dưỡng", value: "Tảo cộng sinh + lọc nước" },
      { icon: "globe", label: "Phạm vi", value: "Ấn Độ–Thái Bình Dương" },
    ],
    habitat: "Rạn san hô nhiệt đới, nước nông 0–20 m.",
    caption: "Vỏ nặng vài chục ký — và bên trong là cả một vũ trụ tảo cộng sinh.",
    closeup: {
      text: "Màu sắc rực rỡ của áo màng không phải của chính sò — đó là sắc tố của hàng triệu tảo Zooxanthellae cộng sinh trong mô.",
      lensPosition: "50% 30%",
    },
    featured: { title: "Vũ trụ nhỏ trong vỏ sò.", text: "100 năm tuổi thọ. Triệu tảo cộng sinh." },
  },
  {
    id: "seriatopora-hystrix",
    name: "Needle Coral",
    nameVi: "San Hô Gai Kim Seriatopora",
    latin: "Seriatopora hystrix",
    family: "POCILLOPORIDAE",
    era: "recent",
    eraLabel: "Hiện đại",
    eraRange: "Holocene",
    category: "san-ho",
    sketchfabUid: "b6be88ce19e14e5bb038918d111430d5",
    tags: ["San hô cành", "Rạn san hô", "Ấn–TBD"],
    description:
      "San hô cành mảnh với các nhánh gai nhọn đặc trưng, thường gặp ở vùng nước nông Ấn Độ Dương–Thái Bình Dương — một mẫu trong bộ sưu tập Động vật không xương sống NMNH.",
    traits: [
      { icon: "ruler", label: "Kích thước", value: "15–25 cm" },
      { icon: "depth", label: "Độ sâu", value: "1–30 m" },
      { icon: "fish", label: "Dinh dưỡng", value: "Tảo cộng sinh + phù du" },
      { icon: "globe", label: "Phạm vi", value: "Ấn Độ–Thái Bình Dương" },
    ],
    habitat: "Rạn san hô nông ấm vùng nhiệt đới Ấn–Thái.",
    caption: "Mảnh như gai kim — nhưng là nền tảng cho cả hệ sinh thái.",
    closeup: {
      text: "Mỗi nhánh nhỏ chứa hàng trăm polyp — những cá thể san hô cực nhỏ sống cộng đồng và xây nên toàn bộ cấu trúc.",
      lensPosition: "50% 35%",
    },
    featured: {
      title: "Gai kim, nền tảng vũ trụ.",
      text: "Mảnh nhưng quan trọng — xây nên hệ sinh thái rạn.",
    },
  },
  {
    id: "stylaster-sanguineus",
    name: "Red Stylaster",
    nameVi: "San Hô Lửa Đỏ Stylaster",
    latin: "Stylaster sanguineus",
    family: "STYLASTERIDAE",
    era: "recent",
    eraLabel: "Hiện đại",
    eraRange: "Holocene",
    category: "san-ho",
    sketchfabUid: "4f1ddd8352944d16bf3b821b3e71b473",
    tags: ["Thủy tức", "San hô sâu", "Màu đỏ rực"],
    description:
      "Một loài san hô thủy tức (hydrocoral) với sắc đỏ rực đặc trưng, thuộc chi Stylaster — nhóm san hô thường mọc ở các rạn sâu hơn so với san hô đá thông thường.",
    traits: [
      { icon: "ruler", label: "Kích thước", value: "10–20 cm" },
      { icon: "depth", label: "Độ sâu", value: "10–200 m" },
      { icon: "fish", label: "Loại", value: "Hydrozoa — thủy tức" },
      { icon: "globe", label: "Phạm vi", value: "Ấn Độ–Thái Bình Dương" },
    ],
    habitat: "Rạn san hô vùng sâu và vách đứng ngập nước.",
    caption: "Đỏ như lửa — và sống ở nơi ánh sáng gần như tắt.",
    closeup: {
      text: "Màu đỏ ở độ sâu trở nên vô hình — không có ánh sáng đỏ ở dưới sâu, nên sắc tố này thực ra là cách ẩn thân hoàn hảo.",
      lensPosition: "45% 30%",
    },
    featured: {
      title: "Lửa dưới đáy biển.",
      text: "Đỏ rực — và vô hình trong bóng tối đại dương.",
    },
  },
  {
    id: "goniastrea-favulus",
    name: "Brain Coral",
    nameVi: "San Hô Não Goniastrea",
    latin: "Goniastrea favulus",
    family: "MERULINIDAE",
    era: "recent",
    eraLabel: "Hiện đại",
    eraRange: "Holocene",
    category: "san-ho",
    sketchfabUid: "526ede8a83f943ee868d6991a6d5a533",
    tags: ["San hô não", "Dạng khối", "Mê cung"],
    description:
      "San hô dạng khối với các múi hình mê cung gợi nhớ cấu trúc não bộ — kiểu hình thái phổ biến giúp san hô não phân tán sóng và chống chịu dòng chảy mạnh.",
    traits: [
      { icon: "ruler", label: "Kích thước", value: "20–35 cm" },
      { icon: "depth", label: "Độ sâu", value: "1–25 m" },
      { icon: "fish", label: "Dinh dưỡng", value: "Tảo cộng sinh + phù du" },
      { icon: "globe", label: "Phạm vi", value: "Ấn Độ–Thái Bình Dương" },
    ],
    habitat: "Rạn san hô nông ven bờ, chịu được sóng mạnh.",
    caption: "Hình não — không phải ngẫu nhiên mà là kiến trúc tối ưu.",
    closeup: {
      text: "Các rãnh mê cung thực chất là các polyp xếp thành hàng dài liên tục — không phải các polyp riêng lẻ tròn như nhiều loài khác.",
      lensPosition: "50% 25%",
    },
    featured: {
      title: "Não của đại dương.",
      text: "Mê cung hóa vôi — kiến trúc chống sóng hoàn hảo.",
    },
  },
  {
    id: "stylaster-brochi",
    name: "Stylaster brochi",
    nameVi: "San Hô Lửa Stylaster brochi",
    latin: "Stylaster brochi",
    family: "STYLASTERIDAE",
    era: "recent",
    eraLabel: "Hiện đại",
    eraRange: "Holocene",
    category: "san-ho",
    sketchfabUid: "de7581ed8f664d35a1ee5bd94f518fe4",
    tags: ["Thủy tức", "Phân loại học", "NMNH"],
    description:
      "Một loài san hô thủy tức khác thuộc chi Stylaster, được thu thập và số hóa phục vụ nghiên cứu phân loại các quần thể san hô vùng biển sâu.",
    traits: [
      { icon: "ruler", label: "Kích thước", value: "10–18 cm" },
      { icon: "depth", label: "Độ sâu", value: "15–250 m" },
      { icon: "fish", label: "Loại", value: "Hydrozoa" },
      { icon: "globe", label: "Nguồn gốc mẫu", value: "Bộ sưu tập NMNH" },
    ],
    habitat: "Rạn vùng sâu và vách đứng dưới nước.",
    caption: "Mỗi nhánh nhỏ — một bộ hồ sơ phân loại học hoàn chỉnh.",
    closeup: {
      text: "Chi Stylaster gồm hơn 100 loài — và phân biệt chúng đòi hỏi kính hiển vi điện tử để xem cấu trúc lỗ polyp.",
      lensPosition: "45% 35%",
    },
    featured: {
      title: "Nghiên cứu từng nhánh nhỏ.",
      text: "Phân loại học biển sâu — số hóa để lưu giữ mãi mãi.",
    },
  },
  {
    id: "staghorn-coral",
    name: "Staghorn Coral",
    nameVi: "San Hô Gạc Nai",
    latin: "Acropora cervicornis",
    family: "ACROPORIDAE",
    era: "recent",
    eraLabel: "Hiện đại",
    eraRange: "Holocene",
    category: "san-ho",
    sketchfabUid: "addc8ad93ace4e999085d6f8151cd694",
    tags: ["Nguy cấp", "Caribê", "Xây rạn"],
    description:
      "Acropora cervicornis — san hô gạc nai, từng là loài xây rạn chủ lực vùng Caribê, nay thuộc nhóm nguy cấp do tẩy trắng và biến đổi khí hậu đe dọa các rạn san hô.",
    traits: [
      { icon: "ruler", label: "Kích thước", value: "30–50 cm" },
      { icon: "depth", label: "Độ sâu", value: "1–20 m" },
      { icon: "fish", label: "Tình trạng", value: "Nguy cấp (IUCN CR)" },
      { icon: "globe", label: "Phạm vi", value: "Caribê và Florida" },
    ],
    habitat: "Rạn san hô nông Caribê, nước trong và ấm.",
    caption: "Từng phủ kín Caribê — nay chỉ còn 3% diện tích ban đầu.",
    closeup: {
      text: "Tốc độ tăng trưởng có thể đến 10–20 cm/năm — nhanh nhất trong san hô — nhưng cũng là loài đầu tiên chết khi nhiệt độ nước tăng dù chỉ 1°C.",
      lensPosition: "40% 30%",
    },
    featured: {
      title: "Người xây rạn đang biến mất.",
      text: "Từng thống trị Caribê. Nay chỉ còn 3%.",
    },
  },
  {
    id: "pseudodiploria-strigosa",
    name: "Symmetrical Brain Coral",
    nameVi: "San Hô Não Rãnh Thẳng",
    latin: "Pseudodiploria strigosa",
    family: "MUSSIDAE",
    era: "recent",
    eraLabel: "Hiện đại",
    eraRange: "Holocene",
    category: "san-ho",
    sketchfabUid: "8db353e299634cf1bfeca6f6d112582d",
    tags: ["San hô não", "Caribê", "Hình học"],
    description:
      "Pseudodiploria strigosa — san hô não vùng Caribê với các rãnh gần như song song thẳng tắp, khác biệt với kiểu rãnh ngoằn ngoèo của các chi san hô não khác.",
    traits: [
      { icon: "ruler", label: "Kích thước", value: "25–40 cm" },
      { icon: "depth", label: "Độ sâu", value: "1–50 m" },
      { icon: "fish", label: "Đặc điểm", value: "Rãnh song song thẳng" },
      { icon: "globe", label: "Phạm vi", value: "Caribê và Đại Tây Dương" },
    ],
    habitat: "Rạn san hô vùng nhiệt đới Đại Tây Dương.",
    caption: "Rãnh song song — hình học hoàn hảo do triệu polyp tạo nên.",
    closeup: {
      text: "Các rãnh song song là kết quả tăng trưởng theo chiều ngang — polyp ở trung tâm phân chia và đẩy hàng xóm sang hai bên theo thứ tự.",
      lensPosition: "50% 30%",
    },
    featured: {
      title: "Hình học biển nhiệt đới.",
      text: "Rãnh song song — và mỗi rãnh là một polyp.",
    },
  },
  {
    id: "diploria-labyrinthiformis",
    name: "Grooved Brain Coral",
    nameVi: "San Hô Não Rãnh Mê Cung",
    latin: "Diploria labyrinthiformis",
    family: "MUSSIDAE",
    era: "recent",
    eraLabel: "Hiện đại",
    eraRange: "Holocene",
    category: "san-ho",
    sketchfabUid: "cbbf64f211f84a7cb62887fec11f54fe",
    tags: ["San hô não", "Mê cung", "Đại Tây Dương"],
    description:
      "Diploria labyrinthiformis có các rãnh uốn lượn sâu đặc trưng tạo hình mê cung trên bề mặt — một trong những loài san hô não dễ nhận diện nhất vùng Đại Tây Dương.",
    traits: [
      { icon: "ruler", label: "Kích thước", value: "25–40 cm" },
      { icon: "depth", label: "Độ sâu", value: "1–55 m" },
      { icon: "fish", label: "Đặc điểm", value: "Rãnh uốn mê cung" },
      { icon: "globe", label: "Phạm vi", value: "Caribê và Đại Tây Dương" },
    ],
    habitat: "Rạn san hô nhiệt đới Đại Tây Dương.",
    caption: "Labyrinthiformis — cái tên nói lên tất cả.",
    closeup: {
      text: "Các rãnh sâu và hẹp giúp tăng diện tích bề mặt lên gấp nhiều lần — nhiều polyp hơn, nhiều tảo cộng sinh hơn, nhiều năng lượng hơn.",
      lensPosition: "55% 30%",
    },
    featured: {
      title: "Mê cung hóa vôi.",
      text: "Rãnh sâu, uốn lượn — kiệt tác kiến trúc san hô.",
    },
  },
  {
    id: "astraea-favistella",
    name: "Astraea Coral",
    nameVi: "San Hô Astraea Đa Giác",
    latin: "Astraea (Fissicella) favistella",
    family: "TURBINIDAE",
    era: "recent",
    eraLabel: "Hiện đại",
    eraRange: "Holocene",
    category: "san-ho",
    sketchfabUid: "8a93b3e5d6014ee69da1970e296e847c",
    tags: ["San hô đá", "Đa giác đều", "Phân loại học"],
    description:
      "Một loài san hô dạng khối với các polyp xếp thành cụm đa giác đều đặn, góp phần vào bộ sưu tập phân loại san hô đá phong phú của NMNH.",
    traits: [
      { icon: "ruler", label: "Kích thước", value: "20–35 cm" },
      { icon: "depth", label: "Độ sâu", value: "1–30 m" },
      { icon: "fish", label: "Hình thái", value: "Polyp đa giác đều" },
      { icon: "globe", label: "Phạm vi", value: "Caribê và Đại Tây Dương" },
    ],
    habitat: "Rạn san hô nhiệt đới Đại Tây Dương.",
    caption: "Hình đa giác đều — tự nhiên chọn hình học hoàn hảo.",
    closeup: {
      text: "Cấu trúc vách ngăn giữa các polyp là đặc điểm phân loại quan trọng — số vách và hướng sắp xếp cho phép xác định loài.",
      lensPosition: "50% 35%",
    },
    featured: {
      title: "Đa giác tự nhiên.",
      text: "Mỗi ô là một polyp — xây nên cấu trúc hoàn hảo.",
    },
  },
  {
    id: "stylaster-alaskanus",
    name: "Alaskan Stylaster",
    nameVi: "San Hô Lửa Alaska Stylaster",
    latin: "Stylaster alaskanus",
    family: "STYLASTERIDAE",
    era: "recent",
    eraLabel: "Hiện đại",
    eraRange: "Holocene",
    category: "san-ho",
    sketchfabUid: "036e7dd516e348cc8ac5aa3f3933f11c",
    tags: ["Biển lạnh", "Alaska", "Thủy tức"],
    description:
      "Loài san hô thủy tức sống ở vùng biển lạnh Bắc Thái Bình Dương gần Alaska — minh chứng cho việc san hô không chỉ giới hạn ở vùng nhiệt đới ấm áp.",
    traits: [
      { icon: "ruler", label: "Kích thước", value: "10–15 cm" },
      { icon: "depth", label: "Độ sâu", value: "20–300 m" },
      { icon: "fish", label: "Môi trường", value: "Biển lạnh Bắc TBD" },
      { icon: "globe", label: "Phạm vi", value: "Alaska và Bắc Thái Bình Dương" },
    ],
    habitat: "Vùng biển lạnh và sâu ven bờ Alaska.",
    caption: "Không cần nắng nhiệt đới — san hô sống được cả ở Alaska.",
    closeup: {
      text: "Nhiệt độ dưới 5°C — Stylaster alaskanus tiến hoá để không cần tảo cộng sinh, thay vào đó lọc phù du từ nước lạnh.",
      lensPosition: "50% 30%",
    },
    featured: {
      title: "San hô vùng băng lạnh.",
      text: "Không nhiệt đới — nhưng vẫn là san hô thực thụ.",
    },
  },
  {
    id: "merulina-rigida",
    name: "Ruffled Coral",
    nameVi: "San Hô Phiến Gợn Sóng Merulina",
    latin: "Merulina rigida",
    family: "MERULINIDAE",
    era: "recent",
    eraLabel: "Hiện đại",
    eraRange: "Holocene",
    category: "san-ho",
    sketchfabUid: "a220ed5340024b14bb6b494cc49da2ee",
    tags: ["San hô phiến", "Gợn sóng", "Ấn–TBD"],
    description:
      "San hô dạng phiến gợn sóng, mọc lan rộng theo kiểu tấm xếp lớp — hình thái thích nghi để tối đa diện tích hấp thụ ánh sáng ở vùng rạn nông.",
    traits: [
      { icon: "ruler", label: "Kích thước", value: "20–30 cm" },
      { icon: "depth", label: "Độ sâu", value: "1–20 m" },
      { icon: "fish", label: "Hình thái", value: "Phiến gợn sóng" },
      { icon: "globe", label: "Phạm vi", value: "Ấn Độ–Thái Bình Dương" },
    ],
    habitat: "Rạn san hô nông ven bờ nhiệt đới.",
    caption: "Gợn sóng vĩnh cửu — đóng băng trong đá vôi.",
    closeup: {
      text: "Dạng phiến gợn sóng tăng diện tích bề mặt tổng thể lên 3–4 lần so với dạng khối cùng kích thước — tối ưu hóa quang hợp của tảo cộng sinh.",
      lensPosition: "45% 25%",
    },
    featured: { title: "Sóng đóng băng thành đá.", text: "Phiến gợn — tối ưu hấp thụ ánh sáng." },
  },
  {
    id: "millepora-alcicornis",
    name: "Branching Fire Coral",
    nameVi: "San Hô Lửa Gạc Nai",
    latin: "Millepora alcicornis",
    family: "MILLEPORIDAE",
    era: "recent",
    eraLabel: "Hiện đại",
    eraRange: "Holocene",
    category: "san-ho",
    sketchfabUid: "c423e8f191954fb08fd0ace0bf6ba5ef",
    tags: ["Thủy tức", "Châm rát", "Caribê"],
    description:
      "San hô lửa với tế bào châm mạnh có thể gây rát da khi chạm phải — thực chất thuộc nhóm thủy tức (hydrozoa) chứ không phải san hô đá thật sự.",
    traits: [
      { icon: "ruler", label: "Kích thước", value: "25–40 cm" },
      { icon: "depth", label: "Độ sâu", value: "1–40 m" },
      { icon: "fish", label: "Đặc điểm", value: "Tế bào châm độc" },
      { icon: "globe", label: "Phạm vi", value: "Caribê và Đại Tây Dương" },
    ],
    habitat: "Rạn san hô nhiệt đới, khu vực dòng chảy mạnh.",
    caption: "Trông như san hô — đốt như lửa. Đừng chạm tay.",
    closeup: {
      text: "Màu vàng-xanh đặc trưng của Millepora đến từ tảo cộng sinh, không phải sắc tố — khi san hô tẩy trắng, chúng mất màu hoàn toàn.",
      lensPosition: "40% 30%",
    },
    featured: {
      title: "San hô lửa — đừng chạm.",
      text: "Không phải san hô thật — nhưng đốt rát như lửa.",
    },
  },
  {
    id: "madrepora-cytherea",
    name: "Table Coral",
    nameVi: "San Hô Dĩa Madrepora",
    latin: "Madrepora cytherea",
    family: "OCULINIDAE",
    era: "recent",
    eraLabel: "Hiện đại",
    eraRange: "Holocene",
    category: "san-ho",
    sketchfabUid: "9ff5270cafce4ceab61ce84c41c26faa",
    tags: ["San hô cành", "Phân nhánh phức tạp", "Acropora họ hàng"],
    description:
      "Loài san hô cành mảnh phân nhánh phức tạp, một trong những mẫu vật minh họa sự đa dạng hình thái đáng kinh ngạc của bộ San hô cứng (Scleractinia).",
    traits: [
      { icon: "ruler", label: "Kích thước", value: "20–35 cm" },
      { icon: "depth", label: "Độ sâu", value: "5–50 m" },
      { icon: "fish", label: "Hình thái", value: "Phân nhánh phức tạp" },
      { icon: "globe", label: "Phạm vi", value: "Ấn Độ–Thái Bình Dương" },
    ],
    habitat: "Rạn san hô sâu hơn, nước trong.",
    caption: "Phân nhánh mãi — một cây không bao giờ ngừng tăng trưởng.",
    closeup: {
      text: "Bộ San hô cứng (Scleractinia) gồm hơn 1.500 loài — và Madrepora minh chứng cho sự đa dạng hình thái chỉ trong một chi.",
      lensPosition: "50% 35%",
    },
    featured: {
      title: "Nhánh mảnh, cấu trúc tinh tế.",
      text: "Minh chứng cho sự đa dạng san hô cứng.",
    },
  },
  {
    id: "psammocora-columna",
    name: "Column Coral",
    nameVi: "San Hô Cột Psammocora",
    latin: "Psammocora columna",
    family: "PSAMMOCORIDAE",
    era: "recent",
    eraLabel: "Hiện đại",
    eraRange: "Holocene",
    category: "san-ho",
    sketchfabUid: "a10e8a28063f4c2685a340a60f40e792",
    tags: ["San hô cột", "Chịu đục", "Đa năng"],
    description:
      "San hô dạng cột với bề mặt lấm tấm các polyp nhỏ li ti — một trong những chi san hô chịu đựng tốt điều kiện nước đục và trầm tích cao.",
    traits: [
      { icon: "ruler", label: "Kích thước", value: "15–25 cm" },
      { icon: "depth", label: "Độ sâu", value: "1–40 m" },
      { icon: "fish", label: "Đặc điểm", value: "Chịu nước đục, nhiều trầm tích" },
      { icon: "globe", label: "Phạm vi", value: "Ấn Độ–Thái Bình Dương" },
    ],
    habitat: "Vùng ven bờ có trầm tích và nước đục.",
    caption: "Sống được ở nơi nhiều san hô khác không chịu được.",
    closeup: {
      text: "Khả năng chịu trầm tích của Psammocora đến từ polyp có thể co lại và dùng lông roi để đẩy cát ra khỏi bề mặt.",
      lensPosition: "45% 30%",
    },
    featured: { title: "San hô kiên cường nhất.", text: "Nước đục, nhiều cát — vẫn sống được." },
  },
  {
    id: "leptoseris-gardineri",
    name: "Scroll Coral",
    nameVi: "San Hô Phiến Mỏng Leptoseris",
    latin: "Leptoseris gardineri",
    family: "AGARICIIDAE",
    era: "recent",
    eraLabel: "Hiện đại",
    eraRange: "Holocene",
    category: "san-ho",
    sketchfabUid: "fcb2217919ab47f7a57741e3ad2d60ba",
    tags: ["San hô phiến", "Biển sâu", "Ánh sáng yếu"],
    description:
      "San hô phiến mỏng thích nghi để sống ở độ sâu lớn hơn, nơi ánh sáng yếu — hình thái dẹt giúp tối ưu hóa diện tích quang hợp của tảo cộng sinh.",
    traits: [
      { icon: "ruler", label: "Kích thước", value: "20–30 cm" },
      { icon: "depth", label: "Độ sâu", value: "10–80 m" },
      { icon: "fish", label: "Hình thái", value: "Phiến mỏng dẹt" },
      { icon: "globe", label: "Phạm vi", value: "Ấn Độ–Thái Bình Dương" },
    ],
    habitat: "Rạn vùng sâu và vách đứng ngập nước.",
    caption: "Mỏng như tờ giấy — để không bỏ phí ánh sáng mờ nhạt dưới sâu.",
    closeup: {
      text: "Dưới 20–30 m, hầu hết ánh sáng đỏ bị nước hấp thụ — tảo Zooxanthellae trong Leptoseris tiến hoá để quang hợp hiệu quả hơn với ánh xanh yếu ớt.",
      lensPosition: "50% 30%",
    },
    featured: {
      title: "Phiến mỏng vùng sâu.",
      text: "Tối ưu cho ánh sáng yếu — mỏng để hấp thụ tối đa.",
    },
  },
  {
    id: "distichopora-violacea",
    name: "Purple Stylaster",
    nameVi: "San Hô Lửa Tím Distichopora",
    latin: "Distichopora violacea",
    family: "STYLASTERIDAE",
    era: "recent",
    eraLabel: "Hiện đại",
    eraRange: "Holocene",
    category: "san-ho",
    sketchfabUid: "01b8332d06eb4306b78bc85e66c108b2",
    tags: ["Màu tím", "Thủy tức", "Hiếm gặp"],
    description:
      "Một loài san hô thủy tức với sắc tím đặc trưng hiếm gặp, được các nhà sưu tầm đặc biệt chú ý vì màu sắc nổi bật giữa các rạn đá.",
    traits: [
      { icon: "ruler", label: "Kích thước", value: "10–18 cm" },
      { icon: "depth", label: "Độ sâu", value: "5–100 m" },
      { icon: "fish", label: "Màu sắc", value: "Tím đặc trưng" },
      { icon: "globe", label: "Phạm vi", value: "Ấn Độ–Thái Bình Dương" },
    ],
    habitat: "Vách đứng và hang rạn san hô.",
    caption: "Tím giữa đại dương xanh — bí ẩn từ cấu trúc sắc tố.",
    closeup: {
      text: "Màu tím của Distichopora đến từ sắc tố trong bộ khung canxit — không như đa số san hô lửa đỏ, màu tím này bền và không phai khi khô.",
      lensPosition: "45% 30%",
    },
    featured: {
      title: "Tím hiếm giữa đại dương.",
      text: "Sắc tố bền trong canxit — không phai theo thời gian.",
    },
  },
  {
    id: "meandrina-meandrites",
    name: "Maze Coral",
    nameVi: "San Hô Não Mê Cung Meandrina",
    latin: "Meandrina meandrites",
    family: "MEANDRINIDAE",
    era: "recent",
    eraLabel: "Hiện đại",
    eraRange: "Holocene",
    category: "san-ho",
    sketchfabUid: "95884d3e683a4c51adddea41348f1f34",
    tags: ["San hô não", "Caribê", "Meander cổ đại"],
    description:
      "Tên loài bắt nguồn từ các rãnh uốn khúc như dòng sông Meander cổ đại — một dạng san hô não đặc trưng của vùng biển Caribê và Đại Tây Dương.",
    traits: [
      { icon: "ruler", label: "Kích thước", value: "20–35 cm" },
      { icon: "depth", label: "Độ sâu", value: "1–50 m" },
      { icon: "fish", label: "Hình thái", value: "Rãnh uốn khúc sông" },
      { icon: "globe", label: "Phạm vi", value: "Caribê và Đại Tây Dương" },
    ],
    habitat: "Rạn san hô nhiệt đới Đại Tây Dương.",
    caption: "Khúc uốn như sông Meander — và tên loài ghi nhớ điều đó mãi mãi.",
    closeup: {
      text: "Dòng sông Meander ở Thổ Nhĩ Kỳ cổ đại nổi tiếng vì uốn khúc — và loài san hô này được đặt tên theo đó từ thế kỷ 18.",
      lensPosition: "50% 25%",
    },
    featured: {
      title: "Uốn như sông Meander.",
      text: "Tên từ thế kỷ 18 — và vẫn hoàn toàn chính xác.",
    },
  },
  {
    id: "acropora-valenciennesi",
    name: "Acropora valenciennesi",
    nameVi: "San Hô Acropora Lớn",
    latin: "Acropora valenciennesi",
    family: "ACROPORIDAE",
    era: "recent",
    eraLabel: "Hiện đại",
    eraRange: "Holocene",
    category: "san-ho",
    sketchfabUid: "ad2212f48b0047809101354d096a8302",
    tags: ["Acropora", "Xây rạn", "Ấn–TBD"],
    description:
      "Một loài san hô thuộc chi Acropora — nhóm san hô xây rạn lớn nhất và đa dạng nhất thế giới, đóng vai trò nền tảng cho hệ sinh thái rạn san hô nhiệt đới.",
    traits: [
      { icon: "ruler", label: "Kích thước", value: "25–40 cm" },
      { icon: "depth", label: "Độ sâu", value: "1–25 m" },
      { icon: "fish", label: "Vai trò", value: "Loài xây rạn chủ lực" },
      { icon: "globe", label: "Phạm vi", value: "Ấn Độ–Thái Bình Dương" },
    ],
    habitat: "Rạn san hô nhiệt đới Ấn–Thái nước nông.",
    caption: "Chi lớn nhất — và mang trọng trách lớn nhất trên rạn san hô.",
    closeup: {
      text: "Chi Acropora có hơn 150 loài được mô tả — chỉ một chi nhưng chiếm hơn 25% diện tích san hô trên toàn thế giới.",
      lensPosition: "50% 30%",
    },
    featured: {
      title: "Trụ cột của rạn san hô.",
      text: "150+ loài Acropora — 25% diện tích san hô toàn cầu.",
    },
  },

  // ── ĐỊA CHẤT & KHOÁNG VẬT ───────────────────────────────────────────────────
  {
    id: "columnar-basalt",
    name: "Columnar Jointing",
    nameVi: "Đá Cột Bazan",
    latin: "Basalt — Columnar Jointing",
    family: "ĐỊA CHẤT HỌC",
    era: "recent",
    eraLabel: "Thành tạo núi lửa",
    eraRange: "Holocen–Hiện đại",
    category: "dia-chat",
    sketchfabUid: "63608f7c74bc4083a44ceba6a0489871",
    tags: ["Địa chất", "Núi lửa", "Lục giác"],
    description:
      "Cấu trúc cột đá lục giác hình thành khi dung nham bazan nguội và co lại đồng đều — hiện tượng địa chất nổi tiếng tạo nên các kỳ quan như Giant's Causeway ở Bắc Ireland.",
    traits: [
      { icon: "ruler", label: "Nhiệt độ dung nham", value: "~1.100–1.200 °C" },
      { icon: "speed", label: "Hình thành", value: "Làm nguội chậm" },
      { icon: "fish", label: "Hình học", value: "Lục giác đều 90–95%" },
      { icon: "globe", label: "Địa điểm nổi tiếng", value: "Giant's Causeway, Iceland" },
    ],
    habitat: "Nơi dung nham mỏng nguội chậm và đều — ven biển, đáy hồ dung nham.",
    caption: "Dung nham viết toán học bằng cách nguội — và chọn lục giác.",
    closeup: {
      text: "Lục giác tối thiểu hóa tổng độ dài vết nứt khi vật liệu co lại đồng nhất — đó là lý do tổ ong, xà phòng, và đá bazan đều chọn lục giác.",
      lensPosition: "50% 35%",
    },
    featured: {
      title: "Toán học của thiên nhiên.",
      text: "Dung nham nguội → lục giác hoàn hảo. Luôn luôn.",
    },
  },

  // ── THỰC VẬT & HOA ──────────────────────────────────────────────────────────
  {
    id: "embreea-orchid",
    name: "Embreea Orchid",
    nameVi: "Lan Embreea herrenhusana",
    latin: "Embreea herrenhusana",
    family: "ORCHIDACEAE",
    era: "recent",
    eraLabel: "Hiện đại",
    eraRange: "Holocene",
    category: "thuc-vat",
    sketchfabUid: "05dbf734fe4043d98e8a0a97861924dc",
    tags: ["Lan quý hiếm", "Nam Mỹ", "Số hóa 3D hoa"],
    description:
      "Một loài lan quý hiếm vùng Nam Mỹ trong bộ sưu tập thực vật học Smithsonian, được số hóa 3D để lưu giữ cấu trúc hoa mỏng manh vốn khó bảo quản lâu dài.",
    traits: [
      { icon: "ruler", label: "Đường kính hoa", value: "~5–8 cm" },
      { icon: "globe", label: "Phân bố", value: "Colombia, Ecuador" },
      { icon: "fish", label: "Hệ sinh thái", value: "Lan biểu sinh rừng mưa" },
      { icon: "depth", label: "Phương pháp lưu giữ", value: "Scan 3D độ cao" },
    ],
    habitat: "Rừng mưa nhiệt đới vùng núi Andes.",
    caption: "Mỏng manh đến nỗi chỉ scan 3D mới giữ được đủ chi tiết.",
    closeup: {
      text: "Cánh hoa lan mỏng đến mức trong suốt — cấu trúc tế bào có thể thấy dưới kính lúp, và 3D scan giữ lại điều này tốt hơn mẫu ép thực vật.",
      lensPosition: "50% 30%",
    },
    featured: { title: "Mỏng manh, quý hiếm.", text: "Chỉ scan 3D mới giữ được từng cánh hoa." },
  },

  // ── KHẢO CỔ & NHÂN HỌC ─────────────────────────────────────────────────────
  {
    id: "key-marco-cat",
    name: "Key Marco Cat",
    nameVi: "Tượng Mèo Key Marco",
    latin: "Người Calusa, Florida",
    family: "KHẢO CỔ BẮC MỸ — NHÂN HỌC",
    era: "recent",
    eraLabel: "c. 1450–1550",
    eraRange: "Hậu kỳ Tiền Columbus",
    category: "khao-co",
    sketchfabUid: "6f08e792df9a4d3e9d0acd65456bdeee",
    tags: ["Điêu khắc gỗ", "Calusa", "Florida"],
    description:
      "Tượng gỗ hình người-báo của người Calusa khai quật tại Key Marco, Florida năm 1896 — một trong những tác phẩm điêu khắc bản địa Bắc Mỹ tinh xảo nhất còn sót lại, cao 15,2 cm.",
    traits: [
      { icon: "ruler", label: "Chiều cao", value: "15,2 cm" },
      { icon: "fish", label: "Chất liệu", value: "Gỗ chạm khắc" },
      { icon: "globe", label: "Địa điểm", value: "Key Marco, Florida" },
      { icon: "speed", label: "Khai quật", value: "Frank Cushing, 1896" },
    ],
    habitat: "Khai quật tại đầm lầy ngập mặn Key Marco, Florida.",
    caption: "Từ tay người Calusa năm 1500 — đến bảo tàng qua hành trình 500 năm.",
    closeup: {
      text: "Người Calusa là nền văn hóa không nông nghiệp hiếm hoi ở Bắc Mỹ — sống bằng đánh cá và thu hái, nhưng xây dựng xã hội phân cấp phức tạp.",
      lensPosition: "50% 30%",
    },
    featured: {
      title: "1500 — người Calusa.",
      text: "Điêu khắc bản địa tinh xảo nhất Bắc Mỹ còn sót lại.",
    },
  },
]

export const specimens: NHSpecimen[] = specimenRecords.map((specimen) => ({
  ...specimen,
  image: `/nhm/specimens/${specimen.id}.webp`,
}))

export const ERA_LABELS: Record<Era, { vi: string; en: string; color: string }> = {
  paleozoic: { vi: "Kỷ Cổ sinh", en: "Paleozoic", color: "#6b5a2e" },
  creta: { vi: "Kỷ Creta", en: "Cretaceous", color: "#7c5c2e" },
  pleistocene: { vi: "Kỷ Băng hà", en: "Pleistocene", color: "#3d5a6b" },
  recent: { vi: "Hiện đại", en: "Recent", color: "#3d6b48" },
}

export const CATEGORIES = [
  { id: "all" as const, label: "Tất cả", icon: "museum" },
  { id: "khung-long" as const, label: "Khủng long & Hóa thạch", icon: "bones" },
  { id: "co-sinh-vat" as const, label: "Sinh vật biển cổ đại", icon: "fish" },
  { id: "thu-tien-su" as const, label: "Thú tiền sử", icon: "mammoth" },
  { id: "dong-vat-song" as const, label: "Động vật sống", icon: "animal" },
  { id: "san-ho" as const, label: "San hô & Đại dương", icon: "plant" },
  { id: "dia-chat" as const, label: "Địa chất & Khoáng vật", icon: "globe" },
  { id: "thuc-vat" as const, label: "Thực vật & Hoa", icon: "plant" },
  { id: "khao-co" as const, label: "Khảo cổ & Nhân học", icon: "museum" },
] as const
