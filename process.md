# Tiến độ web nhật ký

Claude Code cập nhật file này sau mỗi phần việc. Người dùng không cần sửa. Không ghi mật khẩu hay khóa bí mật ở đây.

## Đang ở đâu

- Giai đoạn hiện tại: 3 đã xong, gồm cả phần bổ sung (hiệu ứng nút, trang Tài khoản, danh sách chọn), chờ người dùng kiểm tra
- Việc tiếp theo: giai đoạn 4 (câu hỏi mỗi ngày, thư tương lai)
- Đang chờ người dùng: thử trên iPad và điện thoại thật: viết lúc bàn phím ảo mở, chọn ảnh đại diện từ thư viện ảnh, mở danh sách chọn, rồi giao giai đoạn 4

## Các giai đoạn

| # | Việc | Trạng thái | Ngày xong |
|---|---|---|---|
| 1 | Khung web, sidebar, menu dưới, cảnh nền theo giờ Hà Nội, đưa lên Vercel | Xong, chờ thử trên thiết bị thật | 25/12/2026 |
| 2 | Database, phân quyền, nạp câu hỏi, đăng ký, đăng nhập | Xong, chờ người dùng kiểm tra | 25/12/2026 |
| 3 | Nhật ký: viết, tự lưu, đọc, sửa, xóa, loại, tìm và lọc; trang Cảm xúc của tôi; menu tài khoản; hiệu ứng nút; trang Tài khoản; danh sách chọn | Xong, chờ người dùng kiểm tra | 25/12/2026 |
| 4 | Câu hỏi mỗi ngày; thư tương lai, cảnh bóc dấu niêm phong | Chưa làm | |
| 5 | Khu vườn ở trang chủ và lịch viết, thông báo, sao lưu trong Cài đặt, kiểm tra trên các thiết bị | Chưa làm | |

## Đường dẫn

- Web: https://dayseye.vercel.app (Vercel gói Hobby, dự án `dayseye`)
- GitHub: https://github.com/quanghuy39/dayseye (riêng tư, nhánh `main`)
- Supabase (mã dự án): `znmfomwvqteitubvhulx`, tên `dayseye`, gói Free, vùng Singapore. Trang quản lý: https://supabase.com/dashboard/project/znmfomwvqteitubvhulx
- Mật khẩu database: tạo ngẫu nhiên, không lưu ở đâu. Cần thì đặt lại trên trang Supabase, mục Database > Settings. Supabase CLI không cần mật khẩu này.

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
| 25/12/2026 | `question_start_date` = 2026-12-21 | Người dùng chọn: 25/12 là câu 5, câu Sâu rơi vào thứ Bảy và Chủ Nhật |
| 25/12/2026 | GRANT ghi rõ từng bảng, từng cột cho người đã đăng nhập, không cấp bảng nào cho người chưa đăng nhập | Dự án Supabase mới không tự mở bảng cho API. Cột không có trong GRANT (`user_id`, `is_default`, `published_at`...) thì người dùng không ghi được |
| 25/12/2026 | Khi thêm dữ liệu, giao diện không gửi `user_id`, database tự điền người đang đăng nhập. Gửi `user_id` lên sẽ báo lỗi thiếu quyền | Không ai ghi được dữ liệu mang tên người khác |
| 25/12/2026 | Người dùng xóa được câu trả lời của mình ở database, giao diện chưa có nút xóa | Mục 2.1 cho mỗi người xóa dữ liệu của mình, và `test:db` cần để tự dọn |
| 25/12/2026 | `replied_at` là lần lưu phản hồi gần nhất, `opened_at` là lần mở đầu tiên | Bản thiết kế chưa nói rõ `replied_at` |
| 25/12/2026 | Đăng xuất chỉ áp dụng trên thiết bị đang dùng | Đăng xuất ở điện thoại không làm iPad bị đăng xuất |
| 25/12/2026 | Giữ tài khoản thử A và B đến giai đoạn 5 | Người dùng đồng ý, để chạy lại `test:db` ở các giai đoạn sau |
| 25/12/2026 | Sửa bài đã hoàn thành thì tự lưu thẳng vào bài; hộp nháp có 3 lựa chọn; mất mạng dùng dải thông báo nhỏ; tìm phải gõ đúng dấu | Người dùng chọn, đã ghi vào bản thiết kế phiên bản 5 |
| 25/12/2026 | Trong `content` có thêm `draftKey`, mã riêng của mỗi bài do web đặt | Mất mạng đúng lúc tạo bài thì web dựa vào mã này để không tạo hai dòng. Không cần migration |
| 25/12/2026 | Chỉ sửa bài khi `updated_at` vẫn như lần cuối máy biết, khác thì hỏi giữ bản nào | Mở một bài ở hai máy không ghi đè lên nhau |
| 25/12/2026 | Bấm quay lại khi bản nháp đã bị xóa trắng thì xóa luôn dòng trống, không hỏi | Không còn chữ nào để mất, tránh lần sau hỏi về một nháp trống |
| 25/12/2026 | Có nút Hoàn tác trên thanh định dạng, có nút xóa ở danh sách nháp (khác ảnh mẫu) | iPad và điện thoại không có Ctrl+Z. Hộp nháp chỉ hỏi nháp mới nhất nên cần chỗ xóa nháp cũ |
| 25/12/2026 | Bàn phím ảo mở thì ẩn phần ngày, loại, cảm xúc, chỉ giữ thanh định dạng | Còn đủ chỗ để thấy dòng đang gõ |
| 25/12/2026 | Màu `mac-dinh` là chữ không tô màu, không ghi gì vào `content` | Đơn giản, chữ tự đổi theo nền |
| 25/12/2026 | Cho tải ảnh chỉ để làm ảnh đại diện. Đổi tên, đổi mật khẩu làm ở giai đoạn 3 thay vì 5 | Người dùng chọn |
| 25/12/2026 | Ảnh đại diện lưu thẳng trong `profiles.avatar_photo` (JPEG 256x256), không dùng Supabase Storage | Người dùng chọn. Ảnh nhỏ nên không cần kho ảnh |
| 25/12/2026 | Bật `require_current_password` trong `supabase/config.jsonc` và đã đẩy lên Supabase | Supabase tự từ chối khi sai mật khẩu hiện tại. Khi tắt, máy chủ bỏ qua mật khẩu hiện tại gửi lên |
| 25/12/2026 | Đang chờ hồ sơ thì để trống tên, không dùng tạm tên lúc đăng ký | Đổi tên rồi mà tải lại trang sẽ nháy tên cũ |
| 25/12/2026 | Hiệu ứng nút là các lớp `press-*` trong `src/index.css`. Nút mới dùng `Button.jsx` hoặc thêm một lớp này | Màu khai báo một chỗ |
| 25/12/2026 | Danh sách chọn tự vẽ trong `PillSelect.jsx`, không dùng `<select>` | Người dùng yêu cầu, đồng bộ với menu tài khoản |

