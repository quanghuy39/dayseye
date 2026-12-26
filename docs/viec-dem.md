# Việc đêm: giai đoạn 9 phần B và giai đoạn 10

Người dùng đang ngủ, không trả lời được. Làm hết các chặng dưới đây theo thứ tự, không dừng để hỏi.

Giữ code ở mức cơ bản để tôi đọc hiểu, ko làm phức tạp quá mức cần thiết nhưng vẫn đáp ứng đủ yêu cầu.

## Mỗi lần bắt đầu hoặc được gọi dậy

1. Đọc `CLAUDE.md`, `GEMINI.md`, file này, rồi mục "Tiến độ việc đêm" trong `process.md` (chưa có thì tạo, mỗi việc nhỏ một dòng `[ ]`).
2. Chạy `git status`, `git log --oneline -5`, đọc `git diff`. Có thay đổi dở thì làm tiếp từ đó, không xóa, không `git checkout`, không `git reset`.
3. Phiên này đang làm dở một việc thì làm tiếp việc đó, không làm lại từ đầu.
4. Làm xong mỗi việc nhỏ thì ghi ngay vào "Tiến độ việc đêm": xong gì, đang dở gì, bước kế tiếp. Hết hạn mức giữa chừng thì lần sau đọc phần này để làm tiếp.
5. Xong hết mọi chặng thì hủy lịch gọi dậy.

## Quy tắc khi chạy một mình

- Bản thiết kế thiếu chi tiết: chọn cách đơn giản và an toàn nhất, ghi vào "Quyết định tự chọn" trong báo cáo.
- Một lỗi thử 3 cách không được: ghi lại, bỏ riêng việc đó sao cho web vẫn chạy bình thường, làm việc khác. Không đưa tính năng hỏng lên web.
- Được tự chạy mọi lệnh cần thiết, commit, push lên `main` và đẩy migration lên Supabase thật khi đạt mục "Đưa lên web".
- Không bao giờ được:
  - Xóa, sửa hàng loạt hoặc khôi phục đè dữ liệu trên Supabase thật. `npm run restore` chỉ chạy với Docker.
  - `supabase db reset` với dự án thật, `git push --force`, `git reset --hard`, xóa nhánh, xóa file ngoài thư mục dự án.
  - Mở, in nội dung `.env.local` và file trong `backups/`. Ghi mật khẩu, khóa vào file hoặc báo cáo.
  - Đổi gói trả tiền, tạo tài khoản mới, đổi cài đặt bảo mật của Supabase, Vercel, GitHub.
  - Sửa migration đã chạy, `entrySaver.js`, `draftSaver.js` và cách lưu bài. Thêm thư viện. Commit thư mục `Claude outputs/`.

## Đọc trước khi viết code

- `docs/thiet-ke-web-nhat-ky.md` phiên bản 17: mục 2.10, 2.14, 2.15, 2.17, 2.19 đến 2.23, mục 6 (quy tắc 18 đến 25), và phần "Giai đoạn 9, phần B", "Giai đoạn 10" ở mục 9.
- Bản thử `docs/mau-giao-dien/giai-doan-10/khu-vuon-canh-vat.html`. Mở bằng trình duyệt, chụp ở 1440x900 và 390x844, ngày và tối, trước khi viết code. Lấy hình vẽ, vị trí, màu, chuyển động ở đây. Không chép nguyên file vào `src`. Số liệu trong đó là ví dụ.
- Trang Cửa hàng: hàm `store`, `storeUI`, `mine`, `sell` trong bản thử đó.

## Chặng 0: sửa một lỗi hiển thị, commit riêng

Ở 390x844, khi lướt tới giữa khu vườn lớn, biển "Nhà kính" và bông hoa trên nóc bị hàng nút phía trên che. Nguyên nhân: đã trừ chiều cao menu dưới khi đặt đồ, nhưng chiều rộng cảnh và cỡ hình vẫn tính theo cả màn hình. Tính hai thứ này theo `groundHeight` để mọi hình nhỏ lại cùng tỉ lệ. Thử cả 360x640 và 390x844.

## Chặng 1: database, một migration mới cho cả 9B và 10

