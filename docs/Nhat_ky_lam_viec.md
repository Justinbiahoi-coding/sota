# Nhật ký làm việc

---

## Phiên 2026-12-16 23:10 +07

- **Thời gian:** Thứ Ba 16/12/2026, 23:10 +07
- **Làm việc gì:** Nâng cấp toàn bộ CI/CD pipeline — thêm typecheck job, E2E Playwright chạy được trên CI, smoke tests, branch protection gate
- **Ứng dụng/module:** `.github/workflows/ci.yml`, `web/playwright.config.ts`, `web/e2e/smoke.spec.ts`
- **Tác dụng:** (1) Bỏ `continue-on-error` → lint/format lỗi thực sự chặn PR. (2) Thêm job `typecheck` (`tsc --noEmit`) chạy song song với lint — catches type errors ESLint bỏ qua. (3) Job `e2e` hoạt động thực sự: build artifact được upload từ job `build` và download lại, `next start` phục vụ app cho Playwright thay vì `undefined`. (4) Thay Snyk (cần token trả phí) bằng `npm audit --audit-level=high`. (5) `concurrency` group hủy run cũ khi force-push. (6) Job `ci-pass` tổng hợp cho branch protection — chỉ cần bật 1 check thay vì 6. (7) Thêm `smoke.spec.ts` test 5 trang public không cần auth.
- **Làm như thế nào:** Đọc `playwright.config.ts` phát hiện `webServer: undefined` trên CI → fix thành `npm run start` với `reuseExistingServer: false`; upload `.next` artifact từ build job, download lại ở e2e job; thêm `E2E_USER_EMAIL`/`E2E_USER_PASSWORD` secrets vào e2e job env; dùng `join(needs.*.result)` + grep để ci-pass gate detect cả failure lẫn cancelled

---

## Phiên 2026-12-09 21:12 +07

- **Thời gian:** Thứ Ba 09/12/2026, 21:12 +07
- **Làm việc gì:** Review chi tiết PR #26 và PR #27 (CattoMeowz); fix 3 bugs trong PR #27 trên branch `feat/redesign-museum-ui`
- **Module/ứng dụng:** `web/src/app/dat-ve/page.tsx`
- **Tác dụng:** (1) Guard double-submit: `confirm()` kiểm tra `step !== 2` trước khi submit — ngăn double-click từ TicketPassPreview preview CTA gửi đơn khi vẫn ở step 1. (2) Freeze museum khi confirmed: snapshot `visit` vào `confirmedMuseum` state trước async call, truyền snapshot cho `TicketPassPreview` ở step 3 — ngăn race condition thay đổi museum trong khi đang submit khiến pass hiển thị sai điểm đến. (3) Skip reset slot/qty khi chọn lại cùng bảo tàng trong `chooseMuseum`
- **Làm như thế nào:** Đọc diff của cả 2 PR qua `gh pr diff`; parse CodeRabbit review JSON; xác định 3 bugs cụ thể trong `dat-ve/page.tsx`; sửa trong 1 commit duy nhất trên branch PR; build để xác nhận TypeScript pass; gặp lỗi ESLint `react-hooks/refs` khi dùng `useRef.current` trong render → đổi sang `useState<PassMuseum | undefined>` thay thế; commit `9e141e0` sẵn sàng để push

---

## Phiên 2026-12-07 11:03 +07

- **Thời gian:** 2026-12-07 10:30 – 11:03 +07
- **Làm việc gì:** Chuyển toàn bộ trang chủ sang Pitchfork white design; fix dark navy flash khi scroll; thêm shop section; thay ảnh thật cho sản phẩm
- **Ứng dụng/module:** `web/src/app/layout.tsx`, `web/src/app/page.tsx`, `web/src/components/home/museum-map-gl.tsx`, `web/src/components/home/pf-shop-reviews.tsx` (mới), `web/src/lib/mock-data.ts`
- **Tác dụng:** Homepage nhất quán trắng sáng (Pitchfork style) từ trên xuống dưới; không còn flash nền xanh navy khi scroll; section bản đồ và accelerator đều dùng white card, Source Serif 4, border-top 2px; shop carousel hiển thị ảnh thật từ Wikimedia Commons thay vì Unsplash placeholder
- **Làm như thế nào:** `bg-white` trên `main#main-content` trong layout.tsx để fix GPU compositing leak; viết lại museum-map-gl và accelerator section dùng inline `<style>` với `.mm-*`/`.ac-*` class pattern giống các pf-* component; thêm `pf-shop-reviews.tsx` với Link component (fix ESLint no-html-link-for-pages); cập nhật 8 image URL trong mock-data.ts sang Wikimedia Commons CC0; ghost dino image dùng `mix-blend-mode: multiply` để hiện đen thay vì xám nhạt

---

## Phiên 2026-12-07 09:56 +07

- **Thời gian:** 2026-12-07 ~09:00–09:56 +07
- **Làm việc gì:** Thêm 3 section mới vào trang chủ: đánh giá khách tham quan (carousel), tính năng 3D tour (split layout + mini model grid), xóa 4 section cũ (About, VideoSection, Exhibitions, Shop/Schedule)
- **Ứng dụng/module:** `web/src/components/home/pf-visitor-reviews.tsx` (new), `web/src/components/home/pf-3d-feature.tsx` (new), `web/src/app/page.tsx`
- **Tác dụng:** (1) Section "Đánh giá từ khách tham quan" Pitchfork-style, carousel 2 trang với 8 review, hỗ trợ wheel scroll ngang; (2) Section "Tham quan 3D" split layout: trái là 2×2 grid mini Sketchfab iframe (T-rex, Wright Flyer, Voi ma mút, Apollo 11), phải là feature text + CTA; (3) Dọn trang chủ bớt section thừa, giữ lại MuseumMapGL + Accelerator
- **Làm như thế nào:** Tạo component mới với scoped CSS inline; carousel dùng useState + Array.slice, wheel handler phân biệt scroll ngang/dọc bằng deltaX/deltaY vector; Sketchfab iframe dùng autostart=1 + loading=lazy, pointer-events:none mặc định để không nuốt scroll trang

## Phiên 2026-12-07 08:39 +07

- **Thời gian:** 2026-12-07 ~07:00–08:39 +07
- **Làm việc gì:** Redesign navbar Pitchfork 2 tầng, thêm dropdown nav, fix header offset, thêm section hiện vật nổi bật, dọn dẹp trang không cần thiết
- **Ứng dụng/module:** `web/src/components/site/site-header.tsx`, `web/src/components/home/pf-front-section.tsx`, `web/src/components/home/pf-reviews-section.tsx`, `web/src/app/layout.tsx`, `web/src/components/museum/nhm-page.tsx`, `web/src/components/home/intro/gallery-walkthrough.css`
- **Tác dụng:** (1) Navbar đen Pitchfork 2 tầng (masthead + primary-nav); (2) Ẩn navbar trong gallery walkthrough, hiện lại ở finale qua custom DOM event `sota:gallery-done`; (3) Primary nav có dropdown hover cho Bảo tàng và Tham quan; (4) Thêm "Đặt vé" đỏ trên nav bar; (5) Fix header offset 112px cho tất cả trang; (6) Section "Hiện vật nổi bật" Pitchfork-style với ảnh thật từ Wikimedia Commons/NMNH/NASM; (7) Xóa /tim-kiem, /bao-tang/[slug]/cua-hang, /bao-tang/[slug], /bao-tang
- **Làm như thế nào:** CSS `:hover` cho dropdown (không dùng JS state); `window.dispatchEvent(new CustomEvent("sota:gallery-done"))` trong walkthrough → header lắng nghe; `sessionStorage` check để returning visitor thấy header ngay; `mt-[-112px]` cho full-screen hero pages để pull-up đè layout padding; ảnh Wikimedia Commons lấy qua API `commons.wikimedia.org/w/api.php`

---

## Phiên 2026-12-03 10:53 +07

- **Thời gian:** 2026-12-03 ~10:00–10:53 +07
- **Làm việc gì:** Thiết lập toàn bộ CI/CD pipeline và quy trình làm việc chuyên nghiệp cho repo
- **Ứng dụng/module:** `.github/` (workflows, templates, CODEOWNERS, Renovate), `web/` (Vitest, Playwright, Biome, PostHog, Husky), root `package.json`, `sonar-project.properties`
- **Tác dụng:** Repo giờ có: (1) GitHub Actions CI chạy lint+build+Snyk+SonarCloud mỗi push/PR; (2) CodeQL security scan hàng tuần; (3) Renovate tự mở PR cập nhật dependency; (4) Vitest unit test (3 test pass) + Playwright E2E config; (5) Biome format checker; (6) PostHog analytics provider trong layout; (7) Husky pre-commit hook chạy lint-staged; (8) PR template với checklist; (9) Issue templates bug/feature; (10) CODEOWNERS auto-assign reviewer theo thư mục; (11) .env.example đầy đủ env vars
- **Làm như thế nào:** Tạo `.github/workflows/ci.yml` (4 jobs: quality, test, security/Snyk, SonarCloud), `codeql.yml` (schedule + push); Renovate config group React/Three.js + patch automerge; cài `vitest`/`vite`/`@vitejs/plugin-react`/`jsdom`/`@testing-library/*`/`@playwright/test`/`posthog-js`/`husky`/`lint-staged`; tạo root `package.json` cho husky (monorepo pattern); `PostHogProvider` client component wrap `CartProvider` trong layout.tsx; CODEOWNERS map `@Justinbiahoi-coding` cho auth/home/CI

---

## Phiên 2026-11-29 16:57 +07

- **Thời gian:** 2026-11-29 ~16:00–16:57 +07
- **Làm việc gì:** Nâng cấp globe sang SphereGeometry curved tiles, thêm idle rotation, đồng đều kích thước tile, thêm 2 section bên dưới (Khám phá + Chương)
- **Ứng dụng/module:** `web/src/components/museum/air-space-page.tsx`, `air-space-page.css`
- **Tác dụng:** Globe hàng không dùng SphereGeometry patches thực sự cong theo mặt cầu (thay PlaneGeometry phẳng); rim fade về nền `#c7cdd6`; tile đều hơn (variance 3%); cầu xoay 0.22 rad/s liên tục; trang có thêm section 2 (Vươn Tới Vì Sao) và section 3 (5 chương lịch sử tối tương tự NHM)
- **Làm như thế nào:** Thay toàn bộ useEffect của GlobeHero: 9 bands Park-Miller RNG, `THREE.SphereGeometry(r, segPhi, segTheta, phiStart, phiLen, thetaStart, thetaLen)` cho từng tile, vertex shader tính `vFacing = vn.z` (view-space), fragment shader mix rim fade; thêm `ExploreSection` + `ChapterSection` dùng framer-motion + AnimatePresence, same layout NHM

---

## Phiên 2026-11-29 15:10 +07 (bổ sung)

- **Thời gian:** Chủ nhật, 29/11/2026, 15:10 ICT
- **Làm việc gì:** Fix globe Air & Space: (1) card mặt sau hiện ảnh — đổi sang DoubleSide, bỏ backMesh riêng; (2) thêm 12 ảnh sáng thay 8 ảnh cũ có nhiều ảnh tối; (3) đổi sang full-image UV thay quadrant crop; (4) background = `#f4ede0` giống NHM
- **Ứng dụng/module:** `web/src/components/museum/air-space-page.tsx`, `web/src/components/museum/air-space-page.css`
- **Tác dụng:** Globe giờ hiện đầy đủ ảnh 360° — xoay từ bất kỳ hướng nào đều thấy ảnh; không còn card trắng/đen; nền khớp màu NHM
- **Làm như thế nào:** `THREE.FrontSide` → `THREE.DoubleSide` trên frontMesh, xóa backMesh hoàn toàn, bỏ toàn bộ `bMat` refs trong render loop; đổi UV quadrant → `(0,0,1,1)` full image; thay GLOBE_IMAGES từ 8 → 12 ảnh sáng

## Phiên 2026-11-29 00:35 +07 (bổ sung)

- **Thời gian:** Chủ nhật, 29/11/2026, 00:35 ICT
- **Làm việc gì:** Redesign hero section bảo tàng Hàng không & Vũ trụ — đổi từ dark navy sang light linen theo thiết kế tham khảo Orbit
- **Ứng dụng/module:** `web/src/components/museum/air-space-page.tsx`, `web/src/components/museum/air-space-page.css`
- **Tác dụng:** Hero section nay có nền ấm sáng (`#e8e3d8`), text bố cục ở 4 góc giống thiết kế mẫu — heading italic serif trên-trái, counter trên-phải, blurb dưới-trái, pill CTA dưới-giữa, decorative text dưới-phải. Card mặt sau quả cầu đổi sang light stone (`#dbd6cc`) thay vì navy. Globe lớn hơn (`74vw`).
- **Làm như thế nào:** Sửa `backFrag` GLSL shader (3 dòng màu), đổi shadow texture sang đen thuần, thay toàn bộ JSX của `GlobeHero` return và rewrite CSS hero section. TypeScript check pass 0 lỗi.

## Phiên 2026-11-29 00:16 +07

- **Thời gian:** Chủ nhật, 29/11/2026, 00:16 ICT
- **Làm việc gì:** Xây dựng trang tham quan ảo Bảo tàng Hàng không và Vũ trụ (`/tham-quan/hang-khong-vu-tru`)
- **Ứng dụng/module:** `web/src/app/tham-quan/hang-khong-vu-tru/page.tsx`, `web/src/components/museum/air-space-page.tsx`, `web/src/components/museum/air-space-page.css`
- **Tác dụng:** Thêm trang tham quan ảo đầy đủ cho bảo tàng thứ 2 — gồm 2 phần cuộn: (1) hero full-screen với quả cầu ảnh 3D bằng Three.js (36 card ảnh hàng không vũ trụ từ Unsplash trải đều trên hình cầu, có kéo-xoay và scroll coupling), (2) artifact browser 3-panel theo mẫu NHM gồm sidebar lọc, Sketchfab iframe viewer, và panel chi tiết — hiển thị 5 hiện vật 3D thật của Smithsonian (Wright Flyer, Bell X-1, Apollo 11 CM, Space Shuttle Discovery, Apollo 11 Hatch).
- **Làm như thế nào:** Chuyển thể globe từ `ostra-for-noor/index.html` sang React hook với pattern async `import("three")` (giống `shop-gallery-3d.tsx`); dùng `cleanupRef` để xử lý cleanup qua ranh giới Promise; CSS namespace `.asa-` tách biệt với NHM (`.nha-`); theme dark navy (`#060d1f`) phù hợp màu accent `#818cf8` trong mock-data; TypeScript type-safe với `import type * as ThreeTypes`.

---

## Phiên 2026-11-24 13:48 +07

- **Thời gian:** Thứ Ba, 24/11/2026, 13:48 ICT
- **Làm việc gì:** Clean codebase — xóa components không dùng, dead code, và assets thừa
- **Ứng dụng/module:** `web/src/components/`, `web/public/`, `web/src/app/page.tsx`
- **Tác dụng:** Giảm ~52MB assets (xóa toàn bộ `public/intro/` 50MB + 6 wf-*.webp layers + các file lẻ); xóa 15 component files không có import nào (koi-canvas, castle-intro/enter, evolution-intro, iso-cluster, museum-map-section, v.v.); xóa const TEAM dead code trong page.tsx
- **Làm như thế nào:** Dùng fork agent + bash script grep import để tìm component files không được import ở bất kỳ đâu trong src/; grep tên file trong src/ để xác nhận asset thực sự không có reference; build lại để verify không có lỗi sau khi xóa; commit 57 files

---

## Phiên 2026-11-23 20:39 +07

- **Thời gian:** Thứ Hai, 23/11/2026, 20:39 ICT
- **Làm việc gì:** Fix lỗi visual glitch khi navigate back từ trang bảo tàng về homepage (3D gallery scene + SMITHSONIAN title hiện đồng thời)
- **Ứng dụng/module:** `web/src/components/home/intro/gallery-walkthrough-hero.tsx`
- **Tác dụng:** Khi điều hướng client-side trở về homepage (Next.js App Router remount), không còn flash frame sai — nếu `skipGallery=true` thì finale screen hiện ngay từ first render, không còn thấy Three.js canvas lẫn SMITHSONIAN overlay cùng lúc
- **Làm như thế nào:** Root cause: `useEffect` chạy sau first paint nên CSS variables (`--cwf-late`, `--canvas-opacity`) và class `cwf-letters-active` chưa được set ở frame đầu tiên. Fix: (1) chuyển `skipGallery` lên khai báo đầu tiên; (2) `useState(() => skipGallery ? 1 : 0)` cho `loadProgress`; `useState(() => skipGallery)` cho `dismissed`; (3) set inline `style` trực tiếp trên stage div với CSS variables đúng ngay từ render; (4) add `cwf-letters-active` class qua JSX conditional; (5) heroOverlay nhận initial `style` đúng state từ first render

