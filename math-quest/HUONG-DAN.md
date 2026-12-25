# MATH QUEST – Học Toán THPT

Ứng dụng HTML/CSS/JavaScript thuần (không cần cài Node/Python), KaTeX đã kèm sẵn trong `vendor/` nên chạy được cả khi offline.

## Cách chạy
- **Cách 1:** mở file `index.html` bằng Chrome/Edge.
- **Cách 2 (khuyên dùng):** chạy máy chủ nhỏ rồi mở http://127.0.0.1:5173/
  ```powershell
  powershell -ExecutionPolicy Bypass -File serve.ps1
  ```

## Cấu trúc
- `index.html` – khung trang · `css/style.css` – giao diện (sáng/tối, responsive)
- `js/data.js` – 19 bài học, 114 câu hỏi (lớp 10: 6 bài, lớp 11: 7 bài, lớp 12: 6 bài)
- `js/app.js` – 10 trang, tài khoản, chấm điểm, XP, chuỗi ngày, cấp độ, huy hiệu, xếp hạng

## 10 trang (điều hướng bằng `#/…`)
Đăng nhập `dang-nhap` · Đăng ký `dang-ky` · Trang chủ `trang-chu` · Lộ trình `lo-trinh` · Bài học `bai-hoc/<id>` · Luyện tập `luyen-tap/<id>` và Kiểm tra `kiem-tra/<lớp>` · Xếp hạng `xep-hang` · Hồ sơ `ho-so` · Cài đặt `cai-dat` · Kết quả `ket-qua/<id>`

## Quy tắc điểm
- Đạt bài: đúng ≥ 60% số câu. Lần đầu đạt: 10 XP/câu đúng + 20 XP thưởng (+10 nếu đúng hết). Làm lại: 5 XP/câu đúng. Kiểm tra tổng hợp: 5 XP/câu.
- Mỗi 150 XP lên 1 cấp. Chuỗi ngày tính theo múi giờ Việt Nam. Bài mở tuần tự trong từng khối.

## Giới hạn cần biết
- Dữ liệu (tài khoản, tiến độ) lưu bằng `localStorage` **trên trình duyệt này**, chưa đồng bộ giữa thiết bị. Bảng xếp hạng chỉ gồm các tài khoản trên cùng trình duyệt.
- Mật khẩu được băm (PBKDF2) nhưng đây vẫn là xác thực phía máy khách; muốn dùng thật nhiều người cần thêm máy chủ + cơ sở dữ liệu.


## Trang Ôn tập (`#/on-tap`)
- **Kế hoạch ôn tập:** nhập ngày thi, phạm vi lớp, các thứ trong tuần, phút/ngày và điểm mục tiêu. Ứng dụng chia đều bài học mới, bài ôn lại và bài kiểm tra tổng hợp vào các ngày học; nhiệm vụ tự đánh dấu xong theo kết quả làm bài thật. Trang chủ hiển thị nhiệm vụ hôm nay.
- **Đề cương & đề thử:** tải PDF (có chữ), DOCX, TXT, MD hoặc dán văn bản. Ứng dụng tóm tắt (ý chính, từ khóa, công thức, định nghĩa) và tạo tối đa 15 câu điền chỗ trống bằng thuật toán, **không dùng AI**. Tải tóm tắt `.txt`/`.doc`, tải đề + đáp án `.txt`, hoặc In / Lưu PDF. Đề thử không tính XP.
- Tệp được xử lý ngay trên máy, không gửi đi đâu. PDF dạng ảnh scan không đọc được chữ.