- `characters.kind`: bỏ 8 loại `frog`, `pigeon`, `ladybug`, `hedgehog`, `dragonfly`, `squirrel`, `owl`, `chick`, thay bằng `jar`, `mailbox`, `rainbow`, `bench`, `pinwheel`, `basket`, `lantern`, `balloon`. Trước khi đẩy, đếm trên Supabase thật bằng câu chỉ đọc: có dòng nào thuộc 8 loại cũ thì dừng chặng này, không xóa, ghi vào báo cáo.
- `characters`: thêm `rare_unlocked_at`, `uses_rare` (cho phép trống để khôi phục được file cũ). `uses_rare` là đúng thì `rare_unlocked_at` phải có. Người dùng được đổi `uses_rare`, không ghi thẳng được `rare_unlocked_at`.
- Hàm `unlock_rare(kinds)` theo quy tắc 25. Đặt `search_path` trống, kiểm tra `auth.uid()`, chỉ cho người đã đăng nhập gọi.
- Không gắn trigger vào `entries`, `answers`. Không thêm bảng, nên không sửa `Code.gs`.
- Bổ sung `scripts/check-db.mjs`: mở màu của người khác, đổi `uses_rare` khi chưa mở, gửi loại sai, gọi lại hai lần, mua con vật chưa mở khóa, mua con thứ 4.
- Thử khôi phục trên Docker: file mới và file cũ thiếu hai cột này.

## Chặng 2: cửa hàng, kho, bán lại (mục 2.19)

- Trang `/cua-hang` trong Layout, mục ở sidebar kèm số hạt, mục ở menu tài khoản dưới 768px, nút ở khu vườn lớn thay cho ô số hạt.
- Số hạt ở sidebar, khu vườn, cửa hàng luôn khớp nhau sau khi mua, bán, viết bài. Dùng chung một chỗ giữ số hạt, làm giống `DueLettersContext.jsx`.
- Mua, bán: dùng lại cách giữ mã và xử lý mất mạng của `PondPage.jsx`. Tách phần chung ra để không chép hai lần. Mua lỗi do database từ chối thì hiện đúng lý do.
- Hộp "Khu vườn của tôi" thay hộp cũ ở mọi nơi mở nó: trang chủ, khu vườn lớn, Lịch viết, Cài đặt.
- Bấm − thì cất con mua thêm trước, hết mới tới con được tặng. Bán thì ưu tiên con đang trong kho.
- Hai khu vườn hiện được nhiều con cùng loài. `bigGardenMotion.js` và `guestFlight.js` đang tìm con theo loài, phải đổi sang mã riêng của từng con. Mua, cất, bán một con thì các con khác giữ nguyên vị trí.
- Điểm đứng của thỏ: chỉ giữ các điểm bên trái và phía trên ao, đường nhảy không băng qua mặt ao.

## Chặng 3: cảnh vật (mục 2.20)

- 8 món ở khu vườn lớn, đúng hình, vị trí và phản ứng trong bản thử. Thử ở mức 0, 14, 30, 130, 365 ngày, có món che nhau thì dời.
- Kiểm tra điều kiện khi mở trang chủ, sau khi viết bài, trả lời câu hỏi, mở thư và sau khi gửi số lần chạm. Dùng `get_special_progress` và số ngày được tưới ở `garden.js`.
- Đếm chạm hoa: một file riêng, nghe ở cùng chỗ với `scenePlay.js`, không thêm bộ nghe vào từng bông hoa. Số chưa gửi giữ trên máy theo từng người dùng, gửi mỗi 5 giây và khi rời trang, gửi lỗi thì giữ lại cho lần sau. Mỗi lần gửi tối đa 50.
- Hộp báo món mới không được mở khi đang ở trang viết hoặc đang gõ.
- Món ẩn chưa mở: tên và điều kiện không có trong nội dung, `aria-label`, `title`, `data-*` của trang.

## Chặng 4: đưa 9B lên web

Làm đủ mục "Kiểm tra" và "Đưa lên web". Xong chặng này mới sang giai đoạn 10.

## Chặng 5: màu hiếm (mục 2.22)

