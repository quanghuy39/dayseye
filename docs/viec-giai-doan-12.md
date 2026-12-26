# Việc giai đoạn 12 (nguyên văn prompt)

Tôi sắp đi ngủ và không trả lời được. Làm liên tục tới khi xong, không dừng để hỏi, không tạo kế hoạch chờ duyệt.
Giữ code ở mức cơ bản để tôi đọc hiểu, ko làm phức tạp quá mức cần thiết nhưng vẫn đáp ứng đủ yêu cầu.

MỤC TIÊU: giai đoạn 12, chỉ dẫn trong web (mục 2.25 của docs/thiet-ke-web-nhat-ky.md phiên bản 25) và sửa bông hoa bị lỗi ở Cửa hàng.

=== BƯỚC 0: LÀM NGAY, TÔI CÒN Ở ĐÂY ===
1. Kiểm tra: docs/thiet-ke-web-nhat-ky.md là phiên bản 25; có docs/mau-giao-dien/giai-doan-12/chi-dan.html; Docker chạy; Supabase CLI đã đăng nhập; git push --dry-run được; npx supabase db push --remote --dry-run được.
2. Chạy thử mỗi loại lệnh sẽ dùng (npm, node, git, npx supabase, trình duyệt điều khiển bằng script), để hộp hỏi quyền hiện ra lúc này.
3. Lưu nguyên prompt này vào docs/viec-giai-doan-12.md. Tạo mục "Tiến độ giai đoạn 12" trong process.md, mỗi việc nhỏ một dòng [ ].
4. Đặt lịch gọi lại mỗi giờ nếu công cụ có. Mỗi lần được gọi: đọc docs/viec-giai-doan-12.md, process.md, git status, git diff rồi làm tiếp từ chỗ dở, không làm lại từ đầu. Hết hạn mức thì đợi có lại rồi làm tiếp. Xong hết thì hủy lịch.
5. Thiếu gì thì nói ngay. Đủ thì in: ĐÃ SẴN SÀNG, BẠN ĐI NGỦ ĐƯỢC.

=== CÁCH CHẠY LỆNH ===
- Dùng tùy chọn không hỏi lại của chính lệnh đó (ví dụ --yes) cho những việc prompt này cho phép.
- Lệnh ngắn, một việc một lệnh. Việc phức tạp viết vào file .mjs tạm rồi chạy bằng node, không ghép $(...) hay chuỗi PowerShell dài.
- Chỉ đọc, ghi trong thư mục dự án và thư mục tạm. Mở trình duyệt bằng script như các lần trước, không dùng trình duyệt có hộp hỏi quyền.
- Bị từ chối quyền thì không tìm đường vòng: ghi lại, bỏ việc đó, làm việc khác.
- Một lỗi thử 3 cách không được: ghi lại, bỏ riêng phần đó sao cho web vẫn chạy bình thường.

=== KHÔNG ĐƯỢC LÀM ===
- Sửa entrySaver.js, draftSaver.js và cách lưu bài. Sửa migration đã chạy. Sửa Code.gs, .env.local. Thêm thư viện.
- Thử nghiệm trên dự án Supabase thật. Mọi thử nghiệm chạy ở Docker, trình duyệt không được gọi *.supabase.co.
- Xóa, khôi phục, sửa hàng loạt dữ liệu thật. supabase db reset với dự án thật. git push --force, git reset --hard, git checkout để bỏ thay đổi.
- In hoặc commit email, mật khẩu, khóa, BACKUP_TOKEN, nội dung nhật ký, backups/, "Claude outputs/".
- Đổi cài đặt bảo mật, tường lửa, gói trả tiền.

=== VIỆC 1: SỬA BÔNG HOA Ở CỬA HÀNG, COMMIT RIÊNG ===
src/pages/ShopPage.jsx, nút "Khu vườn của tôi": FlowerIcon là thẻ <svg> có gốc ở góc trái trên, đặt lồng trong svg khác nên lệch sang phải và xuống dưới, bị khung cắt, rời khỏi thân. Thay bằng FlowerHead (gốc ở tâm hoa) trong <g transform="translate(0 -46) scale(0.62)">. Dọn import thừa. Chụp trước và sau ở 5 cỡ, ngày và tối: hoa liền thân, đủ cánh.