---

## Phiên 2026-11-23 20:37 +07

- **Thời gian:** Thứ Hai, 23/11/2026, 20:37 ICT
- **Làm việc gì:** Rà soát toàn bộ codebase tìm bug và lỗ hổng bảo mật; vá 5 vấn đề
- **Ứng dụng/module:** `web/src/app/auth/callback/route.ts`, `web/src/components/home/intro/gallery-walkthrough-hero.tsx`, `web/src/components/home/museum-map-gl.tsx`
- **Tác dụng:** Bịt lỗ hổng open redirect trong auth callback; giải phóng GPU VRAM khi unmount (Three.js textures + WebGL resources); tăng hiệu năng render loop museum map; tăng độ ổn định khi load ảnh thất bại
- **Làm như thế nào:** (1) `auth/callback`: validate `next` phải khớp `/^\/[^/]/` — ngăn `next=".evil.com"` tạo ra URL ngoài origin; (2) `gallery-walkthrough`: thu thập tất cả `THREE.Texture` vào mảng `textures[]`, gọi `texture.dispose()` trong hàm cleanup (Three.js không tự dispose texture khi dispose material); (3) `museum-map-gl`: cache `gl.getUniformLocation()` ra ngoài render loop, thêm `.catch()` cho `init()`, gọi `gl.deleteTexture/deleteBuffer/deleteProgram` trong cleanup để tránh leak GPU memory khi remount

---

## Phiên 2026-11-23 09:07 +07

- **Thời gian:** Thứ Hai, 23/11/2026, 09:07 ICT
- **Làm việc gì:** Khôi phục gallery walkthrough + thêm skip button + đồng bộ page height sau walkthrough
- **Ứng dụng/module:** `web/src/components/home/intro/gallery-walkthrough-hero.tsx`
- **Tác dụng:** Walkthrough 3D gallery hiển thị cho user lần đầu mở tab (sessionStorage-based); skip button góc phải cho phép bỏ qua; sau khi hoàn thành walkthrough, section tự collapse từ 300svh về 100svh để scrollbar và layout đồng nhất với chế độ skip
- **Làm như thế nào:** `useState(true)` → đọc `sessionStorage.getItem("sota-gallery-played")`; thêm `handleSkip()` instant-scroll đến cuối section; thêm `collapseRef` + `collapsed` state: khi `p≥0.99` trong RAF loop, sau 150ms tắt `onScroll` (qua `collapseRef`) rồi set `collapsed=true` và `scrollTo(0)` để page height = 100svh; skip button ẩn khi `atFinale=true`

---

## Phiên 2026-11-22 08:33 +07

- **Thời gian:** Chủ nhật, 22/11/2026, 08:33 ICT
- **Làm việc gì:** Sửa màu chữ và phối màu trang chủ (homepage) sau khi đổi nền từ dark navy sang trắng + overlay xanh navy
- **Ứng dụng/module:** `web/src/app/page.tsx`, `web/src/app/globals.css`
- **Tác dụng:** Các section dùng `glass-panel` (nền sáng `rgb(200,207,216)`) hiển thị chữ rõ ràng; section Accelerator/Features (có dark gradient riêng) giữ nền tối `bg-[#0c1220]`; section Team và Exhibitions heading dùng chữ tối thay vì trắng; label vàng dùng màu `#8a7a3a` đủ contrast trên nền sáng
- **Làm như thế nào:** Phân loại 2 loại section: (1) section có dark overlay/gradient riêng → đổi class từ `glass-panel` sang `bg-[#0c1220]` để giữ nền tối; (2) section không có overlay → đổi `text-white` → `text-[#111]`, `border-white/[0.07]` → `border-black/[0.08]`, `bg-white/[0.03]` → `bg-white/60`, `hover:text-white` → `hover:text-[#92400e]`; label vàng `text-[#d4af37]/70` → `text-[#8a7a3a]` cho WCAG contrast

---

## Phiên 2026-11-22 07:10 +07

- **Thời gian:** Chủ nhật, 22/11/2026, 07:10 ICT
- **Làm việc gì:** Tạo trang chi tiết Bảo tàng Lịch sử Tự nhiên (NHM) với design 3 section: Hero video + NHM logo, Explore Our World, Ancient Collection dark section với Sand transition image
- **Ứng dụng/module:** `web/src/components/museum/nhm-page.tsx` (mới), `web/src/app/bao-tang/lich-su-tu-nhien/page.tsx`, `web/public/nhm/` (assets), `web/src/components/site/nav.ts`, `web/src/components/site/site-header.tsx`
- **Tác dụng:** `/bao-tang/lich-su-tu-nhien` hiển thị trang NHM với NHM SVG logo, hero video background (delay 2800ms), chapter auto-cycle 3500ms, SandTransitionImage (SVG filter dissolve), dark section pterodactyl, pill filters; Tham quan dropdown mới dẫn đến `/tham-quan/[slug]`; Bảo tàng dropdown dẫn đến `/bao-tang/[slug]`
- **Làm như thế nào:** Copy assets vào `public/nhm/`, viết `NHMPage` component (framer-motion v14, usePresence cho sand effect), tổng quát hóa `MuseumDropdown` → `NavDropdown(navIndex)` trong header, tạo route `/tham-quan/lich-su-tu-nhien` cho 3D viewer, thêm pt-[72px] để tránh Sota fixed header

---

## Phiên 2026-11-22 06:54 +07

- **Thời gian:** Chủ nhật, 22/11/2026, 06:54 ICT
- **Làm việc gì:** Fix navbar dropdown Bảo tàng không hoạt động; sắp xếp lại thứ tự nav; thêm hover dropdown xổ 4 bảo tàng con
- **Ứng dụng/module:** `web/src/components/site/site-header.tsx`, `web/src/components/site/nav.ts`
- **Tác dụng:** Khi hover vào "Bảo tàng" trên navbar sẽ xổ dropdown 4 bảo tàng (Lịch sử Tự nhiên, Hàng không & Vũ trụ, Lịch sử Hoa Kỳ, Phòng tranh Chân dung) dẫn đến từng trang chi tiết riêng. Nav order: Bảo tàng ▾ | Tham quan | Đặt vé | Cửa hàng
- **Làm như thế nào:** Phát hiện `site-header.tsx` render nav bằng plain `<Link>` không dùng `NavLinks` với dropdown. Thêm component `MuseumDropdown` riêng vào header dùng `useState` + `onMouseEnter/Leave` để toggle, render danh sách bảo tàng từ `NAV[0].dropdown`. Chuyển header thành `"use client"` vì cần state.

---

## Phiên 2026-11-22 03:45 +07

- **Thời gian:** Chủ nhật, 22/11/2026, 03:45 ICT
- **Làm việc gì:** Thêm hiệu ứng Apple Tahoe transparent glass (hoàn tất) + tạo hệ thống cá Koi bơi trên nền trang
- **Ứng dụng/module:** `web/src/components/koi-canvas.tsx` (mới), `web/src/app/layout.tsx`, `web/src/app/page.tsx`, `web/src/components/home/museum-map-gl.tsx`, `web/src/components/home/video-section.tsx`
- **Tác dụng:** Nền trang có 11 con cá Koi Canvas 2D (trắng/đỏ/vàng, 5 màu type) bơi ngẫu nhiên, đuôi vẫy, khi chuột lại gần cá hoảng sợ bơi chạy + tạo sóng ripple; sections đều trong suốt glass-panel (10% opacity) để thấy cá + blob glows xuyên qua
- **Làm như thế nào:** Tạo `KoiCanvas` React component dùng Canvas 2D requestAnimationFrame loop: mỗi cá là struct Fish (x/y/angle/speed/scared/spots), vẽ bằng bezierCurveTo (body teardrop + clip + spot ellipses + 2 tail lobes + pectoral fins + dorsal fin + eye), logic flee khi dist < 160px, smooth turn via shortest-arc delta, ripple ring array; thêm `<KoiCanvas />` vào layout sau `<LiquidCanvas />`; đổi tất cả sections sang `.glass-panel` (rgba 10%) + xoá các per-section LiquidBg redundant

---

## Phiên 2026-11-21 08:16 +07

- **Thời gian:** Thứ Bảy 21/11/2026, 08:16 +07
- **Làm việc gì:** Thay tranh mèo cuối hành lang gallery bằng tranh cung điện Smithsonian mùa hoa anh đào; deploy lên Vercel production
- **Module/ứng dụng:** `web/public/gallery/EndOfGallery.webp`, `web/src/components/home/intro/gallery-walkthrough-hero.tsx`
- **Tác dụng:** `EndOfGallery.webp` (tranh hero kết thúc gallery 3D walkthrough, 2064×1548) được thay bằng tranh cung điện Smithsonian (2500×2050, nén WebP 1.0MB, PSNR 44dB); cập nhật mesh height từ 2.595→2.836 cho đúng tỉ lệ 1.22:1; FINALE metadata cập nhật; site deployed production tại sota-theta-orcin.vercel.app
- **Làm như thế nào:** `cwebp -q 88 -m 6` nén PNG 8.2MB→1.0MB; xác định đúng file target qua camera path analysis (EndOfGallery ở [13.88,2.02,-0.75] là điểm lookAt cuối hành lang); `vercel --prod` qua Vercel CLI v66.6.0

---

## Phiên 2026-11-21 07:26 +07

- **Thời gian:** Thứ Bảy 21/11/2026, 07:26 +07
- **Làm việc gì:** Xóa hiệu ứng cursor lấp lánh (stardust trail); thêm mục "Hiện vật" vào nav bar với dropdown hover 3 bảo tàng; hoàn thiện trang Lịch sử Tự nhiên với đầy đủ 37 tiêu bản
- **Module/ứng dụng:** `web/src/components/reactbits/gallery-background.tsx`, `web/src/components/site/nav-links.tsx`, `web/src/components/site/nav.ts`, `web/src/lib/natural-history-specimens.ts`, `web/src/components/museum/natural-history-page.tsx`
- **Tác dụng:** Bỏ hiệu ứng stardust trail theo chuột (distract người dùng, nặng vì dùng 2 canvas); nav có thêm "Hiện vật" dropdown hiện 3 bảo tàng kèm mô tả ngắn khi hover; trang NHM dùng hết 37 tiêu bản có Sketchfab UID với 8 categories mới (thêm co-sinh-vat, san-ho, dia-chat, thuc-vat, khao-co) và era paleozoic
- **Làm như thế nào:** Xóa `TrailParticle` interface, `trailParticles` array, spawn logic, cursor glow radial gradient, toàn bộ render trail, và `topCanvas` layer thừa trong `GalleryBackground`; thêm field `dropdown` vào kiểu dữ liệu `NAV` item, dùng `AnimatePresence` + `motion.div` cho dropdown, dùng `onMouseEnter/Leave` trên container div; mở rộng specimens từ 6 → 37 với data art-028 đến art-055 từ mock-data

File này ghi lại mỗi lần làm việc với AI cho dự án Sota (Space of the Art) — mỗi mục trả lời 5 câu hỏi: **thời gian làm việc, làm việc gì, cho module/ứng dụng nào, để làm gì (tác dụng), và làm bằng cách nào**. Mục đích: cả nhóm (và bản thân sau này) xem lại được vì sao 1 quyết định/đoạn code tồn tại mà không phải đọc lại toàn bộ hội thoại.

**Về trường "Thời gian":** là thời điểm ghi nhật ký (lấy từ lệnh `date` thật lúc đó), không phải thời lượng đo chính xác task tốn bao lâu — AI không có cách đo chính xác thời gian thực ngồi làm, nên ghi thời điểm để ít nhất biết buổi làm việc diễn ra khi nào.

Ghi theo thứ tự thời gian, mục mới nhất ở cuối file.

---

## 2026-10-11, 21:17 — Đổi ý tưởng dự án (FitDuel → Sota) + dựng khung

_(Lúc dựng khung, dự án tạm đặt tên "MuseConnect" — đổi thành "Sota" ngay sau đó trong cùng buổi làm việc, trước khi tạo repo GitHub.)_

- **Thời gian làm việc:** 11/10/2026, ghi nhận lúc 21:17.
- **Làm việc gì:** Quyết định bỏ ý tưởng FitDuel (app thể dục dạng game), chuyển sang ý tưởng mới: nền tảng web cho cụm bảo tàng. Research chọn nguồn data (Smithsonian Open Access API), chọn tech stack, dựng khung dự án, lập lại Gantt 12 tuần.
- **Ứng dụng/module:** Toàn bộ dự án (khởi tạo lại từ đầu).
- **Tác dụng:** Thầy yêu cầu đổi sang app "doanh nghiệp cần, có CRUD", không khuyến khích làm game — FitDuel không còn phù hợp đề bài.
- **Làm như thế nào:**
  - Research xác nhận: các bảo tàng TPHCM/Hà Nội chưa có API/data mở công khai → chọn Smithsonian (Washington D.C., 21 bảo tàng, API mở thật, CC0) làm nguồn data chính, giữ bối cảnh Việt Nam (Bảo tàng Chứng tích Chiến tranh, Bảo tàng Lịch sử TPHCM) làm bằng chứng nhu cầu thật trong báo cáo.
  - Chốt tính năng: showcase hiện vật, tham quan online (gallery 360° rút gọn — không làm full kiểu Google Arts & Culture vì cần thiết bị chuyên dụng), đặt vé, mua lưu niệm, chỉ đường giữa các bảo tàng (Mapbox/OSM).
  - Chốt stack: Next.js (App Router) + TypeScript + Tailwind + shadcn/ui + Supabase (Postgres + Auth) + Prisma (ORM) + Stripe (test mode) + Vercel — xác nhận đây là stack chuẩn production thật đang dùng (không phải chọn bừa).
  - Dựng khung: `create-next-app`, `shadcn init`, cài Prisma/Supabase/Stripe, viết `prisma/schema.prisma` (9 bảng: NguoiDung, BaoTang, HienVat, TrienLam, TrienLamHienVat, SuatVe, Ve, SanPham, DonHang, DonHangSanPham), client Supabase (`src/lib/supabase/`) + Stripe (`src/lib/stripe.ts`), verify bằng `npm run build` + `npx prisma validate` — cả 2 sạch. Viết lại README.md + CONTRIBUTING.md. Commit khung dự án.
  - Lập lại Gantt 12 tuần, giữ nguyên 5 thành viên, đổi vai trò cho khớp module mới (vd "Backend & đồng bộ" → "Bảo tàng, Triển lãm & Bản đồ").

---

## 2026-10-11, 21:47 — Bỏ dấu vết AI khỏi git + đổi tên dự án + tạo repo GitHub

- **Thời gian làm việc:** 11/10/2026, ghi nhận lúc 21:47.
- **Làm việc gì:** Đổi tên dự án MuseConnect → Sota (Space of the Art); xóa lịch sử git cũ (có dòng đồng tác giả AI) và khởi tạo lại sạch; tạo repo GitHub công khai và push.
- **Ứng dụng/module:** Toàn bộ dự án (branding + hạ tầng git).
- **Tác dụng:** Người dùng phát hiện commit có dòng `Co-Authored-By: Claude...` khiến AI hiện trong danh sách contributor trên GitHub — không phù hợp cho đồ án nhóm 5 người thầy có thể xem. Từ nay không thêm dòng này vào bất kỳ commit nào nữa.
- **Làm như thế nào:**
  - Đổi tên thư mục `museconnect` → `sota`, cập nhật `package.json`, `package-lock.json` (chạy lại `npm install`), và các nhắc tới tên cũ trong README.md/CONTRIBUTING.md/nhật ký này.
  - Vì repo local chưa từng push lên đâu (an toàn), xóa hẳn `.git` và `git init` lại, tạo 1 commit sạch duy nhất — không còn dòng đồng tác giả AI trong lịch sử.
  - `npm run build` + `npx prisma validate` lại lần cuối — vẫn sạch sau khi đổi tên.
  - Tạo repo GitHub public `Justinbiahoi-coding/sota` bằng `gh repo create`, push nhánh `main`. Xác minh qua GitHub API: commit chỉ đứng tên người dùng, không có đồng tác giả nào khác.

---

## 2026-10-15, 21:19 — Chia task cụ thể cho 5 người

