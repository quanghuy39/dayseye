# Quy tắc cho Claude Code: web nhật ký

Tiến độ hiện tại: @process.md

## Dự án

- Web nhật ký cá nhân, dưới 5 người dùng, miễn phí, phi thương mại.
- Chủ dự án chưa từng làm web, chỉ đọc hiểu code cơ bản. Máy Windows, dùng PowerShell và VS Code.
- Trả lời, giải thích và viết comment bằng tiếng Việt. Tên biến, tên hàm bằng tiếng Anh.

## Đọc trước khi làm

1. `process.md`: đang ở giai đoạn nào, còn việc gì.
2. `docs/thiet-ke-web-nhat-ky.md`: bản thiết kế chuẩn. Đọc hết ở lần đầu, các lần sau đọc phần liên quan.
3. `docs/mau-giao-dien/danh-sach-man-hinh.md`: tìm ảnh mẫu của màn hình sắp làm, xem ảnh trong `anh/`. Cần hình vẽ hoa, đồi, mặt trời, thư thì lấy mã SVG trong `html/`.
4. `docs/cau-hoi-365.csv`: 365 câu hỏi. Không tự sửa nội dung.

File trong `html/` chỉ để tham khảo hình vẽ, màu và khoảng cách. Không chép nguyên file vào `src/`. Số liệu và tên trong ảnh mẫu là ví dụ, không đưa vào code.

Khi yêu cầu trái với bản thiết kế, nêu điểm khác nhau và hỏi trước khi làm.

## Cách làm việc

- Chỉ làm đúng giai đoạn được giao trong mục 8 của bản thiết kế. Không làm trước giai đoạn sau.
- File `GEMINI.md` dùng lại file này làm quy tắc chung cho Antigravity.
- Tự làm mọi việc có thể: kiểm tra công cụ đã cài, cài thư viện, tạo file, chạy web, đọc lỗi và sửa lỗi, tạo repo, commit, đưa web lên mạng bằng lệnh. Không bảo người dùng gõ lệnh mà mình tự chạy được.
- Chỉ dừng lại nhờ người dùng ở các việc sau:
  - Tạo tài khoản và đăng nhập GitHub, Supabase, Vercel trên trình duyệt.
  - Dán khóa vào `.env.local`. Tạo sẵn file với tên biến để trống, rồi chỉ rõ lấy khóa ở đâu.
  - Cài phần mềm vào Windows hoặc cần quyền quản trị.
  - Xóa dữ liệu, xóa bảng, thao tác không khôi phục được, hoặc phát sinh chi phí.
  - Bản thiết kế thiếu thông tin và mỗi cách hiểu cho ra kết quả khác hẳn nhau.
- Gom các việc cần người dùng làm vào một lần, đánh số từng bước, nói rõ bấm vào đâu.
- Gặp lỗi thì tự tìm nguyên nhân và sửa. Sau 3 cách vẫn không được thì dừng, nói đã thử gì và cần gì.

## Code

- Giữ code ở mức cơ bản để người dùng đọc hiểu, không làm phức tạp quá mức cần thiết nhưng vẫn đáp ứng đủ yêu cầu.
- React + Vite + JavaScript (không TypeScript), React Router, Tailwind CSS, TipTap, Supabase. Muốn thêm thư viện khác thì nêu lý do trước.
- Mỗi trang một file trong `src/pages`. File dài quá khoảng 200 dòng thì tách phần dùng chung ra `src/components`.
- Đầu mỗi file có một dòng comment nói file này làm gì. Chỗ khó hiểu thì comment giải thích vì sao.
- Mọi phép tính ngày giờ nằm trong `src/lib/dates.js`, dùng múi giờ `Asia/Ho_Chi_Minh`.
- Màu và cỡ chữ lấy từ mục 4 của bản thiết kế, khai báo một chỗ.
- Kiểm tra giao diện ở 5 cỡ: 1440x900, 1180x820, 820x1180, 390x844, 1920x1080.

## Bảo mật