## Kiểm tra phân quyền

- Chạy `npm run test:db`, khoảng 30 giây. Cần file `.env.local` có email và mật khẩu của tài khoản thử A, B.
- Chạy lại sau mỗi lần thêm migration.
- Nếu tự trả lời câu hỏi bằng tài khoản A thì phải xóa câu trả lời của 4 ngày gần nhất trước khi chạy.
- `supabase db advisors` còn 6 cảnh báo về hàm và 1 ghi chú về bảng, đều là cố ý: `signup_open` cho người chưa đăng nhập gọi, 5 hàm cho người đã đăng nhập gọi (chỉ trả về đúng/sai hoặc một ngày, hoặc tự kiểm tra chủ thư), và `app_settings` không có policy nào để không ai đọc được. Ghi chú "Unused Index" là do database còn mới. Cảnh báo "Leaked Password Protection" (chặn mật khẩu từng bị lộ) cần gói Pro nên bỏ qua.

## Vấn đề còn mở

- Giai đoạn 5: xóa hai tài khoản thử A và B (`TEST_A_EMAIL`, `TEST_B_EMAIL` trong `.env.local`) trên trang Supabase, mục Authentication > Users. Hai tài khoản này đang chiếm 2 trong 10 chỗ.

- Giai đoạn 5: xóa tính năng thử `?gio=18:29`, gồm hàm `getTestOffset` trong `src/lib/dates.js`, test của nó và `testOffset` trong `src/App.jsx`.
- Bài hoàn thành từ giai đoạn 3 đã có `published_at`, giai đoạn 5 dùng để vẽ khu vườn. Hộp "hoa nở" chưa có chuỗi ngày và nút "Xem khu vườn".
- Hộp nháp so giờ của máy (bản tạm) với giờ của Supabase (nháp đã lưu). Đồng hồ máy sai nhiều phút thì có thể hỏi nhầm nháp không phải mới nhất, nhưng không mất nháp nào.
- Cảm xúc đã ẩn chưa có chỗ bật lại, vì thiết kế không nêu.
- Đổi mật khẩu thì Supabase đăng xuất các thiết bị khác. Trang Tài khoản có ghi rõ.
- Trên điện thoại chưa có nút mở `/cau-hoi`. Thiết kế mở trang này từ câu hỏi ở trang chủ, làm ở giai đoạn 4.
- Chưa thử trên iPad và điện thoại thật. Bàn phím ảo ở trang viết mới chỉ kiểm tra bằng cách giả lập.
- Lệnh `vercel link` tự tạo `.env.local` chứa token tạm và sửa `.gitignore`. Nếu chạy lại, xóa dòng token đó và trả `.gitignore` về như cũ.

## Thay đổi trên máy Windows