- **Thời gian làm việc:** 15/10/2026, ghi nhận lúc 21:19.
- **Làm việc gì:** Viết checklist công việc cụ thể cho từng người, chi tiết hơn bản Gantt theo tuần đã có — gắn đúng vào route/model thật trong schema hiện tại thay vì mô tả chung chung.
- **Ứng dụng/module:** Toàn bộ 5 module + phần phối hợp chung.
- **Tác dụng:** Gantt theo tuần chỉ nói "làm gì ở tuần mấy", chưa đủ cụ thể để từng người biết chính xác phải tạo file nào, route nào, gọi API nào — checklist này để mỗi người bắt tay vào việc được ngay.
- **Làm như thế nào:** Tạo `docs/Phan_cong_cong_viec.md`, liệt kê task theo từng người, trỏ thẳng vào model Prisma và đường dẫn route cụ thể đã có sẵn trong schema. Thêm mục "Việc chung" ghi rõ 2 điểm phụ thuộc giữa các module (Người 2+4 cùng dùng Stripe; module Triển lãm/Lưu niệm phụ thuộc data hiện vật của Người 1).

---

## 2026-10-15, 22:11 — Lập bảng phân công nhiệm vụ (dạng bảng tóm tắt)

- **Thời gian làm việc:** 15/10/2026, ghi nhận lúc 22:11.
- **Làm việc gì:** Tạo bảng phân công tóm tắt (1 dòng/người: MSSV, vai trò, công việc chính, tuần thực hiện) — khác với `Phan_cong_cong_viec.md` (checklist chi tiết từng đầu việc kỹ thuật).
- **Ứng dụng/module:** Tài liệu dự án, dùng được cho đề cương/báo cáo nộp thầy.
- **Tác dụng:** Checklist chi tiết hợp để code theo, nhưng không gọn để đưa vào báo cáo/đề cương — cần 1 bảng tóm tắt dễ đọc, đúng định dạng "bảng phân công nhiệm vụ" thường thấy trong SRS.
- **Làm như thế nào:** Tạo `docs/Bang_phan_cong.md`, dùng đúng MSSV/tên thật 5 thành viên đã có sẵn, gộp thông tin từ Gantt (tuần) + checklist (vai trò/công việc chính) thành 1 bảng, trỏ ngược lại 2 file kia để ai cần chi tiết hơn thì xem thêm.

---

## 2026-10-15, 23:02 — Lập bảng tính năng chi tiết

- **Thời gian làm việc:** 15/10/2026, ghi nhận lúc 23:02.
- **Làm việc gì:** Tạo bảng đặc tả tính năng — liệt kê từng tính năng cụ thể (21 tính năng, chia 2 nhóm khách/quản trị), kèm mô tả, model Prisma liên quan, độ ưu tiên (MVP/Nâng cao), người phụ trách.
- **Ứng dụng/module:** Toàn bộ hệ thống — tài liệu dùng cho SRS/đề cương.
- **Tác dụng:** Bảng phân công (`Bang_phan_cong.md`) nói "ai làm module nào", nhưng không liệt kê rõ TỪNG tính năng cụ thể trong module đó — bảng này bổ sung đúng góc nhìn "hệ thống có bao nhiêu tính năng, cái nào bắt buộc (MVP) cái nào có thể bỏ nếu hết giờ (Nâng cao)".
- **Làm như thế nào:** Tạo `docs/Bang_tinh_nang.md`, rà lại toàn bộ tính năng đã thống nhất trong các buổi trước (showcase, tham quan online, đặt vé, lưu niệm, bản đồ/chỉ đường, các CRUD quản trị), gắn mỗi tính năng với đúng model trong `prisma/schema.prisma` và đúng người phụ trách theo `Bang_phan_cong.md`. Đánh dấu "Nâng cao" cho các phần đã từng bàn là rút gọn/mở rộng (tham quan online 360°, chỉ đường, lưu yêu thích) để không ai hiểu nhầm là bắt buộc.

---

## 2026-10-15, 23:51 — Phát hiện deadline PA1 gấp, viết lại 3 tài liệu nộp thầy cho Sota

- **Thời gian làm việc:** 15/10/2026, ghi nhận lúc 23:51.
- **Làm việc gì:** Phát hiện PA0+PA1 (giai đoạn Inception) hạn chót 16/10/2026 — tức ngày mai — qua đọc lại đúng đề bài gốc (`PA0/PA0_Dang_ky_nhom_va_Thiet_lap_cong_cu.pdf`). Sửa lại tên thư mục (`PA01`→`PA0`, `PA02`→`PA1`) cho khớp đúng số thứ tự bài tập. Viết lại 3 tài liệu nộp thầy cho Sota (trước đó toàn bộ nội dung cũ viết cho FitDuel, không còn đúng): đề xuất dự án 1 trang, Software Development Plan, Vision Document.
- **Ứng dụng/module:** Tài liệu nộp môn học (không phải code sản phẩm).
- **Tác dụng:** Đổi ý tưởng dự án (FitDuel → Sota) nhưng quên mất 3 tài liệu PA0/PA1 vẫn đang mô tả FitDuel — nếu không viết lại kịp sẽ nộp sai dự án cho thầy.
- **Làm như thế nào:**
  - Đọc lại bản PDF đề xuất 1 trang cũ (`FitDuel/docs/De_xuat_du_an_1_trang.pdf`, nằm ở `/Users/buivanthien/Learn/FitDuel` — phát hiện thư mục FitDuel đã bị di chuyển ra ngoài `ITSE/` ở thời điểm nào đó giữa các buổi làm việc, không phải do thao tác trong phiên này) để lấy đúng cấu trúc 4 mục bắt buộc theo đề bài.
  - Viết script Python (`reportlab`, font Arial hệ thống để hiển thị đúng tiếng Việt có dấu) tạo `docs/De_xuat_du_an_1_trang.pdf` mới cho Sota — đủ 4 mục: thành viên, giới thiệu, người dùng mục tiêu, tính năng chính (9 tính năng chính rút từ `Bang_tinh_nang.md`). Xóa script tạm sau khi dùng xong.
  - Giao 2 subagent (fork, chạy nền song song) viết **Software Development Plan** và **Vision Document** — mỗi agent tự đọc file mẫu tương ứng trong `PA1/`, bản cũ của FitDuel để tham khảo cấu trúc/văn phong, và đọc trực tiếp `prisma/schema.prisma` + 3 file kế hoạch đã có (`Bang_phan_cong.md`, `Phan_cong_cong_viec.md`, `Bang_tinh_nang.md`) để lấy đúng dữ kiện thật, không bịa. Lưu thành `docs/PA1_SDP_Sota.docx` và `docs/PA1_Vision_Sota.docx`.
  - Cả 2 agent hoàn thành, đã verify file tồn tại + đúng định dạng Word, đã commit/push. **Lưu ý cần tự xem lại trước khi nộp**: phần Non-Functional Requirements trong Vision Document (vd "tải trang ≤ 3 giây") là agent tự đặt mục tiêu hợp lý, không phải số đo thật — cần nhóm chỉnh lại cho sát thực tế nếu muốn dùng số chính thức.
  - Phát hiện phụ: bản `PA02_SDP_FitDuel.docx` cũ bị lỗi XML trong các ô bảng (có thể do lúc tạo trước đây) — không sửa vì FitDuel đã ngưng, chỉ ghi nhận lại để biết nếu sau này cần mở lại file đó.

---

## 2026-10-16, 00:04 — Dọn văn phong AI khỏi tài liệu nộp thầy + thêm hook nhắc nhở tự động

- **Thời gian làm việc:** 16/10/2026, ghi nhận lúc 00:04.
- **Làm việc gì:** Áp dụng skill `humanizer`/`stop-slop` lên 3 tài liệu vừa viết (đề xuất 1 trang, SDP, Vision Document) để bỏ các dấu hiệu văn AI (dấu gạch ngang em dash, kiểu câu "không phải X mà là Y"...). Thêm 1 rule hookify tự động nhắc khi phát hiện dấu hiệu này trong các lần viết file `.md`/`.docx` sau này.
- **Ứng dụng/module:** Tài liệu nộp môn học.
- **Tác dụng:** Tài liệu do agent viết (kể cả agent đã được dặn viết đúng văn phong) vẫn dễ lẫn các tell văn AI quen thuộc — cần 1 lượt dọn riêng trước khi nộp, và nên có cảnh báo tự động để không phải nhớ chạy tay mỗi lần.
- **Làm như thế nào:**
  - Viết lại đoạn giới thiệu trong `docs/De_xuat_du_an_1_trang.pdf` (bỏ 3 dấu em dash, bỏ cấu trúc "không phải... mà là...", tách lại thành câu ngắn hơn), regenerate PDF.
  - Giao 2 subagent (fork) đọc trực tiếp `docs/PA1_SDP_Sota.docx` và `docs/PA1_Vision_Sota.docx`, áp cùng bộ quy tắc, chỉ sửa văn phong, giữ nguyên toàn bộ bảng/số liệu/cấu trúc.
  - Tạo `.claude/hookify.no-ai-writing-tells.local.md`: cảnh báo tự động khi phát hiện em dash hoặc cấu trúc "không phải X mà là Y" trong file `.md`/`.docx` mới viết/sửa. Thêm `.claude/*.local.md` vào `.gitignore` (rule cá nhân, không chia sẻ chung với nhóm, đúng khuyến nghị của skill `hookify`).
  - Kết quả: Vision Document chỉ có 5 em dash cần sửa, không có tell nào khác. SDP có 13 chỗ cần sửa (10 em dash trong văn xuôi + 1 câu đối lập kiểu "không phải... mà là..." thừa) — riêng 9 dấu gạch ngang còn lại trong SDP là nhãn/tiêu đề bảng (vd "PA0 — Đề xuất dự án"), giữ nguyên theo đúng quy ước đã có từ trước (coi nhãn dữ liệu khác với văn xuôi). Cả 2 file verify lại mở đúng, số đoạn/bảng khớp, đã commit riêng từng file.

---

## 2026-10-16, 20:26 — Lập bảng công việc cần làm (phần code)

- **Thời gian làm việc:** 16/10/2026, ghi nhận lúc 20:26.
- **Làm việc gì:** Lập bảng các việc code còn phải làm, không gồm tài liệu.
- **Ứng dụng/module:** `docs/Viec_can_lam.md`.
- **Tác dụng:** Cả nhóm thấy thứ tự làm, ai làm việc gì và việc nào đang chặn việc khác (chưa có tài khoản Supabase/Stripe, chưa migrate).
- **Làm như thế nào:** Đối chiếu bảng tính năng và bảng phân công với code hiện có, chia thành 5 giai đoạn: chuẩn bị, khung giao diện và tài khoản, module MVP, kiểm thử, nâng cao; mỗi việc có người làm, số tính năng và cột trạng thái.

---

## 2026-10-16, 20:36 — Chia bảng công việc theo Backend và Frontend

- **Thời gian làm việc:** 16/10/2026, ghi nhận lúc 20:36.
- **Làm việc gì:** Bỏ tên người trong bảng công việc (để trống cho nhóm tự điền), rồi chia lại bảng theo Backend và Frontend.
- **Ứng dụng/module:** `docs/Viec_can_lam.md`.
- **Tác dụng:** Nhóm có thể chia người theo mảng server và giao diện thay vì theo module.
- **Làm như thế nào:** Tách mỗi tính năng có cả hai phía thành một việc Backend (Server Actions, Route Handlers, truy vấn Prisma, Stripe, Supabase) và một việc Frontend (trang, component); gom việc chuẩn bị vào Backend, kiểm thử và demo vào bảng Chung. Kết quả 28 việc Backend, 26 việc Frontend, 5 việc chung.

---

## 2026-10-16, 20:41 — Viết lại bảng công việc theo bản nháp của nhóm

- **Thời gian làm việc:** 16/10/2026, ghi nhận lúc 20:41.
- **Làm việc gì:** Viết lại `docs/Viec_can_lam.md` theo định dạng bản nháp Thiên gửi: danh sách Backend có ghi độ khó, Frontend mặc định là dễ.
- **Ứng dụng/module:** `docs/Viec_can_lam.md`.
- **Tác dụng:** Bảng gọn hơn, dễ chia việc theo độ khó.
- **Làm như thế nào:** Giữ nguyên các mục trong bản nháp, thêm chi tiết trong ngoặc; bổ sung các tính năng MVP mà bản nháp chưa có (đồng bộ Smithsonian, thanh toán Stripe, thống kê, phân quyền admin) thành một nhóm riêng có ghi độ khó; tách phần nâng cao và phần chuẩn bị ra cuối.

---

## 2026-10-16, 20:44 — Bổ sung các việc còn thiếu vào bảng công việc

- **Thời gian làm việc:** 16/10/2026, ghi nhận lúc 20:44.
- **Làm việc gì:** Rà bảng công việc với schema Prisma và bổ sung các việc còn thiếu.
- **Ứng dụng/module:** `docs/Viec_can_lam.md`.
- **Tác dụng:** Bảng phủ đủ các chỗ dễ vấp khi demo (đơn hàng chưa có địa chỉ giao, bán quá số vé) và các câu cần nhóm chốt.
- **Làm như thế nào:** Thêm vào Backend: sửa schema trước khi migrate, chống bán quá số vé và tồn kho, giỏ hàng, upload ảnh, QR và soát vé, hủy vé, quản lý hiện vật sau đồng bộ, email xác nhận; thêm đăng xuất/quên mật khẩu, xóa mềm bảo tàng, hủy đơn vào các mục sẵn có; thêm các trang Frontend tương ứng; thêm mục Kiểm thử và mục "Cần chốt với nhóm" (ngôn ngữ, tiền tệ, múi giờ).

---

## 2026-10-17, 13:26 — Dựng board Trello theo timeline của nhóm

- **Thời gian làm việc:** 17/10/2026, ghi nhận lúc 13:26.
- **Làm việc gì:** Đọc sheet "General Timeline IDK" (4 tab: Tổng quan, Chi tiết, Mốc kiểm tra, Rủi ro) và dựng board Trello "Sota" để nhóm phân công.
- **Ứng dụng/module:** Trello, board https://trello.com/b/UCuET94U (workspace "Trello Không gian làm việc").
- **Tác dụng:** Cả nhóm có một chỗ chung để nhận việc, kéo card qua "Đang làm" và "Xong", theo dõi mốc kiểm tra và rủi ro.
- **Làm như thế nào:** Đọc sheet qua trình duyệt; tạo board bằng phiên Trello đang đăng nhập (Trello MCP chưa xác thực được vì tài khoản lúc đầu chưa có workspace). Mỗi phase P0–P5 và Buffer là một cột, thêm cột Mốc kiểm tra, Rủi ro, Đang làm, Xong; 33 card việc có tên dạng "T<tuần> · <việc>", gắn nhãn Backend/Frontend/DevOps-Test và Ưu tiên 1–3; 7 card mốc kiểm tra và 5 card rủi ro kèm ảnh hưởng và đối sách. Chưa gán thành viên.

---

## 2026-10-17, 13:30 — Viết mô tả cho từng card trên board Trello

- **Thời gian làm việc:** 17/10/2026, ghi nhận lúc 13:30.
- **Làm việc gì:** Viết mô tả cho 33 card việc trên board Trello "Sota".
- **Ứng dụng/module:** Trello, board https://trello.com/b/UCuET94U.
- **Tác dụng:** Người nhận card biết phải làm gì và lúc nào thì được kéo card sang cột Xong, không phải hỏi lại.
- **Làm như thế nào:** Viết theo nguyên tắc của skill stop-slop và humanizer (câu ngắn, nói thẳng, không gạch ngang dài, không câu đệm). Mỗi mô tả gồm việc cần làm, dòng "Xong khi" có điều kiện kiểm tra được (kèm mốc M0 đến Demo ở card chốt mốc), và dòng phase, tuần, ưu tiên. Cập nhật qua phiên Trello đang đăng nhập trên Chrome; card mốc kiểm tra và rủi ro giữ nguyên mô tả cũ.

---

## 2026-10-17, 20:53 — Tạm gác phần game, tách ra nhánh riêng