=== VIỆC 2: DATABASE, MỘT MIGRATION MỚI ===
- Thêm profiles.seen_guides text[], cho phép trống, không có mặc định, nên tài khoản đang có sẽ là null. Sau đó đặt mặc định '{}' để tài khoản tạo mới là danh sách rỗng. null = tài khoản cũ, {} = tài khoản mới.
- Giới hạn tối đa 60 mục. Chỉ cấp quyền update cột này cho authenticated, policy cũ đã giới hạn đúng dòng của mình.
- Không sửa trigger tạo tài khoản. Không cập nhật dữ liệu.
- check-db.mjs: tài khoản mới có {}; A sửa được, B không đọc và không sửa được của A; quá 60 mục bị chặn.
- Chạy npm run test:restore với file cũ nhất và mới nhất trong backups/, cùng một file tạo từ Docker có seen_guides. File cũ khôi phục xong thì cột này là null.

=== VIỆC 3: LỚP CHỈ DẪN ===
Đọc chi-dan.html và mở bằng trình duyệt trước khi viết code. Lấy từ đó: lớp tối, khung sáng, thẻ chỉ dẫn, câu chữ, thứ tự. Không chép nguyên file vào src.

Gợi ý chia file:
- src/lib/guideList.js: danh sách chỉ dẫn và hàm thuần chọn chỉ dẫn nào được hiện, có test. Thêm chức năng mới sau này chỉ thêm một mục ở đây.
- src/lib/GuideContext.jsx: đang ở bước nào, đã xem gì, lưu seen_guides.
- src/components/GuideLayer.jsx: vẽ lớp tối, khung sáng, thẻ.
- Đánh dấu chỗ cần chỉ bằng thuộc tính data-guide.

Yêu cầu của lớp chỉ dẫn:
- Vẽ ngoài khung trang (portal). Bốn tấm trong suốt chặn chạm quanh chỗ sáng, để chính chỗ sáng nhận chạm và kéo thật. Phần tối và bo góc vẽ bằng một khung có box-shadow, không nhận chạm.
- Đo lại vị trí liên tục trong lúc hiện, vì trang cuộn, xoay máy, con vật di chuyển. Không thấy chỗ cần chỉ trong 3 giây thì bỏ qua bước, không kẹt màn hình tối. Rời trang giữa chừng thì dọn sạch.
- Chỗ cần chỉ nằm ngoài khung nhìn (điện thoại, ao ở xa) thì tự cuộn tới trước.
- Không hiện khi có dialog đang mở, khi con trỏ ở trong ô chữ, khi khu vườn đang quay.
- Chạm vào ô chữ thì sáng lại ngay, trước khi gõ. Nút Hoàn thành và Niêm phong chỉ sáng viền, thẻ không che chữ đang viết.
- Bước hai dấu chấm: vuốt ngang vẫn phải được. Cảnh bắt đầu quay là màn hình sáng lại.
- Bàn phím: Esc để bỏ qua, Tab chỉ đi trong chỗ sáng và thẻ, không làm mất con trỏ. Thẻ có tên cho trình đọc màn hình.

Lưu đã xem:
- Thêm seen_guides vào PROFILE_COLUMNS ở AuthContext.jsx. profileState khác 'ready' thì không hiện chỉ dẫn nào.
- Trước khi lưu, đọc lại cột này rồi gộp, để hai máy không ghi đè nhau. Lưu lỗi thì vẫn nhớ trong lần mở web đó và thử lại sau, không báo lỗi che màn hình.
- "Mỗi lần mở web chỉ một chỉ dẫn chức năng mới": nhớ bằng sessionStorage, có try/catch.

Người mới:
- Đánh dấu đã xem phần chào ngay khi bấm "Bắt đầu" hoặc "Để sau".
- Đóng hộp "hoa vừa nở" trong lúc đang đi 5 bước thì về trang chủ, kể cả bấm "Xem khu vườn". Ngoài lúc đó giữ như cũ.
- "Để sau" ở bước 1 thì sang bước 4.

