# Hướng dẫn sao lưu và khôi phục

Mỗi đêm, một đoạn chương trình chạy trên Google (gọi là Apps Script) tải toàn bộ dữ liệu của web vào Google Drive. Nó chạy trên máy chủ của Google nên máy tính của bạn tắt cũng được, và không tốn tiền.

File sao lưu đọc được nhật ký của **mọi người**, kể cả thư còn niêm phong. Vì vậy:

- Dùng một tài khoản Google riêng, bật xác minh 2 bước, không chia sẻ thư mục `dayseye-backup` cho ai.
- Không gửi mã `BACKUP_TOKEN` qua tin nhắn, email, hay dán vào khung chat.

## 1. Cài lần đầu

Chuẩn bị: đăng nhập tài khoản Google riêng trên trình duyệt. Nên dùng cửa sổ ẩn danh để không lẫn với tài khoản chính.

**Tạo dự án**

1. Mở https://script.google.com, bấm **New project** (Dự án mới).
2. Bấm vào tên "Untitled project" ở trên cùng, đổi thành `dayseye-backup`.
3. Trong VS Code, mở `scripts/backup/Code.gs`, chọn hết (Ctrl+A) và copy (Ctrl+C).
4. Quay lại trang Apps Script, xóa hết chữ có sẵn trong khung code, dán vào (Ctrl+V), rồi bấm Ctrl+S để lưu.

**Điền cấu hình**

5. Ở cột bên trái, bấm hình bánh răng **Project Settings** (Cài đặt dự án).
6. Kéo xuống cuối, mục **Script Properties** (Thuộc tính tập lệnh), bấm **Add script property**. Thêm đủ 4 dòng, ba dòng đầu lấy từ file `.env.local` trong VS Code (chỉ copy phần sau dấu `=`):

| Property | Value |
|---|---|
| `SUPABASE_URL` | giá trị của `VITE_SUPABASE_URL` |
| `SUPABASE_KEY` | giá trị của `VITE_SUPABASE_PUBLISHABLE_KEY` |
| `BACKUP_TOKEN` | giá trị của `BACKUP_TOKEN` |
| `ALERT_EMAIL` | email bạn đọc hằng ngày, để nhận thông báo |

7. Bấm **Save script properties**.

**Chạy và cấp quyền**

8. Ở cột bên trái, bấm hình `< >` **Editor**. Trên thanh công cụ, chỗ chọn hàm, chọn **setup**, rồi bấm **Run** (Chạy).
9. Google hỏi quyền: bấm **Review permissions**, chọn tài khoản Google riêng.
10. Google báo "Google hasn't verified this app" (Google chưa xác minh ứng dụng này). Đây là điều bình thường, vì chương trình do chính bạn tạo. Bấm **Advanced** (Nâng cao), rồi **Go to dayseye-backup (unsafe)**.
11. Cho phép các quyền được hỏi. Chương trình cần: Drive để ghi file, kết nối ra ngoài để gọi Supabase, gửi email, và đặt lịch chạy.
12. Chờ đến khi khung **Execution log** ở dưới hiện "Đã cài xong".

Chạy lại `setup` lúc nào cũng được, không tạo thêm lịch trùng.

**Dán lại khi `Code.gs` có bản mới**

Làm khi `process.md` hoặc Claude Code nói `Code.gs` đã đổi. Không cần điền lại Script Properties.

1. Đăng nhập tài khoản Google riêng, mở https://script.google.com, bấm dự án `dayseye-backup`.
2. Trong VS Code, mở `scripts/backup/Code.gs`, chọn hết (Ctrl+A) và copy (Ctrl+C).
3. Quay lại Apps Script, mục **Editor**, bấm vào khung code, chọn hết (Ctrl+A), dán đè (Ctrl+V), rồi Ctrl+S để lưu.
4. Ở chỗ chọn hàm, chọn **setup**, bấm **Run**. Chờ khung **Execution log** hiện "Đã cài xong". Google có thể hỏi quyền lại, làm như bước 9 đến 11 ở trên.
5. Mở thư mục `dayseye-backup` trong Google Drive, xem có file mới của hôm nay.

## 2. Kiểm tra

Ngay sau khi cài:

- Mở https://drive.google.com, có thư mục `dayseye-backup`, bên trong có một file tên dạng `dayseye-2026-12-25_210500.json.gz`.
- Trong Apps Script, bấm hình đồng hồ **Triggers** (Trình kích hoạt): có đúng một dòng `dailyBackup`.

Hằng tuần: sáng thứ Hai có email "[dayseye] Sao lưu nhật ký vẫn chạy". **Tuần nào không thấy email này thì sao lưu đã ngừng.** Xem cả hộp thư rác trước, rồi mở Apps Script, mục **Executions** (Lượt thực thi) để xem lần chạy gần nhất.

## 3. Khi nhận được email báo lỗi

| Email nói | Cần làm |
|---|---|
| Supabase từ chối: sai SUPABASE_KEY hoặc BACKUP_TOKEN | So lại 3 giá trị ở bước 6 với `.env.local` |
| Mã lỗi 5xx, hoặc không kết nối được | Mở trang quản lý Supabase xem dự án có bị tạm dừng (Paused) không, có thì bấm Resume. Nếu không, đêm sau sẽ tự chạy lại |
| Dữ liệu thay đổi trong lúc tải | Có người viết đúng lúc đó. Chỉ bị một đêm thì bỏ qua |
| Số bài nhật ký giảm mạnh | Nếu không phải do mọi người tự xóa thì có sự cố. Đừng xóa file nào trong Drive, xem mục 5 |
| Google Drive sắp đầy | Xóa thứ khác trong tài khoản Google đó, hoặc tải bớt file sao lưu cũ về máy rồi xóa trên Drive |