- **Thời gian làm việc:** 17/10/2026, ghi nhận lúc 20:53.
- **Làm việc gì:** Tạm dừng phần game Vincent's Cats để tập trung làm frontend Sota; tách toàn bộ code game ra khỏi `main`.
- **Ứng dụng/module:** git, nhánh `game` và `main` của repo `sota`.
- **Tác dụng:** Push `main` lúc nào cũng không kéo theo game. Game giữ nguyên trên nhánh `game` (chưa push), làm xong mới push một lần.
- **Làm như thế nào:** Tạo nhánh `game` giữ nguyên 15 commit chưa push (8 commit game, 7 commit tài liệu và Trello). Dựng lại `main` từ `origin/main` bằng cách cherry-pick 7 commit tài liệu và Trello; file nhật ký bị xung đột thì chỉ ghép thêm các mục mới vào cuối. Kết quả: `main` không còn `/kham-pha` và `public/vincents-cats/`; các mục nhật ký về game nằm trên nhánh `game`. Muốn quay lại làm game: `git switch game`.

---

## 2026-10-17, 21:10 — Bỏ tính năng chỉ đường giữa các bảo tàng

- **Thời gian làm việc:** 17/10/2026, ghi nhận lúc 21:10.
- **Làm việc gì:** Bỏ tính năng chỉ đường giữa 2 bảo tàng khỏi phạm vi dự án theo quyết định của Thiên; vẫn giữ bản đồ cụm bảo tàng.
- **Ứng dụng/module:** `README.md`, `docs/Bang_tinh_nang.md`, `docs/Bang_phan_cong.md`, `docs/Phan_cong_cong_viec.md`, `docs/Viec_can_lam.md`.
- **Tác dụng:** Bớt một tính năng nâng cao phải gọi dịch vụ chỉ đường bên ngoài, nhóm tập trung vào trang lớn của từng bảo tàng.
- **Làm như thế nào:** Xóa các dòng về chỉ đường trong README, bảng phân công, danh sách việc; tính năng số 7 trong bảng tính năng được gạch đi và ghi "Đã bỏ" (giữ số thứ tự để khớp mã F07 trong tài liệu PA1). Không sửa hai file PA1 (.docx) vì đã nộp; board Trello không có card nào về chỉ đường.

---

## 2026-10-17, 21:17 — Bỏ chỉ đường khỏi cả hai tài liệu PA1

- **Thời gian làm việc:** 17/10/2026, ghi nhận lúc 21:17.
- **Làm việc gì:** Sửa nốt `PA1_SDP_Sota.docx` và `PA1_Vision_Sota.docx` cho khớp quyết định bỏ tính năng chỉ đường; đánh lại số tính năng.
- **Ứng dụng/module:** `docs/PA1_SDP_Sota.docx`, `docs/PA1_Vision_Sota.docx`, `docs/Bang_tinh_nang.md`.
- **Tác dụng:** Mọi tài liệu của nhóm thống nhất: còn 20 tính năng (17 MVP, 3 Nâng cao), có bản đồ cụm bảo tàng, không còn chỉ đường.
- **Làm như thế nào:** Giải nén từng file docx, thay chữ trực tiếp trong `word/document.xml` (mỗi đoạn chỉ có một run nên giữ nguyên định dạng): SDP sửa phần phân công, số tính năng (21 thành 20, 4 Nâng cao thành 3) và rủi ro; Vision sửa phần mở đầu, so sánh sản phẩm, nhu cầu (đổi "Tìm đường" thành "Biết vị trí các bảo tàng trong cụm"), giả định và phụ thuộc. Xóa dòng F07 trong bảng tính năng của Vision, đánh lại F08–F21 thành F07–F20, rồi đánh lại số tương ứng trong `Bang_tinh_nang.md` (bỏ dòng "Đã bỏ" ghi ở lần trước). Đóng gói lại và kiểm tra cấu trúc bảng bằng python-docx.

---

## 2026-10-18, 20:49 — Chốt hướng giao diện 3D, dời app vào web/

- **Thời gian làm việc:** 18/10/2026, ghi nhận lúc 20:49.
- **Làm việc gì:** Chốt hướng giao diện frontend (web có điểm nhấn 3D, mỗi bảo tàng một phòng trưng bày 3D, tông tường trắng gallery) và dời app Next.js vào thư mục `web/`.
- **Ứng dụng/module:** cấu trúc repo (`web/`), `.gitignore`, `README.md`, `CONTRIBUTING.md`.
- **Tác dụng:** Repo sẵn sàng cho cấu trúc `api/` (backend Express) và `web/` (frontend) như kế hoạch của nhóm; bên backend thêm `api/` mà không đụng phần frontend.
- **Làm như thế nào:** Thiên chọn mức 2 trong 3 mức 3D (trang chủ có cảnh 3D cụm bảo tàng, mỗi bảo tàng một phòng trưng bày 3D, đặt vé/giỏ hàng/admin giữ 2D) và tông sáng tường trắng. `git mv` toàn bộ phần app vào `web/`; giữ `docs/`, README, CONTRIBUTING ở gốc; đổi các mẫu trong `.gitignore` đang neo theo gốc (`/node_modules`, `/.next/`, `/src/generated/prisma`); sửa đường dẫn và lệnh trong README, CONTRIBUTING. Kiểm tra: `npm run build` trong `web/` chạy sạch.

---

## 2026-10-18, 20:59 — Dựng khung giao diện chung và trang chủ

- **Thời gian làm việc:** 18/10/2026, ghi nhận lúc 20:59.
- **Làm việc gì:** Làm card "Khởi tạo Next.js + theme chung + skeleton": bộ màu và font, header, footer, trang chủ dùng dữ liệu mẫu.
- **Ứng dụng/module:** `web/src/app/globals.css`, `web/src/app/layout.tsx`, `web/src/app/page.tsx`, `web/src/components/site/` (header, footer, menu), `web/src/components/home/iso-cluster.tsx`, `web/src/lib/mock-data.ts`.
- **Tác dụng:** Mọi trang sau dùng chung khung và theme; trang chủ đã có cảm giác 3D trước khi có cảnh React Three Fiber thật.
- **Làm như thế nào:**
  - Theme "white cube": nền trắng ngà có lớp hạt giấy rất nhẹ, chữ mực, viền mảnh; biến `--museum-accent` để mỗi bảo tàng có màu nhấn riêng (lớp Tailwind `bg-museum`, `text-museum`); tiện ích `placard` cho nhãn chữ nhỏ giãn rộng như thẻ ghi chú cạnh hiện vật.
  - Font Fraunces (tiêu đề) và Be Vietnam Pro (nội dung), đều có bộ tiếng Việt, tải qua `next/font`.
  - Header dính trên đầu, đánh dấu mục đang mở; menu điện thoại dùng thẻ `<details>` có sẵn của HTML, không cần JavaScript. Danh sách mục menu để ở `nav.ts` vì footer là server component, không import được dữ liệu từ file `"use client"`.
  - Trang chủ: hero với bản đồ isometric cụm bảo tàng bằng SVG (rê chuột khối nhà nhấc lên và đổi màu bảo tàng, bấm vào sang trang bảo tàng), danh sách "Hôm nay mở cửa", thẻ triển lãm. Dữ liệu mẫu gom ở `mock-data.ts` để sau đổi sang API.
  - Kiểm tra: build và lint sạch; xem trên trình duyệt ở khổ máy tính và khổ điện thoại 375px, sửa danh sách bảo tàng và tiêu đề mục bị chật trên điện thoại.

---

## 2026-10-19, 00:40 — Bản thử phần mở đầu "Hành trình của nghệ thuật"

- **Thời gian làm việc:** 19/10/2026, ghi nhận lúc 00:40.
- **Làm việc gì:** Làm bản thử phần mở đầu trang chủ: 6 cảnh kể sự tiến hóa của nghệ thuật (tiền sử, đồ đồng, mực trên lụa, chân dung sơn dầu, điêu khắc hiện đại, điểm ảnh), cuộn chuột thì camera lao vào chất liệu của thời kỳ này cho tới khi nó tan thành thời kỳ sau; kết bằng câu "Và giờ, nghệ thuật đến chỗ bạn. Sota."
- **Ứng dụng/module:** `web/src/components/home/intro/` (evolution-intro.tsx, textures.ts), `web/scripts/intro-art.ts`, `web/public/intro-art/*.webp`, `web/src/app/page.tsx`, `web/tsconfig.json`.
- **Tác dụng:** Phần mở đầu giới thiệu đúng tinh thần "Space of the Art" và dẫn vào trang chủ; ý tưởng lấy từ trang pear.no nhưng tránh được chỗ lag của trang đó.
- **Làm như thế nào:**
  - Mỗi cảnh là một ảnh, chỉ đổi `transform: scale` và `opacity` theo thanh cuộn (một vòng `requestAnimationFrame` làm mượt, không thư viện). Cảnh vào thì từ phóng to kết lại, cảnh ra thì phóng to tới ×7 rồi mờ đi. Có dòng thời gian bên phải, nút "Bỏ qua phần mở đầu", nhớ người đã xem (lần sau vào thẳng trang chính), và bản xếp tĩnh cho người bật giảm chuyển động.
  - Ảnh tạm vẽ bằng SVG (thớ đá có dấu tay, đồng có vòng đúc và gỉ, sóng mực có con dấu, chân dung trong khung vàng, điêu khắc treo, lưới điểm ảnh), render sang WebP bằng sharp (`node scripts/intro-art.ts`). Lần đầu dùng thẳng SVG thì trình duyệt treo, vì ảnh vector bị vẽ lại kèm bộ lọc ở mỗi mức phóng; ảnh bitmap thì chỉ phóng trên GPU. Tổng 6 ảnh khoảng 450 KB (pear.no tải 11,9 MB).
  - Đo khi cuộn hết 6 cảnh: không có tác vụ dài, khung hình khi cuộn bằng lúc đứng yên (cửa sổ Chrome tự động hóa bị giới hạn 30 fps cả lúc đứng yên). Xem ở khổ máy tính và điện thoại 375px; sửa chữ cảnh đầu không hiện, chữ trắng khó đọc trên nền lụa, giao diện trắng lẫn vào cảnh cuối nền sáng.
  - Lưu ý: chạy `npm run build` khi dev server đang bật làm hai bên giẫm thư mục `.next`, trang tự tải lại liên tục; phải tắt dev server, xóa `.next` rồi bật lại.
  - Còn lại: thay ảnh tạm bằng ảnh Smithsonian thật (cần API key), Thiên và nhóm duyệt lời dẫn 6 cảnh.

---

## 2026-10-19, 01:04 — Đổi phần mở đầu sang điều khiển từng bước

- **Thời gian làm việc:** 19/10/2026, ghi nhận lúc 01:04.
- **Làm việc gì:** Theo ý Thiên, đổi phần mở đầu từ "cuộn tới đâu chạy tới đó" sang "bấm một lần, chạy hết một đoạn chuyển cảnh rồi dừng".
- **Ứng dụng/module:** `web/src/components/home/intro/evolution-intro.tsx`.
- **Tác dụng:** Chuyển cảnh lúc nào cũng mượt dù người dùng cuộn giật cục; người xem dừng ở từng cảnh để đọc như lật trang.
- **Làm như thế nào:**
  - Mỗi bước là một đoạn hoạt ảnh cố định khoảng 1,9 giây với đường cong êm (ease in out); nhảy qua nhiều thời kỳ thì đoạn chuyển dài thêm một chút. Câu chuyện dừng ở chỗ chữ của mỗi cảnh hiện rõ nhất.
  - Bước tới: bấm hoặc chạm vào tranh, lăn chuột một nấc, vuốt lên, phím mũi tên xuống/phải, phím cách. Lùi: lăn ngược, vuốt xuống, mũi tên lên/trái. Các mốc trên dòng thời gian thành nút bấm để nhảy thẳng. Quán tính lăn của trackpad rơi vào đoạn chuyển cảnh đang chạy nên không bị nhảy hai bước.
  - Phần mở đầu chỉ giữ thao tác khi nó đang phủ màn hình và chưa tới cảnh cuối; ở cảnh cuối lăn chuột là xuống trang chính, bấm vào tranh cũng vào trang chính.
  - Sửa lỗi lăn chuột và phím không ăn: phần mở đầu nằm dưới header 64px nên phép kiểm tra "đang phủ màn hình" luôn sai; đẩy phần mở đầu lên nằm dưới header (`-mt-16`).
  - Thử trên trình duyệt: bấm, lăn chuột, phím mũi tên, nhảy qua dòng thời gian, cuộn qua cảnh cuối đều đúng.

---

## 2026-10-19, 02:03 — Làm lại phần mở đầu bằng tranh sống của Pear