- Mỗi loài một bảng đổi màu trong `Guest.jsx` hoặc file danh sách nhân vật, không vẽ lại hình.
- Áp dụng ở cả khu vườn tháng này, khu vườn lớn, nhà kính, Lịch viết, hộp báo, cửa hàng.

## Chặng 6: nhìn lại ngày này (mục 2.23)

- Tính ngày trong `dates.js`, có test cho ngày 31, 29/2, tháng 1.
- Thẻ đã ẩn nhớ trên máy theo người dùng và ngày.

## Chặng 7: cảnh cặp (mục 2.21)

- Một file riêng cho 4 cảnh, có hàm dừng. Cảnh bị dừng giữa chừng thì hai con trở về trạng thái bình thường, không kẹt chỗ.
- Để thử nhanh, cho phép đổi khoảng cách giữa hai cảnh khi chạy trên máy, không có trên web thật.

## Chặng 8: đưa giai đoạn 10 lên web

Làm lại "Kiểm tra" và "Đưa lên web".

## Kiểm tra

1. `npm test`, `npm run build` sạch. Có test cho hàm thuần mới.
2. Docker: `npm run test:db` đạt hết.
3. Trình duyệt nối Docker, làm từng dòng của phần tương ứng ở mục 9, có:
   - Mất trả lời mạng lúc mua và bán, đóng hộp rồi bấm lại.
   - Hai tab cùng mở một món, cùng mua.
   - Viết bài khi `collect_seeds`, `get_special_progress`, `add_taps`, `unlock_rare` đều lỗi: bài vẫn lưu, hộp báo vẫn mở.
   - Cảnh tối bằng cách giả lập đồng hồ 20:00, không chỉ đổi `data-scene`.
   - Chrome giả lập "Giảm chuyển động".
4. Chụp rồi MỞ XEM ảnh ở 1440x900, 1180x820, 820x1180, 390x844, 1920x1080, ngày và tối. Lưu vào `docs/mau-giao-dien/giai-doan-10/anh-that/`, không có dữ liệu thật. So với bản thử, sửa chỗ che nhau.
5. Trang chủ ở 1520x686 và 1440x900 không phải cuộn.
6. Số khung hình mỗi giây với CPU chậm 4 lần: khu vườn lớn có 8 con và 8 cảnh vật, ở 1440x900 và khi lướt ở 390x844.
7. Các trang cũ vẫn chạy: viết và tự lưu, câu hỏi, niêm phong thư, Lịch viết, Nhà kính, Ao sen.
8. Chỉ đánh dấu `[x]` cho dòng đã thử thật. Dòng cần máy thật thì để trống và ghi lý do.

## Đưa lên web

Chỉ làm khi mục "Kiểm tra" đạt.

1. `npm run backup`, kiểm tra file sao lưu được tạo và có dung lượng, không mở nội dung.
2. Có migration mới: `--dry-run` phải đúng một file, rồi đẩy. So số dòng mọi bảng cũ trước và sau, chạy `db advisors`. Số dòng giảm thì dừng mọi việc, ghi vào báo cáo.
3. Commit theo từng chặng, push `main`, mở https://dayseye.vercel.app kiểm tra trang đăng nhập tải được và không có lỗi trong console.
4. Web thật lỗi sau khi push: `git revert` commit gây lỗi rồi push lại, giữ web chạy được.

## Khi xong tất cả

- Cập nhật `process.md`: "Đang ở đâu", bảng giai đoạn, nhật ký.
- Để Docker và http://localhost:5173 chạy, tự đăng nhập thử lại, có một tài khoản thử 230 ngày viết liên tiếp, 500 hạt, đủ 8 cảnh vật, có bài đúng ngày này năm trước và tháng trước. Cách đăng nhập chỉ nói trong câu trả lời.
- In "BÁO CÁO VIỆC ĐÊM" trong một khối code: từng chặng xong hay chưa, commit, kết quả kiểm tra kèm con số, dòng nào ở mục 9 chưa thử được, quyết định tự chọn, việc đã bỏ qua và lý do. Không viết "không có lỗi" nếu chưa thử.
- Hủy lịch gọi dậy.
