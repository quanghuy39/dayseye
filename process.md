# Tiến độ web nhật ký

Claude Code cập nhật file này sau mỗi phần việc. Người dùng không cần sửa. Không ghi mật khẩu hay khóa bí mật ở đây.

## Đang ở đâu

- Giai đoạn hiện tại: 1 đã xong, chờ người dùng thử trên iPad và điện thoại thật
- Việc tiếp theo: giai đoạn 2 (database, phân quyền, nạp câu hỏi, đăng ký, đăng nhập)
- Đang chờ người dùng: mở link web trên iPad và điện thoại, rồi giao giai đoạn 2

## Các giai đoạn

| # | Việc | Trạng thái | Ngày xong |
|---|---|---|---|
| 1 | Khung web, sidebar, menu dưới, cảnh nền theo giờ Hà Nội, đưa lên Vercel | Xong, chờ thử trên thiết bị thật | 25/12/2026 |
| 2 | Database, phân quyền, nạp câu hỏi, đăng ký, đăng nhập | Chưa làm | |
| 3 | Nhật ký: viết, tự lưu, đọc, sửa, xóa, loại, tìm và lọc; trang Cảm xúc của tôi | Chưa làm | |
| 4 | Câu hỏi mỗi ngày; thư tương lai, cảnh bóc dấu niêm phong | Chưa làm | |
| 5 | Khu vườn ở trang chủ và lịch viết, thông báo, cài đặt, sao lưu, kiểm tra trên các thiết bị | Chưa làm | |

## Đường dẫn

- Web: https://dayseye.vercel.app (Vercel gói Hobby, dự án `dayseye`)
- GitHub: https://github.com/quanghuy39/dayseye (riêng tư, nhánh `main`)
- Supabase (mã dự án): chưa có

## Quyết định đã chốt

| Ngày | Quyết định | Lý do |
|---|---|---|
| 25/12/2026 | Phong cách Khu vườn, cảnh nền theo giờ Hà Nội | Người dùng duyệt |
| 25/12/2026 | Không có tải ảnh, không có nút đổi câu hỏi | Người dùng chọn |
| 25/12/2026 | Màu đổi bằng thuộc tính `data-scene` trên thẻ `<html>`, mọi màu nằm trong `src/index.css` | Đổi cảnh không tạo lại trang, không mất chữ đang gõ |
| 25/12/2026 | Chưa có tài khoản nên dùng chữ "Cài đặt" với icon người thay cho tên | Người dùng yêu cầu |
| 25/12/2026 | Gộp 7 giai đoạn thành 5 | Người dùng đồng ý |
| 25/12/2026 | Tên repo, dự án và link là "dayseye". Đẩy code lên `main` thì Vercel cập nhật web thật | Người dùng chọn |
| 25/12/2026 | Cấu hình build của Vercel ghi trong `vercel.json` | Đọc được ngay trong code, được ưu tiên hơn cài đặt trên trang Vercel |

## Vấn đề còn mở

- Giai đoạn 5: xóa tính năng thử `?gio=18:29`, gồm hàm `getTestOffset` trong `src/lib/dates.js`, test của nó và `testOffset` trong `src/App.jsx`.
- Trên điện thoại chưa có nút mở `/cau-hoi`. Thiết kế mở trang này từ câu hỏi ở trang chủ, làm ở giai đoạn 4.
- Chưa thử trên iPad và điện thoại thật.
- Lệnh `vercel link` tự tạo `.env.local` chứa token tạm và sửa `.gitignore`. Nếu chạy lại, xóa dòng token đó và trả `.gitignore` về như cũ.

## Thay đổi trên máy Windows

- 25/12/2026: thêm một chứng chỉ gốc "USERTrust ECC Certification Authority" vào kho Root của riêng tài khoản Windows (CurrentUser), người dùng đã đồng ý.
  - SHA1: `D1CBCA5DB2D52A7F693B674DE5F05A1D0C957DF0`
  - Lý do: máy thiếu chứng chỉ này và chính sách tự cập nhật chứng chỉ gốc đang tắt, nên Windows không tin github.com, không cài và không dùng được GitHub CLI.
  - Lệnh gỡ: `certutil -user -delstore Root D1CBCA5DB2D52A7F693B674DE5F05A1D0C957DF0`. Gỡ rồi thì `gh` sẽ lỗi lại.

## Nhật ký thực hiện

Mục mới nhất ở trên cùng. Mỗi mục ghi: ngày, đã làm gì, file chính, đã kiểm tra gì, còn lại gì.

### 25/12/2026: Giai đoạn 1, phần B

- Đã làm: cài GitHub CLI, tạo repo riêng tư, tạo dự án Vercel, nối Vercel với GitHub, đưa web lên mạng.
- File chính: `vercel.json`, `process.md`, bảng giai đoạn trong bản thiết kế.
- Đã kiểm tra trên link thật, không đăng nhập Vercel: `/`, `/lich`, `/nhat-ky/viet` trả về 200 và đúng trang; ảnh chụp 4 cảnh ở 1180x820 và 390x844.
- Còn lại: người dùng thử trên iPad và điện thoại thật.

### 25/12/2026: Giai đoạn 1, phần A

- Đã làm: khung React + Vite + Tailwind, sidebar, menu dưới, cảnh nền 4 khung giờ, 8 trang và trang "Không tìm thấy". Giải nén 24 file mẫu vào `docs/mau-giao-dien/` rồi xóa file zip.
- File chính: `src/App.jsx`, `src/index.css`, `src/lib/dates.js`, `src/components/GardenScene.jsx`, `Sidebar.jsx`, `BottomNav.jsx`, `src/pages/`.
- Đã kiểm tra: 15 test ngày giờ, chạy ở 4 múi giờ máy; build không lỗi; ảnh chụp ở 4 cỡ chính và 7 cỡ phụ; tự chuyển sang cảnh tối lúc 18:30; bấm mọi mục menu; tải lại trang con.
- Còn lại: phần B. Chưa thử trên iPad và điện thoại thật.

## Mẫu báo cáo giai đoạn

```
BÁO CÁO GIAI ĐOẠN [số]: [tên]
Trạng thái: xong / còn dở
Đã làm: ...
File chính và vai trò: ...
Đã kiểm tra và kết quả: ...
Chưa kiểm tra được: ...
Quyết định mới, khác thiết kế: ...
Lỗi hoặc việc còn mở: ...
Link web, link GitHub: ...
Người dùng cần kiểm tra bằng tay: ...
Giai đoạn tiếp theo cần chuẩn bị: ...
```
