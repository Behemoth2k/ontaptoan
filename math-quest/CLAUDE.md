# MATH QUEST – Quy chuẩn dự án

## Cấu trúc hiện tại
- HTML/CSS/JavaScript thuần, **không** dùng React/Next.js/Tailwind, không cần build.
- `index.html` (khung trang) · `css/style.css` (toàn bộ giao diện) · `js/data.js` (19 bài, 114 câu hỏi) · `js/app.js` (10 trang, định tuyến `#/…`, chấm điểm, XP, huy hiệu).
- Công thức dùng KaTeX đặt sẵn trong `vendor/katex/` (chạy được offline). Dữ liệu người dùng lưu bằng `localStorage`.
- Chạy thử: `powershell -ExecutionPolicy Bypass -File serve.ps1` rồi mở http://127.0.0.1:5173/. Không có bước build.
- Giao diện và nội dung hoàn toàn bằng tiếng Việt. Thêm bài học bằng cách thêm vào `js/data.js`.

## 1. Bảng màu (giảm mỏi mắt khi đọc công thức)
| Vai trò | Giá trị |
|---|---|
| Nền chính | `#F8FAFC` |
| Thẻ / khối nội dung | `#FFFFFF`, viền 1px `#E2E8F0` |
| Chữ chính | `#0F172A` |
| Chữ phụ / chú thích | `#475569` |
| Nhấn chính (nút hành động, trạng thái đang chọn) | `#1D4ED8`, hover `#1E40AF` |
| Nhấn phụ (điểm số, huy hiệu, gợi ý) | `#0D9488` |
| Đúng | chữ/viền `#15803D`, nền `#F0FDF4` |
| Sai | chữ/viền `#B91C1C`, nền `#FEF2F2` |

Khai báo thành biến CSS trong `:root` của `css/style.css`, không viết mã màu rải rác.

## 2. Typography
- Tiêu đề và giao diện: **Be Vietnam Pro** (hoặc Inter), weight 400/500/600/700, phải hỗ trợ đủ dấu tiếng Việt.
- Công thức / số liệu / mã bài: **JetBrains Mono**; biểu thức toán hiển thị bằng KaTeX.
- Số thứ tự câu hỏi, đồng hồ đếm ngược, điểm số: bắt buộc `font-variant-numeric: tabular-nums`.
- Font phải được tải cục bộ (đặt trong `vendor/` hoặc `fonts/`) để ứng dụng vẫn chạy offline, kèm font dự phòng hệ thống.

## 3. Bố cục và thành phần
- Bo góc: **8px** cho thẻ / khung đề; **6px** cho nút bấm và ô chọn đáp án.
- Không đổ bóng dày. Chỉ dùng viền 1px `#E2E8F0` hoặc `box-shadow: 0 1px 2px rgba(15, 23, 42, 0.05)`.
- Khoảng cách thoáng, vùng đọc đề và làm bài tập trung; `max-width` nội dung chính 960–1100px.
- Giữ bố cục responsive: thanh điều hướng trái trên máy tính, thanh dưới trên điện thoại.

## 4. Danh sách cấm
- Gradient tím / xanh neon; nền kem vàng cũ kỹ; nút bo tròn kiểu viên thuốc (pill).
- Chữ in nghiêng trong tiêu đề lớn.
- Số trang trí kiểu 01 / 02 / 03 mờ ở nền thẻ.
- Hiệu ứng nảy (bounce), pháo giấy, rung lắc hoặc animation rườm rà gây phân tâm khi giải toán. Chỉ giữ chuyển trạng thái ngắn (≤150ms) và luôn tôn trọng `prefers-reduced-motion`.
- **Không đổi hoặc làm hỏng** logic tính điểm, chuyển câu, hệ thống XP / chuỗi ngày / huy hiệu, và dữ liệu đề bài trong `js/data.js`. Khi chỉnh giao diện chỉ sửa `css/style.css` và phần mã HTML sinh ra trong `js/app.js`.

## Kiểm tra trước khi xong việc
- Chạy qua `serve.ps1`, đi hết luồng: đăng ký → học bài → luyện tập → kết quả; kiểm tra màn hình điện thoại (375px) và máy tính.
- Đảm bảo công thức KaTeX hiển thị đúng, không có lỗi trong console.
