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
      { title: "Đầu cánh uốn được", text: "Dây cáp xoắn nhẹ đầu cánh để máy bay giữ thăng bằng và nghiêng khi rẽ.", at: [535.7, 130, 10.8], from: [-.1, .8, .6] },
      { title: "Cánh nâng phía trước", text: "Phi công dùng hai mặt phẳng này để chúc xuống hoặc ngóc lên.", at: [14.7, 46.1, 257.2], from: [-.24, .7, .7] },
      { title: "Cánh quạt gỗ", text: "Hai cánh quạt đặt phía sau, quay ngược chiều nhau và nối với động cơ bằng xích.", at: [164.7, 139.9, -182.9], from: [-.56, .2, .83] },
    ],
    scale: scale("wright", 1230, 280),
    thread: { text: "Giữ một cỗ máy thăng bằng trong gió cũng là câu hỏi của điêu khắc động.", label: "Thổi gió vào điêu khắc", href: "/tham-quan/hirshhorn#mobile" },
  },
  saturn: {
    hotspots: [
      { title: "Tàu Apollo", text: "Ba phi hành gia ngồi trong khoang nhỏ gần đỉnh tên lửa.", at: [.06, 11.48, .95], from: [.45, 0, .89] },
      { title: "Tầng hai", text: "Năm động cơ J-2 dùng hydro lỏng đưa tàu lên gần quỹ đạo.", at: [.2, 6.79, 1.33], from: [.45, 0, .89] },
      { title: "Năm động cơ F-1", text: "Tầng một chỉ cháy khoảng hai phút rưỡi, nhưng phải nhấc cả tên lửa khỏi bệ phóng.", at: [-.26, .02, 1.4], from: [.38, .1, .92] },
    ],
    scale: scale("saturn", 1660, 11060),
  },
  eagle: {
    hotspots: [
      { title: "Tầng đi lên", text: "Hai phi hành gia đứng trong khoang này. Khi rời Mặt Trăng, chỉ phần trên cất cánh.", at: [.35, 4.32, .78], from: [.5, .6, .6] },
      { title: "Tầng đáp", text: "Mang động cơ hãm và dụng cụ thí nghiệm, rồi ở lại bề mặt làm bệ phóng.", at: [1.33, 2.04, .8], from: [.71, .1, .71] },
      { title: "Chân đáp", text: "Bàn chân rộng giữ tàu không lún sâu vào lớp bụi.", at: [2.86, .25, .06], from: [.63, .4, .72] },
    ],
    scale: scale("eagle", 940, 704),
  },
  shuttle: {
    hotspots: [
      { title: "Ba động cơ chính", text: "Hoạt động từ lúc rời bệ phóng, lấy nhiên liệu từ thùng ngoài màu cam.", at: [5.91, 5.45, 3.99], from: [.79, .53, .3] },
      { title: "Khoang hàng", text: "Dài khoảng 18 mét. Năm 1990, Discovery mang kính Hubble lên quỹ đạo trong khoang này.", at: [-9.36, -3.57, 4.77], from: [-.5, .7, .5] },
      { title: "Mũi tàu", text: "Mũi và mép trước của cánh chịu nhiệt cao nhất khi tàu trở lại khí quyển.", at: [-14.89, -11.25, 5.71], from: [-.5, -.3, .8] },
    ],
  },
  hubble: {
    hotspots: [
      { title: "Nắp ống kính", text: "Đóng lại khi cần để ánh nắng không lọt vào gương.", at: [-4.4, 259.5, -23.4], from: [.4, .7, .6] },
      { title: "Tấm pin mặt trời", text: "Cấp điện cho kính và sạc pin để làm việc khi đi qua bóng Trái Đất.", at: [193, -24.6, -38.4], from: [.4, .8, .5] },
      { title: "Khoang thiết bị", text: "Camera và máy quang phổ nằm sau gương chính. Phi hành gia đã nhiều lần lên thay thiết bị ở đây.", at: [10, -176.3, 84.1], from: [.2, .1, 1] },
    ],
  },
  "bell-x1": {
    hotspots: [
      { title: "Thân hình viên đạn", text: "Kỹ sư dựa vào dáng viên đạn súng máy, vật đã bay ổn định nhanh hơn âm thanh.", at: [82.4, 478.3, -3929], from: [.8, .5, -.5] },
      { title: "Cánh mỏng và thẳng", text: "Cánh mỏng nhưng rất cứng để chịu rung lắc gần tốc độ âm thanh.", at: [2224, 33.7, -497.4], from: [.4, .8, .4] },
      { title: "Động cơ tên lửa", text: "Bốn buồng đốt có thể bật riêng. X-1 được thả từ máy bay ném bom B-29 rồi mới khai hỏa.", at: [-176.4, -23.9, 4136], from: [.32, .1, .93] },
    ],
  },
  gemini: {
    hotspots: [
      { title: "Cửa sổ", text: "Mỗi phi hành gia có một cửa sổ riêng để quan sát và canh hướng ghép nối.", at: [.99, 8.43, 1.37], from: [.47, .33, .82] },
      { title: "Mũi tàu", text: "Nơi đặt thiết bị gặp gỡ trên quỹ đạo và dù để trở về.", at: [.53, 12.99, .7], from: [.52, .12, .85] },
      { title: "Phần tiếp hợp", text: "Đoạn màu trắng chứa nguồn điện, oxy và động cơ. Nó được bỏ lại trước khi khoang trở về.", at: [1.77, 3.05, 2.55], from: [.52, .16, .84] },
    ],
  },
  columbia: {
    hotspots: [
      { title: "Đường hầm ghép nối", text: "Armstrong và Aldrin chui qua đây để sang tàu đổ bộ Eagle.", at: [16.7, 310.3, -24.8], from: [-.35, .7, .6] },
      { title: "Vòi phun điều hướng", text: "Những động cơ nhỏ xoay khoang tàu về đúng hướng khi vào khí quyển.", at: [-130.4, 131.9, 121.2], from: [-.63, .45, .6] },
      { title: "Lớp vỏ cháy sém", text: "Dấu vết của chuyến trở về. Vật liệu ngoài cháy dần và mang nhiệt đi khỏi khoang.", at: [-108.1, 105.5, 162.4], from: [-.52, .31, .8] },
    ],
    scale: scale("columbia", 391, 323),
  },
  "apollo-soyuz": {
    hotspots: [
      { title: "Khoang nối", text: "Vừa là cửa ghép vừa là buồng đệm khí, vì hai tàu dùng áp suất và không khí khác nhau.", at: [.99, .52, .51], from: [0, .52, .85] },
      { title: "Tàu Apollo", text: "Chở ba phi hành gia Hoa Kỳ và mang theo khoang nối.", at: [-5.93, 2.1, 2.15], from: [0, .61, .79] },
      { title: "Tàu Soyuz", text: "Chở hai phi hành gia Liên Xô. Hai tấm pin mặt trời cấp điện cho tàu.", at: [8.25, 3.39, .01], from: [.2, .1, 1] },
    ],
  },
  voyager: {
    hotspots: [
      { title: "Ăng-ten 3,7 m", text: "Luôn hướng về Trái Đất để gửi dữ liệu bằng tín hiệu vô tuyến rất yếu.", at: [-.69, .97, -.93], from: [.22, .85, .5] },
      { title: "Cần từ kế", text: "Đặt cảm biến ở xa thân tàu để từ trường của tàu không làm sai số đo.", at: [-.26, 5.5, 8.12], from: [.4, .7, .5] },
      { title: "Nguồn điện hạt nhân", text: "Nhiệt từ plutoni được đổi thành điện, vì nơi tàu đến có quá ít ánh nắng.", at: [.07, .09, 3.95], from: [.7, .5, .4] },
    ],
    thread: { text: "Trước tín hiệu từ không gian sâu là những nhịp gõ trên một chiếc cần bằng đồng.", label: "Xem khóa điện báo 1844", href: "/tham-quan/lich-su-hoa-ky#telegraph-key" },
  },
  perseverance: {
    hotspots: [
      { title: "Sáu bánh xe", text: "Bánh nhôm có gân bám. Mỗi bánh có động cơ riêng để vượt đá.", at: [1.23, .39, 1.29], from: [.85, .44, .3] },
      { title: "Nguồn điện phía sau", text: "Máy phát dùng nhiệt của plutoni giúp xe hoạt động cả khi trời tối hoặc nhiều bụi.", at: [.34, 1.46, -1.26], from: [.71, .61, .35] },
    ],
    scale: scale("perseverance", 300, 220),
  },
  webb: {
    hotspots: [
      { title: "Gương chính", text: "Mười tám mảnh gương gấp lại khi phóng rồi mở ra trong không gian. Lớp vàng phản xạ tốt tia hồng ngoại.", at: [.15, 4.92, 1.51], from: [.2, .1, .97] },
      { title: "Gương thứ cấp", text: "Gom ánh sáng từ gương chính và đưa trở lại các thiết bị.", at: [.12, 3.45, 8.55], from: [.4, .3, .85] },
      { title: "Tấm chắn năm lớp", text: "Rộng cỡ một sân quần vợt, che ánh nắng để kính luôn lạnh.", at: [2.82, -.29, 5.36], from: [.2, .8, .5] },
    ],
  },
}
