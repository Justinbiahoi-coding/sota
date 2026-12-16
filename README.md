# Sota (Space of the Art)

**Nền tảng web cho cụm bảo tàng** — showcase hiện vật, tham quan online, đặt vé, mua quà lưu niệm, bản đồ cụm bảo tàng.

> Đồ án môn học Nhập môn Công nghệ phần mềm.

## Bối cảnh dự án

Dữ liệu hiện vật lấy thật từ [Smithsonian Open Access API](https://www.si.edu/openaccess) (21 bảo tàng tại Washington D.C., 5.1 triệu hiện vật số hóa, license CC0). Nghiệp vụ quản lý (triển lãm, vé, lưu niệm) do nhóm tự thiết kế, mô phỏng theo cách bảo tàng thật vận hành — tham khảo 2 ví dụ thật ở TPHCM: Bảo tàng Chứng tích Chiến tranh (đã có hệ thống bán vé online) và Bảo tàng Lịch sử TPHCM (đang thử nghiệm kho số hóa mở). Dự án không đại diện/hợp tác chính thức với Smithsonian hay bất kỳ bảo tàng nào — chỉ dùng dữ liệu mở công khai cho mục đích học tập.

## Trạng thái dự án

🚧 Mới khởi tạo khung dự án.

- [x] Dựng khung Next.js + TypeScript + Tailwind + shadcn/ui
- [x] Thiết lập Prisma schema (quan hệ: bảo tàng, hiện vật, triển lãm, vé, lưu niệm, đơn hàng, người dùng)
- [x] Cấu hình client Supabase (Auth + DB) và luồng đặt hàng thử nghiệm
- [ ] Đồng bộ dữ liệu thật từ Smithsonian API
- [ ] Các module CRUD + giao diện

## Tính năng chính

**Phía khách tham quan**
- Showcase hiện vật/tác phẩm (dữ liệu thật từ Smithsonian)
- Tham quan online (gallery ảnh 360° đơn giản — không làm full kiểu Google Arts & Culture vì cần thiết bị chuyên dụng)
- Đặt vé theo suất/ngày
- Mua quà lưu niệm
- Bản đồ cụm bảo tàng
- Tài khoản: lưu tác phẩm yêu thích, xem lịch sử vé/đơn hàng

**Phía quản trị (CRUD cốt lõi)**
- Quản lý bảo tàng, triển lãm, vé, sản phẩm lưu niệm, người dùng

## Công nghệ

- **Frontend/Backend**: Next.js (App Router) + TypeScript + Tailwind CSS + shadcn/ui
- **Database**: PostgreSQL qua Supabase + Prisma ORM
- **Auth**: Supabase Auth
- **Thanh toán**: SOTA mô phỏng xác nhận đơn và hóa đơn theo mặc định. Đơn lưu niệm dùng dữ liệu VND có thêm tùy chọn VNPay Sandbox khi được cấu hình. Cả hai luồng đều dùng cho thử nghiệm.
- **Deploy**: Vercel

### VNPay Sandbox

1. Trên backend SOTA, áp dụng migration VNPay cho cơ sở dữ liệu thử nghiệm và cấu hình `VNPAY_SANDBOX_TMN_CODE`, `VNPAY_SANDBOX_HASH_SECRET`, cùng `VNPAY_SANDBOX_RETURN_URL` trỏ đến `/gio-hang/ket-qua-vnpay` của frontend. Giữ khóa bí mật trên máy chủ.
2. Cấu hình IPN trong VNPay Sandbox đến endpoint HTTPS công khai `/api/v1/payments/vnpay/ipn` của backend. Frontend đọc kết quả từ API đơn hàng sau khi IPN xác nhận.
3. Đặt `NEXT_PUBLIC_VNPAY_SANDBOX_ENABLED=true` và build lại frontend. Đăng nhập, thêm vật phẩm VND từ cửa hàng rồi chọn **Thanh toán qua VNPay Sandbox**. Nút **Xác nhận đơn thử nghiệm** vẫn dùng luồng mô phỏng.
## Giỏ hàng và lịch sử thử nghiệm

- Giỏ lưu trong trình duyệt được kiểm tra khi mở lại; các dòng hợp lệ được giữ, dòng hỏng được bỏ qua và dữ liệu gốc được sao lưu cục bộ.
- Khách có thể xem lại vé mẫu (QR, lịch tham quan) và đơn mẫu ở `/tai-khoan#thu-nghiem-tren-thiet-bi`, kể cả khi chưa đăng nhập. Dữ liệu này dùng chung trong cùng trình duyệt, không phải lịch sử tài khoản trên máy chủ.
- Khi xác nhận đơn thử nghiệm dùng dữ liệu API bị mất phản hồi, chọn **Kiểm tra đơn trước**. Phiên xác nhận giữ nguyên mã giỏ và người nhận khi tải lại trang; backend cần hỗ trợ trả lại đơn đã tạo từ cùng mã giỏ. Không tạo giỏ mới cho một lần thử lại chưa rõ kết quả.
- Kiểm thử giao diện phục hồi: `npm --prefix web run e2e -- cart-recovery.spec.ts --project=chromium`. Kiểm thử backend dùng PostgreSQL cô lập trong bộ nhớ, không cần chạy migration trên DB dùng chung.

## Bắt đầu phát triển

```bash
cd web
npm install
cp .env.example .env.local   # điền NEXT_PUBLIC_SUPABASE_URL, NEXT_PUBLIC_SUPABASE_ANON_KEY, NEXT_PUBLIC_API_URL
npx next dev -p 3001         # cổng 3000 dành cho backend Express (sota-backend)
```

Kiểm tra trước khi tạo PR: `npm run lint`, `npm run test:coverage`, `npm run build`, `npm run e2e` (Playwright tự chạy web ở cổng 3001).

## Cấu trúc thư mục

```
sota/
├── docs/                   # Tài liệu nhóm (kế hoạch, phân công, nhật ký)
└── web/                    # Frontend Next.js (chạy mọi lệnh npm trong thư mục này)
    ├── e2e/                # Kiểm thử Playwright
    └── src/
        ├── app/            # Route Next.js (App Router)
        ├── components/     # auth, booking, home, museum, shop, site
        ├── lib/            # Dữ liệu bảo tàng, giỏ hàng, client API, supabase/
        ├── tests/          # Kiểm thử Vitest
        └── proxy.ts        # Làm mới phiên Supabase trước mỗi request
```

Backend Express (Drizzle + Supabase) nằm ở repo riêng `sota-backend`.

Quy ước cấu trúc thư mục & tài liệu chi tiết hơn (mỗi thư mục con cần README riêng khi thêm module): xem `CONTRIBUTING.md`.


## Chạy admin 

```
npm --prefix web run dev
```

và mở `http://localhost:3000/admin`