- Mọi bảng đều bật Row Level Security. Quy tắc ở mục 6 của bản thiết kế phải làm ở database, không chỉ ẩn trên giao diện.
- Giao diện chỉ dùng khóa công khai của Supabase (publishable hoặc anon). Không đưa `service_role`, secret key hay mật khẩu database vào code, GitHub, `process.md` hoặc câu trả lời.
- `.env.local` nằm trong `.gitignore`. Kiểm tra lại trước mỗi lần push.
- Thay đổi database bằng file mới trong `supabase/migrations`. Không sửa file đã chạy.
- Trước khi đẩy migration hoặc xóa, sửa dữ liệu hàng loạt, chạy `npm run backup`.
- Mọi câu lệnh hiện hoặc đếm bài từ `entries`, thư từ `letters` phải có điều kiện `deleted_at` trống. Chỉ trang "Đã xóa gần đây" và trang báo "đang ở Đã xóa gần đây" được đọc dòng đã xóa.
- `BACKUP_TOKEN` và file trong `backups/` đọc được nhật ký của mọi người: không in ra, không commit, không mở xem nội dung.
- **Mã hóa đầu cuối:** mọi cột mới chứa chữ người dùng viết phải được khóa bằng `encryptField` / `openData` trước khi gửi lên Supabase và kiểm tra trong trigger `zz_require_encrypted`. Các migration về sau **không được dựa vào cột `name`** của `categories`, `moods`, `note_kinds` (vì `name` đã bị mã hóa thành `enc1:...`), mà phải dựa vào `is_default`, `position`, `id` hoặc các cột không mã hóa khác.

## Kết thúc một giai đoạn

1. Chạy `npm run lint` rồi `npm run build`, không còn lỗi.
2. Tự kiểm tra điều kiện "Xong khi" ở mục 8 và các mục liên quan trong mục 9. Nói rõ mục nào đã kiểm tra, mục nào chưa kiểm tra được.
3. Cập nhật `process.md`.
4. Commit. Push khi người dùng đồng ý, vì push sẽ cập nhật web thật.
5. In ra "BÁO CÁO GIAI ĐOẠN" theo mẫu cuối `process.md`, đặt trong một khối code để người dùng copy một lần.
6. Dừng lại chờ người dùng kiểm tra.

Cập nhật `process.md` cả khi phải dừng giữa chừng, để phiên sau làm tiếp được.

## Lệnh hay dùng

- `npm run dev`: chạy web trên máy, mở http://localhost:5173
- `npm test`: kiểm tra các hàm ngày giờ trong `src/lib/dates.js`
- `npm run lint`: kiểm tra lỗi biến/thẻ JSX chưa khai báo bằng ESLint (chạy trước mỗi lần build)
- `npm run build`: tạo bản chính thức trong `dist/`, phải không có lỗi
- `npm run test:db`: kiểm tra phân quyền trên Supabase trong Docker (phải bật trước, xem lệnh `supabase start` bên dưới). Tự tạo hai tài khoản thử rồi tự xóa, không đọc `.env.local`, không đụng dự án thật
- `npx supabase db push --remote --dry-run`: xem migration nào sẽ được đẩy lên. Bỏ `--dry-run` để đẩy thật
- `npx supabase db query --remote --read-only "select ..."`: đọc database bằng quyền quản trị
- `npx supabase db advisors --remote`: chạy công cụ kiểm tra bảo mật của Supabase
- `npx supabase config diff`: so cấu hình đăng nhập trong `supabase/config.jsonc` với Supabase. Đẩy lên bằng `config push`
- `npm run backup`: tải một bản sao lưu về `backups/` (không nằm trong git)
- `npm run restore -- <file>`: khôi phục vào Supabase trong Docker. Thêm mã dự án ở cuối để khôi phục vào dự án thật, chỉ làm khi người dùng yêu cầu
- `npm run test:restore`: kiểm tra khôi phục sao lưu trên Docker
- `npm run lock-status`: xem trạng thái khóa nhật ký và số dòng chữ thường còn lại ở từng bảng (chế độ chỉ đọc, không in nội dung)
- `npm run reset-password -- <email>`: đặt lại mật khẩu cho người quên, làm trên dự án thật. Người dùng tự chạy. Claude chỉ thử với `--docker` ở cuối, không in mật khẩu tạm trong câu trả lời
- `npx supabase start -x realtime,storage-api,imgproxy,mailpit,postgres-meta,studio,edge-runtime,logflare,vector,supavisor`: bật Supabase trong Docker để thử, tắt bằng `npx supabase stop`
- Không chạy `vercel env pull`, vì sẽ ghi đè `.env.local`