Muốn chạy ngay không đợi đến đêm: trong Apps Script chọn hàm `dailyBackup` rồi bấm **Run**.

## 4. Tải một bản về máy

Trong VS Code, mở Terminal và chạy:

```
npm run backup
```

File nằm trong thư mục `backups/`, không bị đưa lên GitHub. Nên chạy trước mỗi lần thay đổi lớn.

## 5. Khôi phục khi có sự cố

**Chỉ mất một bài:** không cần file sao lưu. Bấm tên bạn > "Đã xóa gần đây", hoặc mở bài rồi bấm nút đồng hồ "Bản cũ".

**Mất cả dự án Supabase:** cách dễ nhất là mở Claude Code trong thư mục này và nói "Khôi phục dữ liệu theo mục 5 của docs/huong-dan-sao-luu.md". Các bước:

1. Tải file `.json.gz` mới nhất còn tốt từ Drive về thư mục `backups/`. Giữ nguyên đuôi `.gz`, không giải nén.
2. Tạo dự án Supabase mới. Mã dự án là 20 chữ cái trong địa chỉ trang quản lý. Các lệnh dưới đây thay `<mã dự án>` bằng mã đó.
3. Tạo bảng: `npx supabase link --project-ref <mã dự án>`, rồi `npx supabase db push --remote=<mã dự án>`. Đẩy cấu hình đăng nhập: `npx supabase config push`.
4. Sửa `VITE_SUPABASE_URL` và `VITE_SUPABASE_PUBLISHABLE_KEY` trong `.env.local` và trên Vercel (Settings > Environment Variables) theo dự án mới, rồi cho Vercel build lại.
5. Nạp mã sao lưu vào dự án mới: `npm run backup:token -- <mã dự án>`.
6. Nhờ mọi người mở web và **đăng ký lại bằng đúng email cũ**, chưa viết gì vội. Mật khẩu đặt mới, vì file sao lưu không có mật khẩu.
7. Khôi phục: `npm run restore -- backups/<tên file> <mã dự án>`
   - Với **file sao lưu đã mã hóa** (có bảng `user_keys`): lệnh khôi phục tự bỏ chìa của tài khoản vừa đăng ký lại và khôi phục chìa cũ trong file (kể cả chìa `archived`). Khi người dùng đăng nhập bằng mật khẩu mới vừa đặt, web sẽ hỏi **mật khẩu cũ** (trước khi mất dự án) hoặc **mã khôi phục** đúng một lần, sau đó tự khóa lại chìa bằng mật khẩu mới.
   - Với **file sao lưu cũ** chưa có bảng `user_keys`: lệnh khôi phục bỏ chìa mới tạo, để lần đăng nhập sau web tự chạy lại màn bật khóa.
8. Đọc bảng kết quả:
   - `đã khôi phục`: xong, từng dòng đã được so khớp với file.
   - `chưa đăng ký lại`: nhờ người đó đăng ký, rồi chạy lại lệnh ở bước 7.
   - `tài khoản đã có dữ liệu`: bị bỏ qua để không đè lên bài đang có. Lần chạy sau, những người đã khôi phục xong cũng hiện dòng này, là bình thường.
9. Sửa `SUPABASE_URL` và `SUPABASE_KEY` trong Script Properties của Apps Script, rồi chạy lại `setup`.

Lệnh khôi phục ghi hết hoặc không ghi gì: nếu giữa chừng có lỗi thì database vẫn như trước khi chạy.

**Thử khôi phục mà không đụng dữ liệu thật:** mở Docker Desktop, bật Supabase trên máy (lệnh trong `CLAUDE.md`), rồi chạy lệnh ở bước 7 nhưng không ghi mã dự án.

Để kiểm tra tự động toàn bộ quá trình khôi phục (tạo tài khoản trống, chạy restore, so từng dòng từng cột độc lập, thử đăng nhập qua API, thử viết/sửa/xóa/khôi phục, chạy restore lần 2 và tự dọn):

```
npm run test:restore -- backups/<tên file>
```

Có thể truyền nhiều file cùng lúc. Lệnh này chỉ chạy khi địa chỉ Supabase là `localhost` hoặc `127.0.0.1` và không in email hay nội dung nhật ký.

## 6. Đổi mã bí mật

Làm khi nghi mã bị lộ:

1. Xóa dòng `BACKUP_TOKEN=` trong `.env.local`.
2. Chạy `npm run backup:token -- znmfomwvqteitubvhulx`. Mã cũ hết tác dụng ngay.
3. Copy mã mới từ `.env.local` vào `BACKUP_TOKEN` trong Script Properties, rồi chạy `setup` để thử.

## 7. Khi nào được xóa các file sao lưu cũ chưa mã hóa?

Các file sao lưu chụp trước Giai đoạn 14 vẫn còn chứa chữ thường. Tuyệt đối **không xóa vội** để còn đường quay lại nếu có sự cố. Chỉ xóa các file sao lưu cũ trên máy và trên Google Drive khi thỏa mãn **đủ cả 3 điều kiện**:

1. Mọi người dùng đã bật khóa xong (kiểm tra bằng `npm run lock-status`, mọi bảng đều còn `0` dòng chữ thường).
2. Ít nhất một file sao lưu mới (đã mã hóa, có bảng `user_keys`) đã chạy `npm run test:restore` thành công.
3. Đã qua thêm **ít nhất 30 ngày** dùng ổn định kể từ ngày mọi người khóa xong.