- 25/12/2026: thêm một chứng chỉ gốc "USERTrust ECC Certification Authority" vào kho Root của riêng tài khoản Windows (CurrentUser), người dùng đã đồng ý.
  - SHA1: `D1CBCA5DB2D52A7F693B674DE5F05A1D0C957DF0`
  - Lý do: máy thiếu chứng chỉ này và chính sách tự cập nhật chứng chỉ gốc đang tắt, nên Windows không tin github.com, không cài và không dùng được GitHub CLI.
  - Lệnh gỡ: `certutil -user -delstore Root D1CBCA5DB2D52A7F693B674DE5F05A1D0C957DF0`. Gỡ rồi thì `gh` sẽ lỗi lại.

## Nhật ký thực hiện

Mục mới nhất ở trên cùng. Mỗi mục ghi: ngày, đã làm gì, file chính, đã kiểm tra gì, còn lại gì.

### 25/12/2026: Bổ sung giai đoạn 3

- Đã làm: nút đổi màu khi di chuột và nhấn; trang `/tai-khoan` (ảnh đại diện, tên, mật khẩu); menu 4 mục; danh sách chọn tự vẽ cho lọc tháng, lọc cảm xúc, chọn loại.
- File chính: `src/index.css` (lớp `press-*`), `src/pages/AccountPage.jsx`, `src/components/AvatarForm.jsx`, `NameForm.jsx`, `PasswordForm.jsx`, `Avatar.jsx`, `PillSelect.jsx`, `src/lib/avatarPhoto.js`, `useCloseOutside.js`, `AuthContext.jsx`.
- Database: thêm `20261225160000_avatar.sql`, số dòng mọi bảng trước và sau khớp. Cấu hình: bật `require_current_password`.
- Đã kiểm tra: màu từng kiểu nút ở hai nền, cảm ứng giả lập, giảm chuyển động; 3 kiểu ảnh, ảnh dọc, ngang, rất lớn, trong suốt, file hỏng; tên và mật khẩu, kể cả khi đang viết dở ở tab khác; 3 danh sách bằng chuột, bàn phím, cảm ứng, 30 tháng, loại tên 50 ký tự; ảnh chụp 4 cỡ, hai nền; `test:db` 104 mục, 29 test, build.
- Còn lại: chưa thử trên iPad, điện thoại thật và Safari.

### 25/12/2026: Giai đoạn 3

- Đã làm: menu tài khoản, trang Cảm xúc của tôi, trang viết có tự lưu và bản tạm trên máy, trang đọc, danh sách có tìm và lọc, bản nháp, quản lý loại nhật ký. Không thêm migration.
- File chính: `src/lib/entrySaver.js` (bộ tự lưu), `localCopies.js`, `entries.js`, `drafts.js`; `src/pages/WritePage.jsx`, `EntryPage.jsx`, `JournalPage.jsx`, `MoodsPage.jsx`; `src/components/WriteForm.jsx`, `Dialog.jsx`, `AccountMenu.jsx`.
- Thư viện mới: TipTap (`@tiptap/react`, `pm`, `starter-kit`, `extensions`).
- Đã kiểm tra trên máy: 29 test, build, `test:db` 92 mục; 12 mục tự kiểm tra về nháp, mất mạng, chuyển cảnh, múi giờ, tìm và lọc với 68 bài, loại, cảm xúc, quyền của B, menu; ảnh chụp 4 cỡ, nền sáng và tối.
- Trên link thật, bằng tài khoản A: đăng nhập, viết, tự lưu, đóng tab mở lại còn nháp, hoàn thành, đọc, xóa. Dữ liệu thử của A và B đã dọn sạch.
- Lỗi đã sửa khi kiểm tra: bấm Enter ở tiêu đề rồi gõ ngay thì chữ đầu rơi vào tiêu đề.
- Còn lại: thử trên iPad và điện thoại thật.

### 25/12/2026: Giai đoạn 2

- Đã làm: tạo dự án Supabase, 9 bảng, phân quyền, hàm và trigger, nạp 365 câu hỏi; trang đăng nhập, đăng ký, cài đặt; tên người dùng ở sidebar và lời chào.
- File chính: `supabase/migrations/` (4 file), `supabase/config.jsonc`, `src/lib/AuthContext.jsx`, `src/components/RouteGuards.jsx`, `src/pages/LoginPage.jsx`, `RegisterPage.jsx`, `scripts/check-db.mjs`.
- Đã kiểm tra: `test:db` đạt hết; thư đến ngày, giới hạn người dùng (cả khi hai người đăng ký cùng lúc), 365 câu khớp CSV, xóa tài khoản C không sót dữ liệu; đăng ký và đăng nhập trên trình duyệt; ảnh chụp 4 cỡ, nền sáng và tối. Trên link thật: đăng nhập bằng A, tải lại `/lich` vẫn đúng trang.
- Còn lại: người dùng thử trên iPad và điện thoại thật. Lỗi "thử quá nhiều lần" mới kiểm tra bằng cách giả lập.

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