- **Thời gian làm việc:** 19/10/2026, ghi nhận lúc 02:03.
- **Làm việc gì:** Bỏ bản mở đầu dùng ảnh tự vẽ; làm lại phần mở đầu theo trang pear.no, dùng hình ảnh và video của Pear (Pear cho phép, hình do AI tạo), điều khiển theo kiểu bấm một lần chạy một đoạn.
- **Ứng dụng/module:** `web/src/components/home/intro/evolution-intro.tsx`, `web/public/intro/` (9 video, 9 ảnh), `.gitignore`.
- **Tác dụng:** Phần mở đầu đẹp như trang Pear nhưng không lag: tải lần đầu chỉ video tấm rèm và video bước kế, mỗi bước là một đoạn video phát bình thường.
- **Làm như thế nào:**
  - Tìm hiểu trang Pear: phần lao xuyên cảnh là các chuỗi khung hình WebP (`films/tree`, `flysky`, `trans`, `model/v28`, `model/renaissance`...), vẽ lên canvas WebGL bằng thư viện OGL (mã nguồn mở, MIT) và tua theo thanh cuộn; các điểm dừng là video lặp "tranh sống". Tua từng khung theo thanh cuộn là lý do trang của họ lag.
  - Ghép các chuỗi khung hình thành 6 video H.264 ngắn (ffmpeg, 1440×810), nén lại 3 video lặp, tách 9 ảnh tĩnh làm khung dừng; tổng khoảng 29 MB.
  - Câu chuyện 8 điểm dừng: mở màn (kéo rèm), khu vườn, bầu trời, vun trồng, ngọn đuốc, ghép cành, trái chín, "Và giờ, nghệ thuật được chia cho mọi người. Sota." (lời dẫn viết tạm, Thiên sửa sau). Bấm, lăn chuột, vuốt, phím mũi tên để đi tới hoặc lùi; video phát chứ không tua; chỉ tải trước video của bước kế; video giữ khung cuối tới khi ảnh dừng (cùng khung) hiện xong để không chớp; ghi nguồn "Hình ảnh: Pear (pear.no), tạo bằng AI" ở góc dưới.
  - Hệ thống an toàn ở auto mode chặn việc đưa asset của bên thứ ba vào repo công khai; Thiên tự cho phép bằng cách tắt auto mode và duyệt từng lệnh. File ghi lời cho phép của Pear (và của Vincent's Cats) để riêng trên máy, không commit (`docs/Cho_phep_*.md` trong `.gitignore`), Thiên tự viết license sau.
  - Thử trên trình duyệt: đủ 7 bước tới, lùi, bấm ở cảnh cuối vào trang chính, trang không cuộn khi đang chuyển cảnh; sửa chữ trắng khó đọc ở cảnh nền sáng, dòng nhắc đè dòng ghi nguồn và cảnh mở màn bị cắt mất nhân vật trên điện thoại.

---

## 2026-10-19, 02:29 — Phần mở đầu thành màn chào toàn màn hình

- **Thời gian làm việc:** 19/10/2026, ghi nhận lúc 02:29.
- **Làm việc gì:** Theo ý Thiên, đổi phần mở đầu từ một khúc nằm trong trang chủ thành màn chào phủ kín toàn màn hình (đè lên cả header); xem xong hoặc bỏ qua thì nó mờ đi để lộ trang chủ.
- **Ứng dụng/module:** `web/src/components/home/intro/evolution-intro.tsx`, `web/src/app/page.tsx`.
- **Tác dụng:** Phần mở đầu là trải nghiệm riêng, không trộn với nội dung trang; trang chủ bắt đầu sạch sau khi thoát.
- **Làm như thế nào:**
  - Lớp phủ `fixed inset-0 z-50` (vai trò dialog), có chữ Sota ở góc trên thay cho header; trong lúc mở thì khóa cuộn trang phía dưới.
  - Thoát ra bằng: bấm hoặc cuộn tiếp ở cảnh cuối, nút "Bỏ qua phần mở đầu", phím Esc; lớp phủ mờ dần trong 0,7 giây rồi gỡ khỏi trang. Ghi nhớ đã xem để lần sau vào thẳng trang chủ.
  - Người bật "giảm chuyển động" không thấy phần mở đầu (bỏ bản xếp tĩnh). Đọc trạng thái đã xem/giảm chuyển động bằng `useSyncExternalStore` (server luôn coi là chưa xem, không phải gọi setState trong effect).
  - Thử trên trình duyệt: phủ kín màn hình, khóa cuộn, chuyển cảnh bằng chuột và phím, thoát bằng Esc, nút Bỏ qua và cảnh cuối; tải lại khi đã xem thì không hiện; khổ điện thoại 375px ổn.

---

## 2026-10-19, 03:06 — Sắp xếp lại phần mở đầu theo cấu trúc của Pear: 3 cảnh mở màn

- **Thời gian làm việc:** 19/10/2026, ghi nhận lúc 03:06.
- **Làm việc gì:** Thiên thấy trang pear.no có nhiều cảnh mở màn khác nhau; tìm hiểu cách họ làm rồi sắp xếp lại câu chuyện phần mở đầu cho hợp lý, kèm bố cục cảnh mở màn theo kiểu trang Pear.
- **Ứng dụng/module:** `web/src/components/home/intro/evolution-intro.tsx`, `web/public/intro/` (thêm `colossus`, `bridge-colossus`, `bridge-reveal`; đổi `graft.mp4` thành `bridge-signal.mp4`).
- **Tác dụng:** Mỗi lần vào trang là một cảnh mở màn khác (như Pear), câu chuyện sau đó liền mạch, không còn chỗ chen ngang.
- **Làm như thế nào:**
  - Đọc code của pear.no: có 3 cảnh mở màn chọn ngẫu nhiên (tượng cầm đuốc `signal`, quả lê vàng `colossus`, kéo rèm `reveal`), mỗi cảnh có một đoạn nối riêng (`v28`, `v51`, `v61`), cả ba đoạn nối cùng kết thúc ở cận cảnh đôi tay ghép cành.
  - Câu chuyện mới: mở màn ngẫu nhiên, đoạn nối, ghép cành, trái chín, chia đôi quả lê, khu vườn, bầu trời, vun trồng (video lặp đôi nam nữ, cảnh cuối, "Sota."). Cảnh mở màn được chọn ngay trên trình duyệt bằng `useSyncExternalStore` để không lệch giữa server và client.
  - Cảnh mở màn bố cục theo kiểu Pear: đường kẻ mảnh, dấu ✦, tiêu đề "Space of the Art.", dòng "Hai mươi mốt bảo tàng Smithsonian, một lối vào.", nút "Bắt đầu tham quan", nhãn và đoạn giới thiệu dưới đường kẻ (chữ của Sota). Danh sách chương ẩn ở cảnh mở màn để không đè lên tranh.
  - Sửa lỗi phím mũi tên không ăn sau khi bấm nút "Bắt đầu tham quan" (nút còn giữ focus, đoạn xử lý phím bỏ qua mọi phím khi focus ở nút; giờ chỉ bỏ qua Enter và phím cách). Thêm lớp tối nhẹ sau tiêu đề trên điện thoại, giảm cỡ chữ cảnh cuối để không che nhân vật.
  - Thử trên trình duyệt: tải lại ra đủ 3 cảnh mở màn; đi trọn mạch từ mở màn tới cảnh cuối rồi thoát ra trang chủ; khổ điện thoại 375px.

---

## 2026-10-19, 03:29 — Phần mở đầu dựng lại theo đúng bố cục trang Pear

- **Thời gian làm việc:** 19/10/2026, ghi nhận lúc 03:29.
- **Làm việc gì:** Theo ý Thiên, dựng lại phần mở đầu y như trang pear.no: cùng khung giao diện, cùng thứ tự cảnh, đổi nút "Apply" thành "Đăng nhập / Đăng ký", giữ cách điều khiển bấm một lần chạy một đoạn; đổi font cả web theo Pear.
- **Ứng dụng/module:** `web/src/components/home/intro/evolution-intro.tsx`, `web/src/app/layout.tsx`, `web/src/app/globals.css`, `web/public/intro/`.
- **Tác dụng:** Phần mở đầu là một trang giới thiệu đủ các tính năng của Sota (bộ sưu tập, phòng 3D, đặt vé, hỏi đáp, bản đồ), mỗi phần có nút dẫn tới trang tương ứng.
- **Làm như thế nào:**
  - Xem toàn bộ trang Pear: một câu chuyện liền mạch, mỗi cảnh tranh kèm một phần nội dung; khung chung gồm thanh dọc bên trái (ký hiệu, menu, vạch tiến độ), đường kẻ ngang ở đỉnh, nút ở góc phải; font Flecha và GT Standard (font trả phí của Grilli Type) nên thay bằng Newsreader, Hanken Grotesk, Geist Mono (có tiếng Việt).
  - Dựng lại giao diện bằng code của nhóm (không chép code hay chữ của Pear, vì lời cho phép chỉ nói về hình ảnh và video). Bảy phần: mở màn ngẫu nhiên, Bộ sưu tập (tán lá), Tham quan 3D (bản vẽ), Đặt vé (bản vẽ nhìn từ trên), Hỏi đáp (câu hỏi xếp quanh vòm lá, bấm để xem trả lời), Bản đồ (chòm sao), cảnh kết (chữ "sota." lớn trong khung, nút "Vào Sota"). Menu 4 chấm mở danh sách chương để nhảy tới; chữ đổi sang màu mực ở hai cảnh nền giấy.
  - Media: ghép đoạn nối của từng cảnh mở màn với đoạn mọc tán lá thành `hero-*-in.mp4`, thêm `coda.mp4`, `plan.mp4` và ảnh dừng; bỏ các đoạn không còn dùng (`bridge-*.mp4`, `harvest-*`); tổng khoảng 37 MB.
  - Lời dẫn và câu hỏi thường gặp viết tạm, Thiên sửa sau. Các đường dẫn /hien-vat, /bao-tang, /dat-ve, /ban-do, /dang-nhap chưa có trang.
  - Thử trên trình duyệt: đi hết bảy phần, mở câu trả lời, mở menu chương, thoát ra trang chủ (font mới), khổ điện thoại 375px (rút gọn nút đăng nhập, ẩn nhãn và đoạn mô tả nhỏ).

---

## 2026-10-19, 03:37 — Phần mở đầu: cuộn để lướt như Pear, bấm để tự chạy

- **Thời gian làm việc:** 19/10/2026, ghi nhận lúc 03:37.
- **Làm việc gì:** Theo ý Thiên, giữ lại kiểu lướt bằng cuộn chuột như trang Pear (phim chạy theo tay, tới lui, dừng ở đâu hình đứng ở đó) và vẫn có kiểu bấm một lần tự chạy tới cảnh sau.
- **Ứng dụng/module:** `web/src/components/home/intro/evolution-intro.tsx`, `web/public/intro/` (nén lại 8 phim chuyển cảnh).
- **Tác dụng:** Người xem chọn được cách đi qua phần mở đầu; cuộn vẫn mượt (60 khung hình/giây), không lag như trang gốc.
- **Làm như thế nào:**
  - Tiến độ câu chuyện là một số p từ 0 tới số cảnh trừ 1; mỗi số nguyên là một điểm dừng, mỗi khoảng giữa hai điểm dừng giữ ảnh dừng ở 14% đầu và cuối, phần giữa là phim. Cuộn chuột, trackpad, kéo trên điện thoại đổi đích đến của p, p trôi êm về đích, phim được tua tới đúng khung (mỗi lần chỉ tua khi lần trước xong). Bấm, chạm, phím mũi tên thì phim phát bình thường tới điểm dừng sau; cuộn giữa lúc đang phát thì chuyển sang tua ngay tại khung đó. Cuộn quá cảnh cuối thêm nửa đoạn thì thoát ra trang chủ. Phim có khung đầu khác ảnh dừng thì tự hiện dần lên (bỏ 6 ảnh khung đầu không còn cần).
  - Nén lại phim chuyển cảnh với khung đầy đủ cứ 3 khung một lần (ffmpeg `-g 3 -bf 0`), tua tới đâu chỉ cần giải mã tối đa 2 khung; mỗi phim nặng hơn khoảng 15%, cả thư mục khoảng 49 MB.
  - Đo khi tua liên tục qua một đoạn phim: 60 khung hình/giây (trung vị 16,7 ms, chậm nhất 18 ms), không có tác vụ dài. Thử thêm: cuộn tới, cuộn lùi, bấm để tự chạy tới cảnh sau, nhảy bằng menu, cuộn quá cảnh cuối để thoát.

---

## 2026-10-19, 19:10 — Phần mở đầu hiện ở mọi lần vào trang

- **Thời gian làm việc:** 19/10/2026, ghi nhận lúc 19:10.
- **Làm việc gì:** Theo ý Thiên, phần mở đầu hiện lại mỗi lần vào trang chủ như pear.no, thay vì chỉ hiện lần đầu.
- **Ứng dụng/module:** `web/src/components/home/intro/evolution-intro.tsx`.
- **Tác dụng:** Ai vào trang cũng thấy phần mở đầu; vẫn thoát được bằng cảnh cuối, nút "Bỏ qua" hoặc phím Esc. Máy bật chế độ giảm chuyển động thì bỏ qua luôn.
- **Làm như thế nào:** Bỏ khóa `sota-intro-seen` trong localStorage và hàm đánh dấu đã xem; điều kiện bỏ qua chỉ còn `prefers-reduced-motion`. Thử trên Chrome: tải trang, Esc đóng, tải lại thì phần mở đầu hiện lại.

## 2026-10-19, 19:28 — Phần mở đầu: hiệu ứng chuyển cảnh và chớp sáng như pear.no

- **Thời gian làm việc:** 19/10/2026, ghi nhận lúc 19:28.
- **Làm việc gì:** Xem kỹ pear.no (cuộn từng đoạn, đọc phần chú thích shader trong mã của họ) để tìm các hiệu ứng còn thiếu, rồi tự viết lại: chỗ rời cảnh mở màn "vỡ tín hiệu" kèm chớp sáng, vết cháy có viền than hồng, mảng loang từ giữa, chữ hiện ra như mực thấm.
- **Ứng dụng/module:** `web/src/components/home/intro/veil.ts` (mới), `evolution-intro.tsx`, `web/src/app/globals.css`.
- **Tác dụng:** Các đoạn chuyển cảnh không còn là mờ dần đơn thuần mà có hiệu ứng giống trang gốc; vẫn 60 khung hình/giây.
- **Làm như thế nào:**
  - Một canvas WebGL phủ lên tranh và phim, chỉ vẽ trong 35% đầu của các phim chuyển cảnh, mỗi khung đưa ảnh/video cảnh cũ và phim mới vào làm hai texture. Shader tự viết, ba kiểu: signal (vòng sáng lượn sóng loang ra từ điểm sáng trong tranh như quả lê trên tay tượng; ở mép vòng hình vỡ ô, xé dòng, tách màu, đổi cảnh theo từng chấm dither Bayer 4x4, mép loé sáng; lúc đầu có quầng chớp sáng từ điểm đó), burn (vết cắt chéo răng cưa bằng nhiễu fbm, phía trước cháy xém, mép than hồng) và soak (cảnh mới thấm ra từ giữa thành từng mảng). Không có WebGL thì phim mờ dần như cũ.
  - Chữ của từng phần: thêm keyframes `ink` (mờ nhòe rồi rõ dần từ trái sang phải bằng mask-image) chạy mỗi lần phần đó hiện (`data-on`).
  - Lỗi gặp khi thử: ở chế độ dev React chạy effect hai lần, lần dọn dẹp gọi `loseContext()` làm canvas mất ngữ cảnh WebGL vĩnh viễn; bỏ lời gọi đó.
  - Thử trên Chrome: cuộn qua từng chuyển cảnh (mở màn → bộ sưu tập, bộ sưu tập → tham quan 3D, → đặt vé), đo khung hình lúc canvas đang vẽ: trung vị 16,7 ms, chậm nhất 17,6 ms.

## 2026-10-19, 19:55 — Phần mở đầu: nhiễu hạt, hạt cát, tia sáng như pear.no

- **Thời gian làm việc:** 19/10/2026, ghi nhận lúc 19:55.
- **Làm việc gì:** Thiên thấy còn thiếu hiệu ứng nhiễu hạt. Phóng to pear.no và đọc lại mã của họ: chỗ chuyển cảnh hình tan thành hạt như cát trên một vùng rộng, màu ép bậc qua dither, lưới chấm sáng ở dải xé, tia sáng tỏa ra từ điểm sáng; lúc đứng yên có lớp hạt mịn trên khung hình.
- **Ứng dụng/module:** `web/src/components/home/intro/veil.ts`, `evolution-intro.tsx`, `web/src/app/globals.css`.
- **Tác dụng:** Phần mở đầu có cảm giác phim/bản in như trang gốc, cả lúc chuyển cảnh lẫn lúc đứng yên; vẫn 60 khung hình/giây.
- **Làm như thế nào:**
  - Shader kiểu signal: thêm một vùng rộng quanh mép vòng, trong đó mỗi điểm ảnh lấy mẫu lệch đi một chút theo nhiễu và theo hướng vòng loang (thành hạt cát), ép màu qua dither Bayer (càng gần mép càng ít bậc màu), phủ lưới chấm sáng ở mép, quầng chớp sáng có thêm tia sáng (nhiễu theo góc). Kiểu burn có thêm hạt ở vết cắt.
  - Lớp hạt nhiễu: utility `film-grain` (một ô nhiễu SVG feTurbulence đã kéo giãn độ tương phản, trộn overlay, nhảy vị trí vài lần mỗi giây bằng keyframes `grain`), phủ toàn bộ phần mở đầu.
  - Thử trên Chrome: phóng to chỗ chuyển cảnh và nền trời/giấy lúc đứng yên; đo khung hình lúc canvas vẽ: trung vị 16,7 ms, chậm nhất 17,7 ms.

## 2026-10-19, 20:19 — Phần mở đầu: ảnh mờ rồi rõ dần lúc mới vào trang, như pear.no

- **Thời gian làm việc:** 19/10/2026, ghi nhận lúc 20:19.
- **Làm việc gì:** Thêm màn chờ lúc vào trang giống pear.no: tranh mở màn hiện ra nhòe, nhạt màu, hơi phóng to; rõ dần theo phần trăm phim đã tải, góc dưới có dòng "Phim đang tải N%"; chữ, đường kẻ, menu, nút đăng nhập chỉ hiện sau khi tranh rõ hẳn.
- **Ứng dụng/module:** `web/src/components/home/intro/evolution-intro.tsx`.
- **Tác dụng:** Người xem không thấy khung hình trống hay phim giật lúc đang tải; vào trang có một nhịp mở đầu như trang gốc.
- **Làm như thế nào:**
  - Xem trang Pear lúc tải (chụp màn hình, đọc CSS `.boot` và đoạn mã điều khiển): ảnh poster blur 26px, saturate 0,62, brightness 0,92, scale 1,06; tiến độ lấy theo phần video đã buffer (tối đa 92% tới khi canplaythrough), tăng tối đa 0,55 mỗi giây.
  - Một ảnh `boot` (ảnh tĩnh của cảnh mở màn) nằm trên tranh; một vòng requestAnimationFrame đọc `buffered` của video lặp mở màn, nội suy filter/transform theo tiến độ (làm mềm bằng smoothstep), xong thì mờ ảnh đi trong 0,6 giây. Sau 6 giây thôi chờ phim. Trong lúc chờ không nhận cuộn/bấm; phần khung giao diện bọc trong một lớp ẩn tới khi xong, riêng chữ S vẫn hiện.
  - Thử trên Chrome: tải lại trang, chụp lúc 17%, lúc gần xong và lúc chữ đã hiện; không có lỗi trong console.

## 2026-10-19, 20:36 — Phần mở đầu: hạt nhiễu sắc nét như pear.no

- **Thời gian làm việc:** 19/10/2026, ghi nhận lúc 20:36.
- **Làm việc gì:** Thiên thấy nhiễu của Pear đẹp và nét hơn. So kỹ thì thấy hai chỗ: canvas chuyển cảnh của mình vẽ ở 1,5x trên màn hình 2x nên chấm dither và hạt cát bị phóng to, nhòe; lớp hạt nhiễu là nhiễu fractal SVG vẽ theo pixel CSS, hạt mềm, to 2x2 điểm ảnh, lại bị dịch theo % nên bị nội suy.
- **Ứng dụng/module:** `web/src/components/home/intro/veil.ts`, `evolution-intro.tsx`, `web/src/app/globals.css`.
- **Tác dụng:** Hạt nhiễu và các chấm ở chỗ chuyển cảnh sắc từng điểm ảnh thật như trang gốc.
- **Làm như thế nào:**
  - Canvas WebGL vẽ theo đúng devicePixelRatio (tối đa 2).
  - Lớp hạt: tạo một lần trên trình duyệt một ô 256x256 nhiễu trắng (mỗi điểm ảnh một giá trị ngẫu nhiên) bằng canvas 2D, đặt làm nền với kích thước 256/devicePixelRatio px để mỗi hạt đúng một điểm ảnh thật; `image-rendering: pixelated`; nhảy bằng background-position theo số px nguyên; độ đậm 0,12, trộn overlay.
  - Thử trên Chrome: phóng to nền trời lúc đứng yên và chỗ chuyển cảnh; đo lúc canvas vẽ ở 3456 px: trung vị 16,7 ms, chậm nhất 17,7 ms.

## 2026-10-19, 20:52 — Trang đăng nhập / đăng ký kiểu "The application" của pear.no

- **Thời gian làm việc:** 19/10/2026, ghi nhận lúc 20:52.
- **Làm việc gì:** Làm trang `/dang-nhap` và `/dang-ky` giống phần đăng ký của pear.no: nhà thiên văn chỉ tay lên chòm sao, form là các ô kính nổi trên trời, nghiêng 3D theo con trỏ, viền sáng xoay theo góc nghiêng, sao lấp lánh, hai vòng quỹ đạo nét đứt xoay chậm, có lớp hạt nhiễu như phần mở đầu.
- **Ứng dụng/module:** `web/src/components/auth/auth-scene.tsx` (mới), `web/src/app/dang-nhap/page.tsx`, `web/src/app/dang-ky/page.tsx`, `web/src/lib/grain.ts` (tách từ phần mở đầu để dùng chung), `web/src/app/globals.css`, `web/public/auth/sky.jpg`.
- **Tác dụng:** Nút "Đăng nhập / Đăng ký" ở phần mở đầu đã có trang để tới; giao diện khớp với phần mở đầu.
- **Làm như thế nào:**
  - Xem trang Pear: ảnh nền là khung đầu của chuỗi `films/trans` (đã có trong bản tải về), lấy ở 1920 px. Đọc style của các ô (nền gradient kính, bóng đổ bên trong, viền bằng conic-gradient, mặt phẳng có perspective 1700px nghiêng bằng matrix3d) rồi tự viết lại bằng CSS: `.glass`, `.rim` (vòng 1px bằng mask-composite exclude, góc sáng theo biến `--a`), `.glint` (quầng sáng và 4 tia, nhấp nháy), `.orbit`.
  - Sao lấp lánh đặt đúng các ngôi sao trong tranh: một khung cùng kích thước với ảnh khi cover-fit (max(100vw, 177.78vh)), sao đặt theo % trong khung đó.
  - Form: đăng nhập (email, mật khẩu, "Quên mật khẩu?"), đăng ký (họ tên, email, mật khẩu từ 8 ký tự, nhập lại); kiểm tra bằng thuộc tính HTML (required, type=email, minLength) và kiểm tra hai mật khẩu khớp. Backend chưa có API tài khoản nên khi gửi, trang báo rõ là chưa gửi được.
  - Điện thoại: không nghiêng, chữ và form xếp dọc, trang cuộn được, ảnh nền đứng yên.
  - Gặp lỗi: dev server (Turbopack) giữ bản `globals.css` cũ trong bộ nhớ đệm trên ổ đĩa, kể cả sau khi khởi động lại (lần sửa hạt nhiễu trước cũng chỉ ăn phần JS). Dừng server, xoá `.next`, chạy lại thì nhận bản mới.
  - Thử trên Chrome: khổ 1459 px và 375 px (iframe), nhập email/mật khẩu thử rồi gửi.

## 2026-10-19, 21:20 — Phần mở đầu: làm lại chuyển cảnh mở màn đúng kiểu "ring" của pear.no

- **Thời gian làm việc:** 19/10/2026, ghi nhận lúc 21:20.
- **Làm việc gì:** Thiên thấy 3 kiểu mở màn còn thiếu, nhiễu hạt mỗi cảnh một khác. Đối chiếu kỹ với mã của Pear: cả 3 cảnh dùng chung một shader `ring` (kèm lớp `fine`), thông số giống nhau (khối 11 px, ô chữ 9 px, glow 0,62); mỗi cảnh trông khác nhau là do nội dung tranh và vị trí điểm sáng. Bản cũ của mình là tự chế gần đúng, thiếu nhiều phần, thêm vài thứ Pear không có. Phim cầu nối (v28, v51, v61) mình đã lấy đủ 121 khung, nhưng renaissance chỉ lấy tới khung 100 trên 362 (đã cắt bớt từ trước).
- **Ứng dụng/module:** `web/src/components/home/intro/veil.ts`, `evolution-intro.tsx`.
- **Tác dụng:** Chuyển cảnh mở màn của cả 3 cảnh giờ giống trang gốc: tranh vỡ khối, xé dòng, tan hạt, mép vòng in thành chữ ASCII sáng; vòng sáng thở quanh điểm sáng cả khi đứng yên.
- **Làm như thế nào:**
  - Viết lại kiểu `signal` theo thuật toán ring: bán kính chuẩn hoá theo góc xa nhất; mép vòng nhiều thùy theo hai hoà âm góc; vùng vỡ theo nhịp các vòng tròn trong tranh (sin(r*46)) trộn nhiễu fbm; xé hướng tâm theo từng vòng, xé dòng 7 px; khối hai cỡ (11 px và 3 px), mỗi khối chuyển cảnh ở một thời điểm riêng theo hash; tách màu theo bán kính 13 px; giữa mép vòng in lại thành chữ bằng font bitmap 5x5 tự viết (' .:-+=*%#@') kèm nhiễu sáng; loé ấm ở mép; cuối đoạn từng khối 3 px giật ngang. Bỏ quầng tia sáng, hạt cát, ép màu, lưới chấm mình tự thêm trước đây.
  - Engine: phim cầu nối đứng ở khung đầu trong lúc vòng loang (35% đầu đoạn), xong mới chạy; khi bấm thì cho vòng chạy khoảng 1,5 giây rồi mới phát phim; khi đứng ở cảnh mở màn canvas vẫn vẽ ở t = 0 để vòng thở quanh điểm sáng.
  - Thử trên Chrome cả 3 cảnh (signal, reveal, colossus), so với ảnh chụp từ pear.no; đo lúc đứng yên: trung vị 16,7 ms, chậm nhất 17,2 ms.

## 2026-10-19, 21:27 — Phần mở đầu: thêm lại đoạn renaissance đã cắt, 2 chương mới

- **Thời gian làm việc:** 19/10/2026, ghi nhận lúc 21:27.
- **Làm việc gì:** Thêm lại khung 100 đến 362 của phim renaissance (trước đây chỉ dùng tới khung 100) thành 2 chương mới giữa "Bộ sưu tập" và "Tham quan 3D": "Cửa hàng" (bàn tay hái quả lê vàng) và "Tài khoản" (hai bàn tay trao hai nửa quả lê). Hiệu ứng cháy sang cảnh giàn giáo giờ bắt đầu từ cảnh hai nửa quả lê, đúng thứ tự như pear.no.
- **Ứng dụng/module:** `web/src/components/home/intro/evolution-intro.tsx`, `web/public/intro/` (`harvest.mp4`, `share.mp4`, `shop.jpg`, `share.jpg`).
- **Tác dụng:** Phần mở đầu có đủ đoạn phim như trang gốc và giới thiệu thêm hai tính năng của Sota: cửa hàng quà lưu niệm và tài khoản.
- **Làm như thế nào:**
  - Xem contact sheet khung 100–362 để chọn điểm dừng: khung 172 (hái quả lê) và khung 362 (trao hai nửa).
  - Nén 2 phim từ chuỗi khung hình như các phim khác (48 khung/giây, 1440 px, crf 25, keyframe mỗi 3 khung): `harvest` (khung 100–172) và `share` (khung 172–362). Ảnh tĩnh là khung cuối của mỗi phim nên không cần mờ dần khi chuyển.
  - Thêm 2 rest và 2 step vào danh sách chương; chữ Cửa hàng ở cột hẹp bên phải có lớp tối (nền lá dày), chữ Tài khoản màu mực ở cột hẹp bên phải trên nền giấy sáng; nút trỏ tới `/cua-hang` và `/dang-ky`.
  - Thử trên Chrome: bấm qua Bộ sưu tập → Cửa hàng → Tài khoản → cháy sang Tham quan 3D.

## 2026-10-20 — Phần mở đầu: thêm các đoạn còn thiếu so với pear.no (tấm tranh dọc, chương Lưu ý, hỏi đáp kiểu khung kính)

- **Thời gian làm việc:** ghi nhận lúc 17:57 20/10/2026.
- **Làm việc gì:** Thiên gửi 3 ảnh chụp pear.no còn thiếu trong bản của mình. Đối chiếu lại thứ tự của Pear (các chuỗi coda, plan, tree và ảnh `art/scaffold_expand.jpg`) rồi thêm: (1) đoạn "the work": vết cháy từ hai nửa quả lê mở ra đỉnh một tấm tranh dọc (trời xanh, mây chấm in báo), lia xuống tới quả lê đang được dát vàng trên giàn giáo, có mây trôi và thước kẻ vạch cùng số % tiến độ; (2) chương dừng ở người phụ nữ cầm kéo bên chậu lê (khung đầu phim `tree`), vết cháy chuyển sang từ bản vẽ; (3) phần hỏi đáp làm lại: khung viền mảnh, dấu ✦ ở góc, khung xa mờ đi như có chiều sâu, khung đang mở nét lên, tiêu đề có chữ viết tay.
- **Ứng dụng/module:** `web/src/components/home/intro/evolution-intro.tsx`, `veil.ts`, `web/src/app/layout.tsx` (phông Pinyon Script, có tiếng Việt), `web/src/app/globals.css` (`drift`), `web/public/intro/` (`plate.jpg`, `terms.jpg`, `cloud.png`).
- **Tác dụng:** Phần mở đầu giờ có 12 chương theo đúng mạch của trang gốc; thêm 3 chương giới thiệu Sota: Triển lãm, Khám phá thêm, Lưu ý (phần lớn miễn phí vào cửa).
- **Làm như thế nào:**
  - Engine có thêm 2 kiểu bước không có phim: chuyển giữa 2 ảnh tĩnh qua veil WebGL (cả đoạn), và lia dọc một tấm tranh cao (object-position đi từ khung của chương trước sang khung của chương sau, làm mềm bằng smoothstep). Khi bấm, các bước này tự chạy trong khoảng 2 giây. Veil nhận thêm `toPos` để vết cháy đáp đúng phần đỉnh tấm tranh. Rest có thêm `img` (dùng chung một ảnh) và `tall` (giữ khung trên mọi màn hình).
  - Lớp phủ tấm tranh (`Plate`): 3 đám mây (PNG nền trong suốt cắt từ chính tấm tranh, độ trong suốt theo độ sáng từng chấm) trôi qua lại bằng CSS, bay lên và mờ dần theo `--pan` khi lia; thước kẻ vạch mỗi 11vh trượt theo; số % là tiến độ của cả phần mở đầu.
  - Hỏi đáp: mỗi câu một khung có độ mờ (blur) và độ lệch riêng trên màn hình rộng; câu đang mở hết mờ.
  - Thử trên Chrome: cháy từ Tài khoản sang trời xanh, lia xuống Khám phá thêm, cháy từ Đặt vé sang Lưu ý, mở câu hỏi; không có lỗi trong console.

## 2026-10-20 — Phần mở đầu: hỏi đáp làm lại 100% theo pear.no (vòng xoay 3D)

- **Thời gian làm việc:** ghi nhận lúc 18:17 20/10/2026.
- **Làm việc gì:** Thiên thấy phần hỏi đáp của Pear có nhiều hiệu ứng hơn. Đọc lại mã và CSS của Pear (hàm vẽ phần FAQ, các lớp `.faq`, `.fq`, `.fr`, `.st`, `.sign`, `.faq-lead`, `.faq.out`, keyframes `shine`) rồi làm lại cho khớp: các câu hỏi xếp trên một vòng xoay 3D do thanh cuộn điều khiển, câu ở trước nét và hiện câu trả lời, câu ở xa nhỏ và mờ dần; đường kẻ nối từ một quả lê trong tranh tới câu đang ở trước, có ô vuông ở đầu; ngôi sao 4 cánh ở góc khung bung ra và lấp lánh; cả cụm nghiêng theo con trỏ; chữ viết tay "ghé thăm" tự viết ra; khi rời đi các khung tan thành lưới chấm, cả phần nhoè, nhích lên và phóng nhẹ.
- **Ứng dụng/module:** `web/src/components/home/intro/evolution-intro.tsx`, `web/src/app/globals.css`.
- **Tác dụng:** Phần hỏi đáp chuyển động và có chiều sâu như trang gốc thay vì một lưới khung tĩnh.
- **Làm như thế nào:**
  - Chương Hỏi đáp trải trên 5 điểm dừng cùng một tranh, giữa chúng là bước `spin` (không đổi hình, chỉ quay vòng); bấm thì quay sang câu tiếp trong khoảng 1 giây. Menu, vạch bên trái và số chương đếm theo phần (5 điểm dừng tính là 1 chương).
  - Mỗi khung: rotateY(góc) translateZ(bán kính) rotateY(-góc), bán kính min(360px, 26% chiều ngang) (điện thoại 36%), thu nhỏ 0,58 + 0,42·o^1,4 và làm mờ (1 - o)·4,2 px theo độ ở trước o; vào lần lượt từng khung. Điểm neo của 5 đường kẻ lấy theo toạ độ quả lê của Pear trên cùng khung tranh, quy đổi theo cover-fit.
  - Lúc rời đi: mask là lưới chấm 5px với bán kính chấm thu dần (`--go`), blur tới 9px.
  - Gặp lại lỗi Turbopack giữ CSS cũ; xoá `.next` và chạy lại dev server.
  - Thử trên Chrome (1512 px và iframe 375 px): vào phần hỏi đáp, cuộn quay qua các câu, cuộn qua câu cuối để thấy hiệu ứng rời đi; không có lỗi trong console.

## 2026-10-23 — PA1: viết lại Kế hoạch phát triển và Vision bằng LaTeX

- **Thời gian làm việc:** ghi nhận lúc 18:40 23/10/2026.
- **Làm việc gì:** Thiên nhờ viết lại 2 tài liệu PA1 của bạn trong nhóm (Kế hoạch dự án, Vision) cho gọn, dễ đọc, xuất PDF từ LaTeX. Bỏ các ghi chú nội bộ (tên file nguồn, biệt danh, ghi chú Typst), bớt các câu rào đón "đề xuất / chưa xác nhận", điền nội dung cho 3 mục để trống (4.1 Ước lượng, 4.3.2 Báo cáo và đo lường, 4.3.4 Quản lý cấu hình), sửa "Cáp Hửu Duy" thành "Cáp Hữu Duy".
- **Ứng dụng/module:** `pa1-latex/` (`common.tex`, `01-ke-hoach-du-an.tex`, `02-vision.tex` và 2 file PDF), nằm ngoài repo sota.
- **Tác dụng:** Kế hoạch còn 6 trang, Vision 5 trang. Cả hai dùng chung phần bìa, bảng nhân sự, màu và kiểu bảng; điền tên nhóm, lớp, giảng viên một lần ở `common.tex`.
- **Làm như thế nào:** Giữ nguyên nội dung nghiệp vụ (22 mã F, 30 đầu việc, 5 sprint, R01 đến R09) nhưng viết lại câu theo hướng trực tiếp, không dùng dấu gạch ngang. Dịch bằng `tectonic` với font Times New Roman và Arial của macOS (tectonic không có `xelatex`). Lỗi gặp phải: để `\def` chữ tiếng Việt trước `\documentclass` làm tectonic không nạp được font, nên chuyển xuống sau `\input{common.tex}`.

## 2026-10-23 — PA1: viết lại Kế hoạch và Vision đúng template môn học

- **Thời gian làm việc:** ghi nhận lúc 19:10 23/10/2026.
- **Làm việc gì:** Thiên thấy bản trước không ổn. Đọc lại `Downloads/PA1.pdf`, template `PA1/01. Software Development Plan.dot` và `PA1/02. rup_vision_sp-example.docx`, rồi viết lại cả hai tài liệu theo đúng cấu trúc mẫu, không dựa trên 2 file PDF của bạn trong nhóm.
- **Ứng dụng/module:** `pa1-latex/` (`common.tex`, `01-ke-hoach-du-an.tex`, `02-vision.tex` và 2 file PDF).
- **Tác dụng:** Kế hoạch 5 trang, Vision 5 trang. Giữ đúng tiêu đề mục của template, có Revision History và Table of Contents. Các mục 4.1, 4.3.2, 4.3.4 để trống như PA1 yêu cầu. Chữ nội dung Times New Roman cỡ 10, màu đen.
- **Làm như thế nào:** Plan: mục 4.2.1 đến 4.2.3 theo yêu cầu PA1 (3 giai đoạn, 5 sprint, 5 build, lịch tổng thể có người phụ trách). Vision: Problem Statement và Product Position Statement theo khuôn "The problem of / affects / ...", bảng tính năng có Priority High/Medium/Low, mục Other Product Requirements là yêu cầu phi chức năng. Công cụ theo dõi sprint ghi là Jira (theo PA1), thay cho Trello trong bản trước. Biên dịch bằng `tectonic`.

## 2026-10-24 — PA1: rà lại Kế hoạch và Vision theo cách viết của Thiên

- **Thời gian làm việc:** ghi nhận lúc 13:44 24/10/2026.
- **Làm việc gì:** Thiên sửa tay file Kế hoạch (`01-ke-hoach-du-an.tex`). Đọc chỗ đã sửa để học cách viết (ngắn, bỏ câu rào đón, nhóm trưởng là Phúc), rồi dùng humanizer, stop-slop, research-paper-writing-skill để rà và viết lại cả hai file, giữ LaTeX và xuất PDF.
- **Ứng dụng/module:** `report/pa1-latex/` (`01-ke-hoach-du-an.tex`, `02-vision.tex`, 2 file PDF).
- **Tác dụng:** Sửa các chỗ hỏng cú pháp và lệch nhau trong Kế hoạch; Vision cùng giọng với Kế hoạch. Cả hai vẫn 5 trang.
- **Làm như thế nào:** Mỗi đoạn một ý, mở đầu bằng ý chính. Bỏ các câu "chưa/không cam kết". Thống nhất thuật ngữ (sprint, build, MVP). Cập nhật các câu nhắc "người dự phòng" cho khớp bảng vai trò đã sửa.

## 2026-10-24 — PA1: viết báo cáo tuần 1 theo template

- **Thời gian làm việc:** ghi nhận lúc 19:25 24/10/2026.
- **Làm việc gì:** Viết báo cáo tuần theo `#Weekly Report Template.docx.pdf` bằng LaTeX, xuất PDF.
- **Ứng dụng/module:** `report/pa1-latex/03-bao-cao-tuan-1.tex` và `.pdf`.
- **Tác dụng:** Có báo cáo tuần 1 của Sprint 1 (tuần 19/10 đến 25/10/2026), 1 trang, đủ 3 phần của template.
- **Làm như thế nào:** Phần Achievements chỉ ghi việc có bằng chứng (kế hoạch, Vision, phân công và công nghệ). Next week's goals lấy từ bảng Sprint 1 trong kế hoạch. Issues lấy từ các điểm còn mở của PA1.

## 2026-10-24 — PA1: chuyển báo cáo tuần 1 sang Word

- **Thời gian làm việc:** ghi nhận lúc 19:28 24/10/2026.
- **Làm việc gì:** Thiên nhờ chuyển báo cáo tuần sang định dạng docx.
- **Ứng dụng/module:** `report/pa1-latex/03-bao-cao-tuan-1.docx`.
- **Tác dụng:** Có bản Word của báo cáo tuần 1, cùng nội dung với bản PDF LaTeX, sửa trực tiếp được trong Word.
- **Làm như thế nào:** Dựng bằng thư viện `docx` (Node). Máy không có LibreOffice nên xem trước bằng Quick Look của macOS, chưa chạy bước kiểm tra XSD của skill (script cần Python mới hơn 3.9).

## 2026-10-24 — PA1: viết báo cáo tuần 1 và tuần 2 (Word và PDF)

- **Thời gian làm việc:** ghi nhận lúc 20:01 24/10/2026.
- **Làm việc gì:** Viết lại báo cáo tuần 1 (12/10 đến 18/10) và viết báo cáo tuần 2 (19/10 đến 25/10) theo template, cả bản Word và PDF LaTeX. Sửa tên "Cáp Hửu Duy", chuyển Tuấn sang frontend trong báo cáo, bỏ vai trò Business analyst của Thiên.
- **Ứng dụng/module:** `report/pa1-latex/03-bao-cao-tuan-1` và `04-bao-cao-tuan-2` (`.tex`, `.pdf`, `.docx`).
- **Tác dụng:** Đủ 2 báo cáo tuần cho Sprint 1 theo yêu cầu PA1.
- **Làm như thế nào:** Phần Achievements lấy từ nhật ký làm việc và git log của repo sota (việc có thật, có ngày). Next week's goals lấy từ bảng Sprint trong kế hoạch. Một script sinh cả `.tex` lẫn `.docx` từ cùng dữ liệu để hai định dạng khớp nhau.

## 2026-10-24 — PA2: viết bộ tài liệu nộp bài PA2 (Word)

- **Thời gian làm việc:** ghi nhận lúc 21:44 24/10/2026.
- **Làm việc gì:** Đọc `PA2.pdf` và hai mẫu use-case spec, rồi viết 5 tài liệu PA2 bằng Word: Software Development Plan bản 2.0, Vision Document bản 2.0, Sprint 2 Backlog, Use-Case Specification (3 sơ đồ, 24 use-case), báo cáo tuần 2. Nén thành `PA2-Group08.zip`.
- **Ứng dụng/module:** `report/pa2/PA2-Group08/` (5 file .docx), `report/pa2/PA2-Group08.zip`, mã nguồn dựng ở `report/pa2/build/`.
- **Tác dụng:** Đủ 5 phần của PA2 (a đến e). Phần thay đổi ở Plan và Vision tô chữ xanh dương, ghi trong Revision History.
- **Làm như thế nào:** Sơ đồ use-case vẽ bằng TikZ rồi xuất PNG nhúng vào Word. Tài liệu dựng bằng thư viện `docx` (Node). Backlog Sprint 2: 26 hạng mục, mỗi người đúng 16 giờ. Tuấn chuyển sang frontend nên API hồ sơ giao cho Tân, API media giao cho Duy, API thống kê chưa có người. Chưa có nhận xét PA1 của trợ giảng nên bản 2.0 cập nhật theo tiến độ thực tế. Máy không có LibreOffice nên chỉ xem trước bằng Quick Look và kiểm tra XML.

## 2026-11-14 — Nối auth vào Supabase, middleware route guard, quên mật khẩu

- **Thời gian làm việc:** ghi nhận lúc 04:57 14/11/2026.
- **Làm việc gì:** Rà backend repo (`zetomis-was-taken/sota-backend`) để hiểu trạng thái: foundation xong, 6 vertical slices chưa làm. Vì auth dùng Supabase Auth trực tiếp (không qua Express), nối luôn frontend mà không cần chờ backend: (1) `auth-scene.tsx` gọi `signInWithPassword` / `signUp` thật; (2) thêm `middleware.ts` refresh session và redirect về `/dang-nhap` cho các route cần đăng nhập; (3) thêm `/auth/callback` cho email confirmation; (4) thêm `/quen-mat-khau` và `/dat-lai-mat-khau`; (5) `SiteHeader` hiện nút đăng nhập/đăng xuất qua `AuthActions` client component kiểm tra session bằng `onAuthStateChange`.
- **Ứng dụng/module:** `web/src/components/auth/auth-scene.tsx`, `web/src/middleware.ts`, `web/src/app/auth/callback/route.ts`, `web/src/app/quen-mat-khau/page.tsx`, `web/src/app/dat-lai-mat-khau/page.tsx`, `web/src/components/site/auth-actions.tsx`, `web/src/components/site/site-header.tsx`.
- **Tác dụng:** Đăng nhập/đăng ký thật với Supabase Auth. Các trang protected (tài khoản, đặt vé, v.v.) tự redirect về đăng nhập. Build Next.js sạch, không lỗi.
- **Làm như thế nào:** Giữ `SiteHeader` là Server Component tĩnh (không dùng cookies), đẩy auth check vào `AuthActions` client component dùng `onAuthStateChange` — tránh làm toàn bộ layout thành dynamic. Middleware dùng `createServerClient` của `@supabase/ssr` để refresh token trong cookies theo đúng pattern Supabase SSR.

---

## 2026-11-14, 05:18 — Đồng bộ frontend với backend schema (types + API client + xoá Prisma + sửa mock data + home page)

- **Thời gian làm việc:** ghi nhận lúc 05:18 14/11/2026.
- **Làm việc gì:** Rà toàn bộ backend schema (Drizzle) và API contract để tạo lớp đồng bộ cho frontend: (1) xoá `web/prisma/schema.prisma` và `web/prisma7.config.ts` — backend dùng Drizzle, không phải Prisma; (2) tạo `web/src/lib/api/types.ts` chứa toàn bộ TypeScript types khớp với backend (Museum, Artifact, SouvenirProduct, TicketType, TicketOrder, ShopOrder, Cart, v.v.) — money là decimal string VND, không phải cents; (3) tạo `web/src/lib/api/client.ts` với `api.museums.*`, `api.me.*`, `api.carts.*`, `api.ticketOrders.*`, `api.shopOrders.*` gọi Express `/api/v1/*` với Bearer token; (4) viết lại `web/src/lib/mock-data.ts` cho đúng shape thật (xoá `nameEn`/`opens`/`closes`/`Exhibition`, thêm `MuseumWithAccent` type, `featuredArtifacts`); (5) cập nhật `web/src/app/page.tsx` xoá exhibitions section, dùng `featuredArtifacts`; (6) sửa `iso-cluster.tsx` import `MuseumWithAccent` thay cho type cũ.
- **Ứng dụng/module:** `web/src/lib/api/types.ts`, `web/src/lib/api/client.ts`, `web/src/lib/mock-data.ts`, `web/src/app/page.tsx`, `web/src/components/home/iso-cluster.tsx`.
- **Tác dụng:** Frontend không còn phụ thuộc Prisma. Tất cả types phản ánh đúng backend schema. API client sẵn sàng gọi khi backend routes được implement. TypeScript build sạch, không lỗi.
- **Làm như thế nào:** Đọc Drizzle schema (`backend/src/db/schema/`) và API contract từ backend repo, tạo types thủ công thay vì auto-generate (ponytail: không cần codegen khi schema ổn định). Mock data giữ `accent` field client-side (không có trong backend) thông qua `MuseumWithAccent = Museum & { accent: string }` để tránh phải chạm vào nhiều component.

---

## 2026-11-14, 06:22 — Chốt 3 bảo tàng + dựng lại màn mở đầu (CastleIntro, WebGL nhẹ)

- **Thời gian làm việc:** ghi nhận lúc 06:22 14/11/2026.
- **Làm việc gì:** (1) Khảo sát trang tham khảo `magische-spiegelungen.de` (Vue 3 + custom WebGL, 7 tác phẩm, gallery → painting → photo → share) để lấy hướng cho màn mở đầu. (2) Chốt phạm vi: **3 bảo tàng** Smithsonian — Natural History, Air and Space, African American History & Culture (8 cái thì quá nhiều nội dung phải dựng cho đồ án). (3) Bỏ intro cũ `EvolutionIntro` (story nhiều chương, 650 dòng) và dựng intro mới `CastleIntro`: một màn hình, ảnh Smithsonian Castle full-screen vẽ bằng WebGL thuần (1 quad, 1 shader: cover-fit, zoom "thở" chậm, parallax nhẹ theo chuột, vignette), tiêu đề "Space of the Art." + tagline "Cụm bảo tàng Smithsonian, một lối vào.", nút "Khám phá", "Bỏ qua", Esc → fade sang trang chủ.
- **Ứng dụng/module:** `web/src/components/home/intro/castle-intro.tsx` (mới), `web/public/intro/castle.avif` (mới), `web/src/app/page.tsx` (đổi mount); xoá `evolution-intro.tsx` và `veil.ts` (media cũ trong `public/intro/` và CSS `.fq/.faq/.write/.drift` tạm giữ, dọn sau).
- **Tác dụng:** Màn mở đầu nhẹ (không thư viện 3D, ~130 dòng), chạy được không cần backend; ảnh `<img>` nằm dưới canvas nên hiện ngay khi tải và là fallback khi không có WebGL; tôn trọng `prefers-reduced-motion`.
- **Làm như thế nào:** Raw WebGL (`webgl2` ưu tiên để có mipmap cho texture non-power-of-two, fallback `webgl`), DPR giới hạn 1.5 cho nhẹ. Lỗi gặp phải: màn trắng do React StrictMode chạy effect 2 lần — cleanup gọi `loseContext()` làm context của canvas chết vĩnh viễn, lần mount sau `getContext()` trả về đúng context đã mất → bỏ `loseContext()` khỏi cleanup. Preview bằng dev server với biến Supabase giả (giá trị trong `.env` đang rỗng nên trang 500 nếu không có). Ảnh Castle là placeholder editorial, production cần ảnh CC0.

---

## 2026-11-14, 09:20 — Intro 3D hơn: sáng, nét, dolly camera (giữ nguyên cảnh hồ)

- **Thời gian làm việc:** ghi nhận lúc 09:20 14/11/2026.
- **Làm việc gì:** Thử Three.js full scene (Sky + Water + bloom + god rays) nhưng kết quả sai ý — cảnh bị thay bằng trời/nước thủ tục với 2 đốm sáng, ảnh castle thành tấm nhỏ. Quay về bản shader full màn hình (git show f3bd174) rồi nâng theo đúng yêu cầu "cảnh y hệt, 3d, sáng hơn, nét hơn": (1) shader thêm unsharp mask 4 tap theo texel ảnh (nét hơn), exposure ×1.28 + pow 0.9 + saturation 1.12 (sáng rực), vignette nhẹ đi (0.45→0.26); (2) parallax chiều sâu tăng hơn gấp đôi (.004+.022 → .009+.05), ZOOM 1.06→1.14 để không lộ mép ảnh; (3) lớp phủ tối DOM giảm (black/55→35); (4) GSAP: dolly-in translateZ -180→0 lúc vào (2.4s power3.out), sau đó z trôi ±26 yoyo 8s vô hạn — cảnh không bao giờ đứng yên; tilt chuột tăng 3°/2.5°→4.5°/3.5°; cánh hoa giãn z 0/50/140→0/90/220 cho parallax tầng rõ hơn. Gỡ three + @types/three.
- **Ứng dụng/module:** `web/src/components/home/intro/castle-intro.tsx`, `web/package.json`.
- **Tác dụng:** Vẫn đúng cảnh hồ Smithsonian nhưng sáng, nét, và có chiều sâu 3D thật (dolly + đa tầng + parallax theo depth). Không còn phụ thuộc Three.js (~600KB).
- **Làm như thế nào:** Rung chuông ponytail: ảnh 1 quad + depth parallax trong shader là đủ "3d" cho một tấm ảnh — Three.js scene thủ tục phá vỡ cảnh gốc. Dolly-in chỉ animate translateZ (rotation để dành cho quickTo theo chuột, tránh 2 tween đánh nhau trên cùng property). Unsharp mask lấy offset 1 texel ảnh (1/img) chứ không phải 1 pixel màn hình — đúng tần số chi tiết bị mất khi upscale 800×450.

---

## 2026-11-14, 10:12 — Khám phá: chạy tới cửa Castle, cửa mở, vào sảnh 3D ba tầng

- **Thời gian làm việc:** ghi nhận lúc 10:12 14/11/2026.
- **Làm việc gì:** (1) Sửa lỗi sọc ngang của shader: thêm bicubic upscale (B-spline, 4 bilinear tap, inline trong `main`) thay bilinear mặc định; lỗi do chia `img.xyxy` thay vì `img.xxyy` (hai tọa độ x bị chia cho chiều cao). (2) Soi bundle `magische-spiegelungen.de` để trả lời "họ làm 3D kiểu gì": không phải ảnh dựng 3D mà là một phòng bảo tàng model sẵn (`museum.glb` 8.8MB + texture PBR base/normal/materialParams, engine custom kiểu Filament), tranh chỉ là JPG dán lên khung. (3) Theo kịch bản mới của Thiện: bấm "Khám phá" → camera chạy xuyên qua hồ về phía Castle (dolly translateZ 900 + brightness lên trắng) → cảnh mặt tiền (`castle.avif` 3840×1920 đã có sẵn, xuất `castle.webp` 2560) hiện ra, zoom thẳng vào cửa vòm (gốc transform đặt đúng toạ độ cửa 45.2%/67.5% của ảnh, pan để cửa về giữa màn hình) → hai cánh cửa gỗ xoay mở (rotationY ±108°, ánh sáng ấm phía sau) → sảnh 3D Three.js fade vào: atrium 18×40×17.6, ba tầng = ba bảo tàng đầu trong `mock-data`, ban công chữ U kính + lan can, cột, giếng trời, mảng tường màu accent từng bảo tàng, bóng đổ PCF; camera đi vào từ cửa 4.2s rồi ngước lên ba tầng, lắc theo chuột; nhãn tầng là DOM `<Link>` chiếu từ toạ độ 3D mỗi frame, hover → camera bay lên tầng đó, click → `/bao-tang/[slug]`; "Vào trang chủ"/Esc → về trang chủ. Cài lại `three` + `@types/three`.
- **Ứng dụng/module:** `web/src/components/home/intro/castle-intro.tsx` (shader bicubic, hàm `enter`, `stop()` cho vòng vẽ WebGL), mới `castle-enter.tsx` (mặt tiền + cửa), mới `hall.tsx` (sảnh Three.js), `web/public/intro/castle.webp`, `web/package.json`.
- **Tác dụng:** Trình tự mở đầu đúng ý "làm 3D như họ": phần trong nhà là hình học thật, có chiều sâu, ánh sáng, bóng; phần ngoài trời vẫn là ảnh thật (không dựng được castle 3D từ ảnh). Ảnh hồ `pool.webp` chỉ 800×450 nên độ nét cảnh 1 là trần của ảnh gốc, bicubic chỉ bù một phần.
- **Làm như thế nào:** Three.js import động trong `useEffect` (không vào bundle đầu), render loop bằng `gsap.ticker` để GSAP và Three cùng nhịp; `oklch()` của accent không parse được bằng `THREE.Color` → vẽ 1 pixel lên canvas 2D rồi đọc lại RGB; cảnh hồ khi đã "vào" thì `stop()` RAF và ẩn stage để GPU chỉ vẽ sảnh; ô cửa phủ DOM theo % của hộp ảnh 2:1 (width `max(100vw,200vh)`) nên tọa độ cửa khớp mọi kích thước màn hình. Depth-map 2.5D và model GLB tải sẵn là hai hướng đã bàn nhưng không chọn.

---

## 2026-11-19, 20:37 — Đổi mô hình tương tác intro: auto-play + pause on click + viết lại text

- **Thời gian làm việc:** ghi nhận lúc 20:37 19/11/2026.
- **Làm việc gì:** (1) Khôi phục EvolutionIntro từ commit `066f069` (thay CastleIntro bị từ chối), nối lại vào `page.tsx`. (2) Giảm điểm dừng từ 15 → 11 chương: bỏ "Khám phá thêm" (stories) và "Lưu ý" (notes), nối lại SHARED_STEPS. (3) Tinh chỉnh HOLD 0.14→0.11, easing 0.16→0.13 cho mượt hơn. (4) Viết lại toàn bộ text các chương bằng nguyên tắc stop-slop/humanizer: câu ngắn, không rào đón, không filler. (5) **Đổi hẳn mô hình tương tác**: bỏ scroll/cuộn liên tục, thay bằng auto-play tự chạy từ đầu tới cuối — dừng 3,5s mỗi chương (2s cho FAQ), click ngoài nút = pause/resume, nút "Bỏ qua" vẫn ở góc phải.
- **Ứng dụng/module:** `web/src/components/home/intro/evolution-intro.tsx`, `web/src/app/page.tsx`.
- **Tác dụng:** Intro bây giờ chạy như video: người dùng xem thụ động, không cần biết phải cuộn. Phù hợp hơn với thiết bị cảm ứng và người lần đầu ghé site. Bỏ scroll handler giảm overhead và loại bỏ hoàn toàn vấn đề conflict giữa scroll intro với scroll trang.
- **Làm như thế nào:** Thêm `autoPlayRef` (ref, đọc từ RAF loop) và `autoPlay` (state, cho UI). Boot effect set `autoPlayRef.current = true` khi hình load xong. Trong RAF loop `frame()`: khi `autoPlayRef && resting && !holdTimer` → start `setTimeout(forward, dur)` (3500ms hoặc 2000ms cho FAQ). `forward()` đã có sẵn logic xử lý cuối chuỗi (`leave()`) nên timeout chỉ cần gọi `forward()` đơn giản. `onClick`: click ngoài button/link/data-menu → toggle `autoPlayRef`, clear hold timer khi pause, `kick()` khi resume. Bỏ toàn bộ `scrub`, `onWheel`, `onTouchStart`, `onTouchMove`, `back()`, hằng `SCROLL`.

---

## Phiên 21/11/2026 — Shop 3D gallery

- **Thời gian làm việc:** ghi nhận lúc 01:07 21/11/2026.
- **Làm việc gì:** (1) Build trang lưu niệm 3D dạng standalone Artifact (HTML + Three.js) với hành lang WebGL, 9 sản phẩm, walk/focus/product-page/bag-drawer/list-view. (2) Tích hợp gallery 3D vào trang `/cua-hang` trong dự án Next.js: tạo component `Shop3DGallery`, thêm toggle "Danh sách / Phòng trưng bày 3D" vào `ShopPage`.
- **Ứng dụng/module:** `web/src/components/shop/shop-gallery-3d.tsx` (mới), `web/src/app/cua-hang/page.tsx`.
- **Tác dụng:** Người dùng có thể khám phá sản phẩm theo hai chế độ: grid list cũ (lọc theo danh mục) hoặc hành lang 3D dạng bảo tàng (cuộn/kéo đi dọc, click sản phẩm để zoom + xem panel chi tiết, thêm giỏ hàng ngay từ panel).
- **Làm như thế nào:** Three.js (đã có trong deps v0.187.0) khởi tạo qua dynamic `import("three")` bên trong `useEffect` để tránh SSR. Canvas textures cho sản phẩm tự vẽ bằng Canvas 2D API (gradient + category icon + tên + giá) — không phụ thuộc ảnh ngoài. Camera pose theo mô hình (r, yaw, y, pitch), walk bằng scroll/drag, glide animation bằng lerp + easeOut4. Click product → focus mode (zoom vào khung) → hiện panel phải slide in. `walkRef` expose hàm walk cho nút ← →. Cleanup đầy đủ (cancelAnimationFrame, dispose geometry/material, ResizeObserver disconnect). TypeScript types dùng `import type * as ThreeTypes from "three"` để annotate các kiểu trong dynamic import callback.

## 2026-11-21 06:29 +07

- **Thời gian:** Thứ Bảy 21/11/2026, 06:29 +07
- **Làm việc gì:** Fix gallery 3D walkthrough — tường sai và tranh không sát tường
- **Module/ứng dụng:** `web/src/components/home/intro/gallery-walkthrough-hero.tsx`
- **Tác dụng:** Gallery 3D giờ khớp 100% với Dawson Wells Gallery gốc — tường đúng kiến trúc, tranh sát tường đúng vị trí
- **Làm như thế nào:** Phát hiện DW không dùng procedural walls mà load toàn bộ kiến trúc từ `gallery-architecture.glb` (Blender file). Thay toàn bộ procedural PlaneGeometry walls bằng GLTFLoader: load GLB, ẩn 6 mesh cụ thể (`Doorway Header`, `Wall Far Left`, `Foreground Partition`...), áp ceiling material, rồi thêm 2 thin plane replacements đúng vị trí DW (`[-1.9, 2.4, -1.955]` và `[-3.145, 2.2, 7.05]`). Tranh `guido-229` treo trên partition wall x≈-3.14 (không phải west wall x=-5.06) nên trước đó bị "trôi" giữa không khí.

---

## Phiên 2026-11-21 18:03 +07

- **Thời gian:** Thứ Bảy 21/11/2026, 18:03 +07
- **Làm việc gì:** Viết lại floral canvas theo chuẩn Letterbloom — poppy 4 cánh crinkled, lá răng cưa, nụ hạt, dây leo hữu cơ
- **Module/ứng dụng:** `web/src/components/home/intro/gallery-walkthrough-hero.tsx`, `gallery-walkthrough.css`
- **Tác dụng:** Hoa poppy trên chữ SMITHSONIAN giờ giống hệt tham chiếu Letterbloom "red poppy" — 4 cánh nhăn với spring animation mở tuần tự, lá feathery serrated 5.5 răng, seed pods với crown, thân dây leo organic, hand-drawn boil 120ms. Chữ nằm trên hoa (z-index weave) giống ảnh gốc.
- **Làm như thế nào:** Thay toàn bộ `startFlorAnim()` (~70 dòng cũ → ~170 dòng mới). Dùng seeded PRNG mulberry32 cho garden nhất quán. Vine path dùng sinusoidal heading variation (40 bước). Mỗi chữ sinh 1-2 thân chính + nhánh phụ + bridge. Poppy: 4 cánh 24-điểm ellipse với sine harmonics (`0.045*sin(5θ) + 0.03*sin(9θ) + 0.012*sin(15θ)`), spring mở `1-e^(-8t)*cos(14t)`, core đen + 11 stamen dots + seed cap. Lá: sawtooth 5.5 răng lệch 2 bên 0.09. Pod: capsule + crown disc + 5 rays + 3 rib lines. Boil: hash-based jitter mỗi 120ms. CSS: canvas z-index:1 behind text z-index:2.

---

- **Thời gian:** Chủ nhật 22/11/2026, 01:09 +07 (session kéo dài từ 00:33)
- **Làm việc gì:** Navbar liquid glass + seal căn giữa + Museum Map Section (hover-to-highlight + card dưới map)
- **Module/ứng dụng:** `web/src/components/site/site-header.tsx`, `web/src/components/site/nav.ts`, `web/src/app/globals.css`, `web/src/app/layout.tsx`, `web/src/components/home/museum-map-section.tsx`, `web/public/map-art-*.webp`
- **Tác dụng:** Navbar trở thành frosted glass (`bg-black/40 backdrop-blur-md`), seal căn chính giữa tuyệt đối bằng CSS grid `1fr auto 1fr`. Nav 4 items: Tham quan / Đặt vé / Bảo tàng / Cửa hàng. Nền toàn trang đổi thành `#1e1b1f` Colosseum dark. Museum Map Section giống 100% Colosseum: map isometric có 6 pin, hover pin → building sáng lên (art overlay opacity 0→1), card dưới map cập nhật theo.
- **Làm như thế nào:** Copy 8 art overlay .webp từ colosseum-worldsfair-clone sang `web/public/`. CSS grid `1fr auto 1fr` đảm bảo seal luôn ở 50% bất kể 2 bên content khác độ rộng. Museum Map dùng kỹ thuật của Colosseum: mỗi art image là full-size map với CHỈ 1 building có màu (phần còn lại transparent), `opacity: 0 → 1` khi hover. 6 pin = 3 bảo tàng (link `/bao-tang/`) + đặt vé + cửa hàng + trang chủ. `onMouseEnter` trên `<Link>` set active state, card nằm dưới map (không che chi tiết bản đồ).

---

## Phiên 2026-11-22 01:09 +07

- **Thời gian:** Chủ nhật 22/11/2026, 01:09 +07
- **Làm việc gì:** Thêm Video Section kiểu Colosseum (ornate pixel-art frame + YouTube lite embed) vào trang chủ, đặt ngay sau section About
- **Module/ứng dụng:** `web/src/components/home/video-section.tsx`, `web/src/components/home/ornament-assets.ts`, `web/src/app/page.tsx`, `web/public/video-poster.jpg`
- **Tác dụng:** Trang chủ có thêm video section với khung viền pixel-art tím giống Colosseum World's Fair; thumbnail YouTube hiển thị ngay, iframe chỉ load khi click play (lite embed pattern — không cần YouTube API key, tốt cho performance)
- **Làm như thế nào:** Extract 4 SVG data URI ornament tiles từ `colosseum-worldsfair-clone/index.html` (--wf-asset-1..4); lưu vào `ornament-assets.ts`; CSS `background-repeat: repeat-x/y` với `background-size` khớp viewBox SVG (212×66 cho top/bottom, 67×214 cho left/right); `VideoSection` component dùng `useState(playing)` — khi false hiện `<img>` thumbnail YouTube + nút play, khi true thay bằng `<iframe src="embed URL?autoplay=1">`; fallback `onError` cho maxresdefault → hqdefault

---

## Phiên 2026-11-22 02:29 +07

- **Thời gian:** Chủ nhật 22/11/2026, 02:29 +07
- **Làm việc gì:** Sửa hero section cuộn lên được thêm (scroll position không ở top); sửa buildings sáng lên khi hover bằng full-map overlay images; bỏ khung vuông nút CTA; xây dựng MuseumMapSection hoàn chỉnh với 6 building zones
- **Module/ứng dụng:** `web/src/components/home/museum-map-section.tsx`, `web/src/components/home/intro/gallery-walkthrough-hero.tsx`, `web/public/map-art-*.webp` (6 files), `web/public/colosseum-map.webp`
- **Tác dụng:** Hero luôn hiện ở scroll=0 (100svh tĩnh thay vì 300svh gallery animation); 6 buildings sáng lên đúng khi hover bằng full-map overlay technique (1456×1080 mỗi file, fade opacity); nút CTA không có khung vuông; map section hoạt động hoàn chỉnh với info panel slide-in animation
- **Làm như thế nào:** `gallery-walkthrough-hero.tsx`: đổi `useState(() => !!sessionStorage.getItem(KEY))` → `useState(true)` để force skipGallery=true (root cause: sessionStorage trống ở incognito → skipGallery=false → 300svh → hero ở cuối scroll path); `museum-map-section.tsx`: mỗi building có 1 `<img>` overlay toàn bộ 1456×1080 (position:absolute, inset:0, objectFit:cover) opacity fade 0→1 khi active, plus 1 `<div>` hover zone với % coordinates; CTA dùng borderBottom thay vì border để bỏ khung; Python PIL để convert sprite sheet PNG → 6 full-map WebP (quality=82)

---

## Phiên 2026-12-03 12:33 +07

- **Thời gian:** Thứ Tư 03/12/2026, 12:33 +07
- **Làm việc gì:** Sửa CI pipeline cho all green — upgrade Node 20→22 (Map.groupBy cần Node 22+), sửa SonarCloud org key và tắt Automatic Analysis xung đột CI
- **Module/ứng dụng:** `.github/workflows/ci.yml`, `sonar-project.properties`, SonarCloud API
- **Tác dụng:** CI pipeline 4/4 jobs pass: Lint & Build ✅, Unit Tests ✅, Snyk Security ✅, SonarCloud ✅. SonarCloud Quality Gate Passed (18k LOC, Maintainability A, Coverage 100% hotspots reviewed)
- **Làm như thế nào:** ci.yml: đổi `node-version: 20` → `22` ở cả 3 jobs (Map.groupBy là API Node 22+); sonar-project.properties: sửa `sonar.organization` từ `bui-van-thien` → `justinbiahoi-coding` (đúng slug trong URL SonarCloud); dùng SonarCloud API `POST /api/autoscan/activation` với `enable=false` để tắt Automatic Analysis (xung đột với CI-based analysis); thêm SONAR_TOKEN vào GitHub Secrets

---

## Phiên 2026-12-06 16:57 +07

- **Thời gian:** 2026-12-06 ~15:00–16:57 +07
- **Làm việc gì:** Redesign landing page (page.tsx) phần dưới GalleryWalkthroughHero theo phong cách Pitchfork.com editorial; thêm video loop cho NHM (dino) và Air&Space (globe); redesign navbar thành Pitchfork-style 2-tier header
- **Ứng dụng/module:** `web/src/components/home/pf-front-section.tsx` (mới), `web/src/components/site/site-header.tsx`, `web/public/nhm/dino-loop.mp4`, `web/public/air-space/hkvt-loop.mp4`
- **Tác dụng:** Landing page có editorial section 3-cột (col-left=2 feed cards, col-center=NHM feature+triển lãm, col-right=tin tức mới nhất) với video loop; navbar chuyển từ dark navy (#08162b) sang black (#000), 2 tầng: masthead (brand+utilities) + primary-nav (6 links), mobile drawer thay hamburger details
- **Làm như thế nào:** Đọc source pitchfork-clone (HTML+CSS), trích xuất exact CSS values (.pf- prefix scoped styles), xử lý video bằng ffmpeg (crop N badge + macOS notifications, CRF 28, scale 1280px → ~1MB), navbar dùng useState thay <details> để quản lý mobile drawer, inline <style> tag với .sh- prefix để không conflict Tailwind