Tài khoản cũ (seen_guides là null):
- Lần đầu ở trang chủ, tính các chức năng đã mở từ trước và đánh dấu đã xem cùng lúc với hộp bổ sung, để không báo "Mới mở" sai. Tải thiếu dữ liệu để tính thì đợi lần sau, chưa lưu gì.
- Chỉ còn 1 hoặc 2 chỗ thì chữ trong hộp ghi đúng số chỗ.

Chức năng mới: điều kiện, thứ tự, chỗ hiện theo bảng ở mục 2.25. Chỗ nào web chưa có sẵn số liệu thì dùng lại hàm đang có, không thêm hàm database. Kéo cảnh vật: chọn món đang hiện, không chọn cầu vồng vào buổi tối. Đang ở "Tháng này" thì chỉ dẫn của khu vườn lớn đợi tới khi người dùng sang đó.

Cài đặt: thêm dòng "Xem lại chỉ dẫn" cùng kiểu với dòng "Khu vườn của tôi", chạy như mục 2.25, đi đủ 3 chỗ dù đã dùng rồi.

=== VIỆC 4: KIỂM TRA TRÊN DOCKER ===
Thử từng dòng của giai đoạn 12 ở mục 9 bằng thao tác thật trên trình duyệt:
- Đăng ký tài khoản mới rồi đi hết 5 bước; làm lại với "Để sau", "Bỏ qua hết", Esc, tải lại trang, nút quay lại ở từng bước.
- Tài khoản cũ có 0, 12, 30, 60, 130 ngày, có và chưa có câu trả lời, thư.
- Từng chỉ dẫn chức năng mới, gồm ngày 1 của tháng bằng giờ giả lập. Hai cửa sổ cùng tài khoản.
- Đang gõ bài, câu trả lời, thư: so chữ trên trang với database, không mất chữ. Bàn phím ảo giả lập.
- Mất mạng, seen_guides lưu lỗi, hồ sơ tải lỗi, "Giảm chuyển động".
- Cỡ 390x844, 820x1180, 1180x820, 1440x900, 1536x695, ngày và tối.
- Các phần cũ không hỏng: chạm hoa, kéo cảnh vật, kéo đồ ở ao, lướt giữa hai cảnh, viết và tự lưu.
Lưu ảnh vào docs/mau-giao-dien/giai-doan-12/anh-that/. Tự xem từng ảnh, đừng chỉ dựa vào script.

=== VIỆC 5: ĐƯA LÊN WEB ===
Chỉ làm khi npm run lint, npm test, npm run build, npm run test:db, npm run test:restore đều đạt. Có mục nào chưa đạt thì commit ở máy, không đẩy migration, không push, ghi rõ lý do.
1. npm run backup.
2. Xem trước bằng --dry-run, chỉ được có đúng một migration mới. Đẩy migration lên Supabase thật TRƯỚC. Kiểm tra bằng lệnh chỉ đọc: có cột seen_guides, tài khoản đang có đều là null, số dòng các bảng như trước.
3. Sau đó mới push lên main. Làm ngược thứ tự thì web thật không tải được hồ sơ người dùng.
4. Đợi Vercel xong, mở https://dayseye.vercel.app/dang-nhap kiểm tra trang chạy. Không đăng nhập tài khoản thật.
5. Cập nhật process.md và mục 9: chỉ đánh [x] dòng đã thử thật.
6. Để sẵn bản thử Docker qua mạng nội bộ như lần trước, có một tài khoản mới tinh và một tài khoản cũ 30 ngày. Địa chỉ http nội bộ không có crypto.randomUUID nên không viết bài được, ghi rõ điều này, không sửa code vì nó.
7. In "BÁO CÁO GIAI ĐOẠN 12" trong một khối code theo mẫu cuối process.md: việc đã làm, kết quả từng dòng kiểm tra, quyết định tự chọn, chỗ bị từ chối quyền, chưa kiểm tra được. Tài khoản thử in ở ngoài khối.
