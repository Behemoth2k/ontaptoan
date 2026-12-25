# Đăng nhập trên mọi máy (Supabase + đưa web lên mạng)

## Phần 1 – Tạo cơ sở dữ liệu
1. Vào https://supabase.com, tạo tài khoản và bấm **New project** (chọn vùng Singapore). Nếu bạn chưa đủ tuổi theo điều khoản của dịch vụ, nhờ phụ huynh hoặc thầy cô tạo giúp.
2. Mở **SQL Editor**, dán toàn bộ nội dung file `supabase.sql`, bấm **Run**.
3. Vào **Project Settings → API** (hoặc **API Keys**), chép **Project URL** và khóa **anon public** / **publishable**.
4. Dán hai giá trị đó vào `js/config.js`. **Không bao giờ** dán khóa `service_role` / `secret`.

## Phần 2 – Đưa web lên mạng
1. Vào https://app.netlify.com/drop (hoặc dùng GitHub Pages / Cloudflare Pages).
2. Kéo cả thư mục `math-quest` vào. Bạn nhận được địa chỉ dạng `https://ten-nao-do.netlify.app`.
3. Trong Supabase: **Authentication → URL Configuration**, đặt **Site URL** là địa chỉ đó; thêm vào **Redirect URLs** cả địa chỉ đó và `http://localhost:5173/`.
4. Muốn đăng ký xong vào học ngay: **Authentication → Sign In / Providers → Email**, tắt **Confirm email** (đổi lại, ai cũng đăng ký được bằng email không phải của mình). Nếu để bật, máy chủ gửi thư mặc định có giới hạn rất thấp.

## Cần biết
- Đăng nhập bằng **email** (không dùng tên đăng nhập nữa).
- Tài khoản cũ trên máy: **đăng ký lại bằng đúng email và mật khẩu cũ trên chính máy đó** thì XP và bài đã học được chuyển lên.
- Đồng bộ: tiến độ, cài đặt, kế hoạch ôn tập, bản tóm tắt đề cương. **Không** đồng bộ: file PDF sách, ảnh nền tự tải, khóa AI.
- Bảng xếp hạng chỉ công khai tên, ảnh đại diện, khối lớp, XP (với người đã đăng nhập). Điểm do trình duyệt gửi lên nên người rành kỹ thuật có thể sửa được; đừng dùng để trao thưởng.
- Sửa code xong phải kéo thư mục lên lại.
