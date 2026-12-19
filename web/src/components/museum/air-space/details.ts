import type { Artifact } from "../artifact-browser"
import type { Hotspot } from "../tour/types"

type Detail = { hotspots: Hotspot[]; scale?: Artifact["scale"]; thread?: Artifact["thread"] }

function scale(id: string, width: number, height: number): Artifact["scale"] {
  return { width, height, image: `/air-space/${id}-cutout.webp` }
}

/** Points to look at on each model. Positions use the units of the model file. */
export const airDetails: Record<string, Detail> = {
  wright: {
    hotspots: [
      {
        title: "Đầu cánh uốn được",
        text: "Dây cáp xoắn nhẹ đầu cánh để máy bay giữ thăng bằng và nghiêng khi rẽ.",
        at: [535.7, 130, 10.8],
        from: [-0.1, 0.8, 0.6],
      },
      {
        title: "Cánh nâng phía trước",
        text: "Phi công dùng hai mặt phẳng này để chúc xuống hoặc ngóc lên.",
        at: [14.7, 46.1, 257.2],
        from: [-0.24, 0.7, 0.7],
      },
      {
        title: "Cánh quạt gỗ",
        text: "Hai cánh quạt đặt phía sau, quay ngược chiều nhau và nối với động cơ bằng xích.",
        at: [164.7, 139.9, -182.9],
        from: [-0.56, 0.2, 0.83],
      },
    ],
    scale: scale("wright", 1230, 280),
    thread: {
      text: "Giữ một cỗ máy thăng bằng trong gió cũng là câu hỏi của điêu khắc động.",
      label: "Thổi gió vào điêu khắc",
      href: "/tham-quan/hirshhorn#mobile",
    },
  },
  saturn: {
    hotspots: [
      {
        title: "Tàu Apollo",
        text: "Ba phi hành gia ngồi trong khoang nhỏ gần đỉnh tên lửa.",
        at: [0.06, 11.48, 0.95],
        from: [0.45, 0, 0.89],
      },
      {
        title: "Tầng hai",
        text: "Năm động cơ J-2 dùng hydro lỏng đưa tàu lên gần quỹ đạo.",
        at: [0.2, 6.79, 1.33],
        from: [0.45, 0, 0.89],
      },
      {
        title: "Năm động cơ F-1",
        text: "Tầng một chỉ cháy khoảng hai phút rưỡi, nhưng phải nhấc cả tên lửa khỏi bệ phóng.",
        at: [-0.26, 0.02, 1.4],
        from: [0.38, 0.1, 0.92],
      },
    ],
    scale: scale("saturn", 1660, 11060),
  },
  eagle: {
    hotspots: [
      {
        title: "Tầng đi lên",
        text: "Hai phi hành gia đứng trong khoang này. Khi rời Mặt Trăng, chỉ phần trên cất cánh.",
        at: [0.35, 4.32, 0.78],
        from: [0.5, 0.6, 0.6],
      },
      {
        title: "Tầng đáp",
        text: "Mang động cơ hãm và dụng cụ thí nghiệm, rồi ở lại bề mặt làm bệ phóng.",
        at: [1.33, 2.04, 0.8],
        from: [0.71, 0.1, 0.71],
      },
      {
        title: "Chân đáp",
        text: "Bàn chân rộng giữ tàu không lún sâu vào lớp bụi.",
        at: [2.86, 0.25, 0.06],
        from: [0.63, 0.4, 0.72],
      },
    ],
    scale: scale("eagle", 940, 704),
  },
  shuttle: {
    hotspots: [
      {
        title: "Ba động cơ chính",
        text: "Hoạt động từ lúc rời bệ phóng, lấy nhiên liệu từ thùng ngoài màu cam.",
        at: [5.91, 5.45, 3.99],
        from: [0.79, 0.53, 0.3],
      },
      {
        title: "Khoang hàng",
        text: "Dài khoảng 18 mét. Năm 1990, Discovery mang kính Hubble lên quỹ đạo trong khoang này.",
        at: [-9.36, -3.57, 4.77],
        from: [-0.5, 0.7, 0.5],
      },
      {
        title: "Mũi tàu",
        text: "Mũi và mép trước của cánh chịu nhiệt cao nhất khi tàu trở lại khí quyển.",
        at: [-14.89, -11.25, 5.71],
        from: [-0.5, -0.3, 0.8],
      },
    ],
  },
  hubble: {
    hotspots: [
      {
        title: "Nắp ống kính",
        text: "Đóng lại khi cần để ánh nắng không lọt vào gương.",
        at: [-4.4, 259.5, -23.4],
        from: [0.4, 0.7, 0.6],
      },
      {
        title: "Tấm pin mặt trời",
        text: "Cấp điện cho kính và sạc pin để làm việc khi đi qua bóng Trái Đất.",
        at: [193, -24.6, -38.4],
        from: [0.4, 0.8, 0.5],
      },
      {
        title: "Khoang thiết bị",
        text: "Camera và máy quang phổ nằm sau gương chính. Phi hành gia đã nhiều lần lên thay thiết bị ở đây.",
        at: [10, -176.3, 84.1],
        from: [0.2, 0.1, 1],
      },
    ],
  },
  "bell-x1": {
    hotspots: [
      {
        title: "Thân hình viên đạn",
        text: "Kỹ sư dựa vào dáng viên đạn súng máy, vật đã bay ổn định nhanh hơn âm thanh.",
        at: [82.4, 478.3, -3929],
        from: [0.8, 0.5, -0.5],
      },
      {
        title: "Cánh mỏng và thẳng",
        text: "Cánh mỏng nhưng rất cứng để chịu rung lắc gần tốc độ âm thanh.",
        at: [2224, 33.7, -497.4],
        from: [0.4, 0.8, 0.4],
      },
      {
        title: "Động cơ tên lửa",
        text: "Bốn buồng đốt có thể bật riêng. X-1 được thả từ máy bay ném bom B-29 rồi mới khai hỏa.",
        at: [-176.4, -23.9, 4136],
        from: [0.32, 0.1, 0.93],
      },
    ],
  },
  gemini: {
    hotspots: [
      {
        title: "Cửa sổ",
        text: "Mỗi phi hành gia có một cửa sổ riêng để quan sát và canh hướng ghép nối.",
        at: [0.99, 8.43, 1.37],
        from: [0.47, 0.33, 0.82],
      },
      {
        title: "Mũi tàu",
        text: "Nơi đặt thiết bị gặp gỡ trên quỹ đạo và dù để trở về.",
        at: [0.53, 12.99, 0.7],
        from: [0.52, 0.12, 0.85],
      },
      {
        title: "Phần tiếp hợp",
        text: "Đoạn màu trắng chứa nguồn điện, oxy và động cơ. Nó được bỏ lại trước khi khoang trở về.",
        at: [1.77, 3.05, 2.55],
        from: [0.52, 0.16, 0.84],
      },
    ],
  },
  columbia: {
    hotspots: [
      {
        title: "Đường hầm ghép nối",
        text: "Armstrong và Aldrin chui qua đây để sang tàu đổ bộ Eagle.",
        at: [16.7, 310.3, -24.8],
        from: [-0.35, 0.7, 0.6],
      },
      {
        title: "Vòi phun điều hướng",
        text: "Những động cơ nhỏ xoay khoang tàu về đúng hướng khi vào khí quyển.",
        at: [-130.4, 131.9, 121.2],
        from: [-0.63, 0.45, 0.6],
      },
      {
        title: "Lớp vỏ cháy sém",
        text: "Dấu vết của chuyến trở về. Vật liệu ngoài cháy dần và mang nhiệt đi khỏi khoang.",
        at: [-108.1, 105.5, 162.4],
        from: [-0.52, 0.31, 0.8],
      },
    ],
    scale: scale("columbia", 391, 323),
  },
  "apollo-soyuz": {
    hotspots: [
      {
        title: "Khoang nối",
        text: "Vừa là cửa ghép vừa là buồng đệm khí, vì hai tàu dùng áp suất và không khí khác nhau.",
        at: [0.99, 0.52, 0.51],
        from: [0, 0.52, 0.85],
      },
      {
        title: "Tàu Apollo",
        text: "Chở ba phi hành gia Hoa Kỳ và mang theo khoang nối.",
        at: [-5.93, 2.1, 2.15],
        from: [0, 0.61, 0.79],
      },
      {
        title: "Tàu Soyuz",
        text: "Chở hai phi hành gia Liên Xô. Hai tấm pin mặt trời cấp điện cho tàu.",
        at: [8.25, 3.39, 0.01],
        from: [0.2, 0.1, 1],
      },
    ],
  },
  voyager: {
    hotspots: [
      {
        title: "Ăng-ten 3,7 m",
        text: "Luôn hướng về Trái Đất để gửi dữ liệu bằng tín hiệu vô tuyến rất yếu.",
        at: [-0.69, 0.97, -0.93],
        from: [0.22, 0.85, 0.5],
      },
      {
        title: "Cần từ kế",
        text: "Đặt cảm biến ở xa thân tàu để từ trường của tàu không làm sai số đo.",
        at: [-0.26, 5.5, 8.12],
        from: [0.4, 0.7, 0.5],
      },
      {
        title: "Nguồn điện hạt nhân",
        text: "Nhiệt từ plutoni được đổi thành điện, vì nơi tàu đến có quá ít ánh nắng.",
        at: [0.07, 0.09, 3.95],
        from: [0.7, 0.5, 0.4],
      },
    ],
    thread: {
      text: "Trước tín hiệu từ không gian sâu là những nhịp gõ trên một chiếc cần bằng đồng.",
      label: "Xem khóa điện báo 1844",
      href: "/tham-quan/lich-su-hoa-ky#telegraph-key",
    },
  },
  perseverance: {
    hotspots: [
      {
        title: "Sáu bánh xe",
        text: "Bánh nhôm có gân bám. Mỗi bánh có động cơ riêng để vượt đá.",
        at: [1.23, 0.39, 1.29],
        from: [0.85, 0.44, 0.3],
      },
      {
        title: "Nguồn điện phía sau",
        text: "Máy phát dùng nhiệt của plutoni giúp xe hoạt động cả khi trời tối hoặc nhiều bụi.",
        at: [0.34, 1.46, -1.26],
        from: [0.71, 0.61, 0.35],
      },
    ],
    scale: scale("perseverance", 300, 220),
  },
  webb: {
    hotspots: [
      {
        title: "Gương chính",
        text: "Mười tám mảnh gương gấp lại khi phóng rồi mở ra trong không gian. Lớp vàng phản xạ tốt tia hồng ngoại.",
        at: [0.15, 4.92, 1.51],
        from: [0.2, 0.1, 0.97],
      },
      {
        title: "Gương thứ cấp",
        text: "Gom ánh sáng từ gương chính và đưa trở lại các thiết bị.",
        at: [0.12, 3.45, 8.55],
        from: [0.4, 0.3, 0.85],
      },
      {
        title: "Tấm chắn năm lớp",
        text: "Rộng cỡ một sân quần vợt, che ánh nắng để kính luôn lạnh.",
        at: [2.82, -0.29, 5.36],
        from: [0.2, 0.8, 0.5],
      },
    ],
  },
}
