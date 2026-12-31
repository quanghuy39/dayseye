# Tiến độ web nhật ký

Claude Code cập nhật file này sau mỗi phần việc. Người dùng không cần sửa. Không ghi mật khẩu hay khóa bí mật ở đây.

## Đang ở đâu

- **Đã xong giao diện Đang tải toàn web theo Mẫu 3.1 (Ốc sên cõng lá mầm + hoa Dayseye bật nở phía sau, 31/12/2026)**:
  - **Component & CSS dùng chung**: tạo `src/components/GardenLoader.jsx` (3 chế độ `fullscreen` / `card` / `inline`, hỗ trợ `compact` và `progress` thật hoặc chạy mượt tiệm cận tới 88%, tự hiện dòng nhắc dịu *"Mạng hơi chậm một chút, bạn đợi thêm xíu nhé…"* sau 4 giây, tôn trọng `prefers-reduced-motion`) và thêm bộ style `.gl-*` đồng bộ 4 buổi sáng/tối trong `src/index.css`.
  - **Phủ toàn bộ các trang trên web**: gắn vào `src/App.jsx` (mở web), `src/components/KeyGate.jsx` (mở khóa sổ), `src/pages/LoginPage.jsx` & `src/pages/RegisterPage.jsx` (khi bấm Đăng nhập / Tạo tài khoản), `src/components/HomeGarden.jsx` (Trang chủ), `src/pages/JournalPage.jsx`, `src/pages/EntryPage.jsx`, `src/pages/WritePage.jsx`, `src/pages/LettersPage.jsx`, `src/pages/LetterPage.jsx`, `src/pages/WriteLetterPage.jsx`, `src/pages/CalendarPage.jsx`, `src/pages/MemoriesPage.jsx`, `src/pages/QuestionPage.jsx`, `src/pages/MoodsPage.jsx`, `src/pages/ShopPage.jsx`, `src/pages/TrashPage.jsx`, `src/pages/GreenhousePage.jsx`, `src/pages/PondPage.jsx`, `src/pages/AccountPage.jsx`, `src/pages/NotificationsPage.jsx`, `src/pages/VersionsPage.jsx` và `src/pages/GazettePage.jsx`. Không sửa database.
  - **Mẫu duyệt lưu tại**: `docs/mau-giao-dien/loading/mau-dang-tai.html` và `docs/mau-giao-dien/loading/mau-3-oc-sen.html`.
  - **Kiểm tra**: `npm run lint` (0 lỗi), `npm test` (220/220 đạt), `npm run build` sạch (`1.05s`). Đã commit cục bộ, **chưa push** (chờ người dùng đồng ý).

- **Đã xong sửa màu khung chọn cảm xúc (Mẫu 1) và thiết kế lại 9 khuôn mặt cảm xúc (Bộ A, 31/12/2026)**:
  - **Khung chọn cảm xúc trang viết (Mẫu 1)**: tách riêng `.mood-picker-surface` trong `src/index.css` và `src/components/WriteForm.jsx` với nền kem sáng trong (`#fffdf6` khi chưa chọn, pha `10%` màu hoa khi có cảm xúc) + viền mảnh `1.5px` đồng điệu (`#dad7cd` / pha `42%`) nổi rõ trên nền đồi đậm hơn (`#efe6cc` / `36%`); đồng bộ bản tối (`#2e415c` / `10%` + viền sáng mờ trên đồi `#213047` / `36%`).
  - **9 khuôn mặt cảm xúc chính (Bộ A nét mảnh Dayseye)**: cập nhật `src/components/Flower.jsx`, `src/lib/options.js` và `src/components/MoodScene.jsx` bổ sung 5 khuôn mặt riêng (`so`, `kho`, `ghen`, `xauho`, `chan`) cùng biểu cảm tương tác `PlayfulFace` và chỉnh nét `cuoi`, `buon`, `gian`, `lo` (giữ nguyên các mặt cũ cho hoa trang trí & cảm xúc tự tạo).
  - **Database**: đã `npm run backup` (`backups/dayseye-2026-12-31_115833.json.gz`, 16/16 bảng) và đẩy `supabase/migrations/20261231140000_inside_out_mood_faces.sql` lên Supabase thật (cập nhật bằng các cột không mã hóa, xác minh đủ 4/4 tài khoản có đúng 9 khuôn mặt mới: `buon, chan, cuoi, ghen, gian, kho, lo, so, xauho`).
  - **Mẫu duyệt lưu tại**: `docs/mau-giao-dien/trang-viet/mau-khung-cam-xuc.html`.
  - **Kiểm tra**: `npm test` (220/220 đạt), `npm run lint` (0 lỗi), `npm run build` sạch (`968ms`). Đã commit cục bộ, **chưa push** (chờ người dùng đồng ý).

- **Đã hoàn thiện Phòng đọc "Vườn tâm trí" theo Mẫu 1 đã duyệt (31/12/2026)**:
  - **Thanh đỉnh Trang nhất**: xóa chữ `"Vườn tâm trí"` thừa cạnh nút `← Về Câu hỏi` trong `src/pages/GazettePage.jsx` (chỉ hiện tiêu đề số báo khi đang đọc chi tiết).
  - **Tải tức thì 0ms cho mọi bìa báo**: thêm `prefetchCategory` (chống tải trùng), `prefetchAllGazetteCategories` (tải ngầm sẵn cả 4 phân loại ở lúc rảnh ngay khi mở `/vuon-tam-tri`) và `getCachedGazetteArticle` đồng bộ trong `src/lib/gazetteData.js`, kết hợp prefetch khi hover/focus ở `src/components/GazetteFront.jsx` để mở bìa chưa từng đọc cũng tức thì không nháy `"Đang mở số báo..."`.
  - **Bố cục chi tiết bài đọc (Mẫu 1)**: cập nhật `src/components/GazetteReader.jsx` bỏ hẳn khối banner kí hiệu phân loại (`ArticleArt`) khi đọc chi tiết; giữ **Mục lục bài viết** ở đầu bài trình bày theo thứ tự từ trên xuống dưới (số tròn màu phân loại); chuyển **Điểm chính rút ra** xuống cuối bài ngay trước khung **Thử áp dụng thực hành** (đánh số tròn + phân cách nét đứt mảnh).
  - **Hình ảnh gốc từ bài báo khoa học**: bổ sung khung hiển thị ảnh gốc kèm chú thích tiếng Việt, nguồn trích dẫn và hộp phóng to (Lightbox) trong `src/components/GazetteReader.jsx`; trích xuất và tải cục bộ **29 hình/biểu đồ gốc** xác minh từ PubMed Central, bản PDF gốc các trường đại học (UCLA, Stanford, UMass, Colorado, UCSB, UMich) và Wikimedia Commons vào `public/gazette-imgs/` cho **17 số báo kinh điển trải đều cả 4 chuyên mục** (Số 01, 03 [2 ảnh], 04 [3 ảnh], 06 [3 ảnh], 08 [3 ảnh], 10, 12 [3 ảnh], 14 [2 ảnh], 16, 31, 33, 36, 38, 40 [2 ảnh], 44, 47 [2 ảnh], 48) trong `src/lib/gazette/camXuc.js`, `tamLy.js`, `noiTam.js`, `nghiNgoi.js`.
  - **Mẫu duyệt lưu tại**: `docs/mau-giao-dien/cau-hoi-bao-vuon/mau-cai-tien-doc-bao.html`.
  - **Kiểm tra**: xác minh 29/29 file ảnh tồn tại và đều được dùng, `npm test` (220/220 đạt), `npm run lint` (0 lỗi), `npm run build` sạch (`806ms`). Đã commit cục bộ, chờ duyệt push đợt ảnh bổ sung.

- **Đã chuyển Báo vườn "Vườn tâm trí" sang Phòng đọc toàn trang Mẫu 1 (`/vuon-tam-tri` và `/vuon-tam-tri/:id`, 31/12/2026)**:
  - Tách hẳn khỏi hộp thoại popup: tạo `src/pages/GazettePage.jsx` và `src/components/GazetteFront.jsx`, xóa `src/components/GardenGazette.jsx`, gắn 2 route `/vuon-tam-tri` và `/vuon-tam-tri/:id` nằm ngoài `Layout` trong `src/App.jsx` để che 100% giao diện web phía sau và ẩn thanh điều hướng chung khi đọc báo.
  - Thêm biến `--gazette-room-bg` sáng (`#ebe7dc`) / tối (`#131d2d`) trong `src/index.css`; bổ sung thanh đỉnh tối giản (`← Về Câu hỏi` / `← Về Trang nhất`, thanh tiến độ đọc `% · Còn ~X phút`, nút chỉnh cỡ chữ `A- / A+` lưu trong `localStorage`, nút lưu bài và `Đóng báo ✕`); cập nhật `src/components/GazetteReader.jsx` nhận `fontSize` và `src/pages/QuestionPage.jsx` điều hướng sang `/vuon-tam-tri`.
  - Lưu mẫu duyệt 3 không gian đọc tại `docs/mau-giao-dien/cau-hoi-bao-vuon/mau-khong-gian-doc-bao.html`.
  - Kiểm tra: `npm test` (220/220 đạt), `npm run lint` (0 lỗi), `npm run build` sạch (`1.34s`). Đã commit cục bộ, **chưa push**.

- **Đã xong nâng cấp Báo vườn "Vườn tâm trí" lên Mẫu B (Tạp chí ép hoa) với 50 bài đọc sâu 15 phút (31/12/2026)**:
  - **Nội dung 50 số báo chuyên sâu (~15 phút đọc/bài)** có trích dẫn đầy đủ bài báo khoa học gốc (tên bài gốc, tác giả, năm phát hành, tạp chí và tài liệu đọc thêm), tách động thành 4 file theo phân loại để không làm nặng gói web chính: `src/lib/gazette/camXuc.js` (13 bài, `#FFE09A`), `src/lib/gazette/tamLy.js` (13 bài, `#C9DDF5`), `src/lib/gazette/noiTam.js` (12 bài, `#F3D3CC`), `src/lib/gazette/nghiNgoi.js` (12 bài, `#DDE3B5`) và mục lục nhẹ + nạp động tại `src/lib/gazetteData.js` (giữ nguyên 6 `id` cũ để không mất danh sách đã lưu).
  - **Xoay vòng theo ngày trong năm**: thêm `getDayOfYear(day)` vào `src/lib/dates.js` (kèm test ở `src/lib/dates.test.js`) để mỗi ngày tự đổi 1 bài trang nhất.
  - **Giao diện Mẫu B (Tạp chí ép hoa) & trình đọc 15 phút**: tách gọn thành `src/components/GardenGazette.jsx`, `src/components/GazetteReader.jsx`, `src/components/GazetteArt.jsx`; thêm bộ biến màu sáng/tối tách rõ nền và thẻ bài buổi tối (`--gazette-sheet`, `--gazette-hero`, `--gazette-card`, `--gazette-card-hover`, `--gazette-spine`, `--gazette-lab-*`, `--gazette-practice-*`) trong `src/index.css`; đổi tên `Vườn tâm trí`, bỏ hẳn "Mẩu nhanh 10 giây", bỏ chữ thừa, cố định 1 màu/phân loại, có thanh tiến độ đọc (`% · Còn khoảng X phút`), khung Điểm chính rút ra + Mục lục nhảy nhanh, hộp Góc thí nghiệm gốc, 4 tình huống thực tế, Thực hành 3 phút, Gợi ý viết nhật ký và nút sao chép tên bài báo gốc.
  - **Mẫu duyệt HTML đã lưu**: `docs/mau-giao-dien/cau-hoi-bao-vuon/mau-bao-vuon-5-phut.html`, `mau-design-vuon-tam-tri.html`, `mau-b-vuon-tam-tri.html`.
  - **Kiểm tra**: `npm test` (220/220 đạt), `npm run lint` (0 lỗi), `npm run build` sạch (`3.23s`, tách 4 chunk nội dung 44–54 kB gzip). Đã commit cục bộ, **chưa push** (chờ người dùng đồng ý).

- **Đã xong 3 chỉnh sửa giao diện (30/12/2026)**:
  - **Sửa lỗi thân hoa đè chậu ở trang Câu hỏi mỗi ngày**: `src/pages/QuestionPage.jsx` hạ `AskingFlower` xuống `z-0` và bọc `GazetteScrollButton` ở `z-10` để thân hoa cắm gọn vào trong miệng chậu gốm.
  - **Bộ nút hành động Mẫu 1.3 (`src/components/ActionTag.jsx`, `src/index.css`)**: chuyển sang ô vuông bo mềm viền mảnh (`rounded-[15px] border-[1.5px] border-line bg-card`), không màu sắc, chỉ hiện icon kèm `title`/`aria-label` (riêng nút **"Đã xóa gần đây"** `variant="trash"` vẫn giữ chữ). Tự động đồng bộ cho cả 5 trang (`EntryPage`, `LetterPage`, `JournalPage`, `LettersPage`, `MoodsPage`). Lưu mẫu duyệt tại `docs/mau-giao-dien/nut-hanh-dong/mau-nut-hanh-dong.html`.
  - **Đom đóm bay tự nhiên & sửa lỗi dính khi chuyển Trang chủ ↔ Khu vườn**: `src/components/GardenGuests.jsx`, `src/index.css` đổi `Fireflies` sang 1 vòng `requestAnimationFrame` uốn lượn tự do khắp khu vườn theo đường cong mượt (dừng khi ẩn tab / `prefers-reduced-motion` / `data-scene-paused`), dùng `useId()` riêng cho `<radialGradient>` tránh xung đột giữa 2 cảnh, dùng `overflow-hidden` và ẩn ngay khi `data-scene-paused="true"` để không dính hình sang cảnh kia.

- **Đã tăng giá Bình tưới hòa hôi (`streak_can`) lên 36 hạt (30/12/2026)**: cập nhật `src/lib/streakCan.js` (`STREAK_CAN_PRICE = 36`), thêm migration `supabase/migrations/20261231130000_streak_can_price_36.sql` (`shop_items.price = 36`), cập nhật `docs/thiet-ke-web-nhat-ky.md` và `scripts/check-db.mjs`, đã sao lưu + đẩy migration lên Supabase thật + push lên Vercel.

- **Đã hoàn thành & đưa lên Supabase thật + Vercel: Xóa tài khoản + nâng `max_users = 20` + cập nhật trang Câu hỏi mỗi ngày (Mẫu 2C chậu gốm bo mềm & chuyển "Đã trả lời" xuống dưới, 30/12/2026)**:
  - **Database**: đã `npm run backup` (`backups/dayseye-2026-12-30_184759.json.gz`, 16/16 bảng) và đẩy `supabase/migrations/20261231120000_delete_account_and_max_users.sql` lên Supabase thật (`max_users = 20, profiles = 4, entries = 13`, `db advisors --remote` 0 lỗi `ERROR`, `delete_my_account` đã thu hồi quyền `anon`).
  - **Xóa tài khoản**: `src/components/DeleteAccountCard.jsx` (thẻ riêng cuối trang Tài khoản, có nút gợi ý tải bản sao lưu, hộp thoại 2 bước yêu cầu nhập lại mật khẩu hiện tại + gõ `XOA TAI KHOAN`, gọi `delete_my_account()`, dọn sạch chìa IndexedDB + nháp tạm + cache và đăng xuất cục bộ), gắn vào `src/pages/AccountPage.jsx` và hiện thông báo đã xóa ở `src/pages/LoginPage.jsx`.
  - **Trang Câu hỏi mỗi ngày (Mẫu 2C chậu gốm bo mềm)**: `src/index.css` (thêm biến màu `--gazette-*` cho cả bộ sáng và bộ tối), `src/components/GardenGazette.jsx` (chậu gốm 2 tông đất nung–kem bo tròn mềm đặt trên tấm lót đan mây + tờ báo mở hé có dấu mộc ngày và bài nổi bật theo ngày), `src/pages/QuestionPage.jsx` (dùng lưới 2 cột từ `lg:` đưa `AnsweredList` "Đã trả lời" xuống dưới "Câu trả lời của bạn" để lướt xuống mới thấy, đặt `GazetteScrollButton` ngay dưới `AskingFlower` ở cột phải).
  - **Tài liệu & kiểm tra**: cập nhật `docs/thiet-ke-web-nhat-ky.md` (mục 2.1), `GEMINI.md` (quy tắc luôn chạy server local gửi link `http://localhost:...` xem trước giao diện), bổ sung phần 21 vào `scripts/check-db.mjs`. `npm test` (219/219 đạt), `npm run lint` (0 lỗi), `npm run build` sạch (`2.04s`).
  - **Mẫu HTML đã lưu**: `docs/mau-giao-dien/xoa-tai-khoan/mau-xoa-tai-khoan.html`, `docs/mau-giao-dien/cau-hoi-bao-vuon/mau-bao-vuon-duoi-hoa.html`, `docs/mau-giao-dien/cau-hoi-bao-vuon/mau-2-nang-cap.html`.

- **Đã kiểm tra sau khi chủ dự án bật khóa tài khoản `hhuy` trên web thật (30/12/2026) — ĐẠT TẤT CẢ**:
  1. `npm run lock-status`: `hhuy` = **`Đã khóa xong`** (0 dòng chữ thường trên toàn bộ 11 bảng); `Hung`, `Hungcute`, `Stella` = `Chưa bật khóa`.
  2. `npm run backup`: lưu thành công `backups/dayseye-2026-12-30_181442.json.gz` đủ **16/16 bảng**, `user_keys = 1`.
  3. `npm run test:restore -- backups/dayseye-2026-12-30_181442.json.gz` trên Docker: **ĐẠT TẤT CẢ** (khớp từng dòng từng cột 16/16 bảng gồm `user_keys = 1`, đăng nhập API & phân quyền 4 tài khoản, viết/sửa/xóa/khôi phục & `collect_seeds`, restore lần 2 và bước 6b đều đạt).
  4. Đếm số dòng trên Supabase thật (`--read-only`, chỉ đếm): khớp 100% với báo cáo Giai đoạn 14 (`entries=13, entry_versions=9, answers=7, letters=1, letter_contents=1, moods=45, categories=5, note_kinds=12, profiles=4, questions=365, seed_log=14, characters=2, garden_items=1, app_settings=1, drafts=0, notes=0, achievements=0`) và `user_keys = 1`. Không mất bất kỳ dòng nào.

- **Đã HOÀN THÀNH Giai đoạn 14 (phiên bản 31 — Mã hóa đầu cuối, 30/12/2026) và đưa lên Supabase thật + Vercel**:
  - **Sửa 2 lỗi cuối (`64a4ce3`, `68960b1`)**:
    - `src/lib/lockMigration.js` & `src/lib/KeyContext.jsx`: tách `promoteReencryptedArchivedDrafts()`, tự chạy sau khi mở lại bài cũ và khi đăng nhập lại (không bắt nhập lại mã cũ) để chuyển nốt mọi dòng `drafts` có `archived_key_id != null` nhưng đã mã hóa bằng chìa đang dùng thành bài nháp nhật ký (dùng `draftKey = draft.id` chống trùng, kiểm tra khớp chữ trước khi xóa, kiểm tra `error` ở mọi lệnh, không đụng nháp còn khóa bằng chìa `archived`).
    - `src/pages/ReminderPage.jsx`: chuyển toàn bộ `useMemo`/`useCallback` lên trước `if (error) return` để không lỗi React hooks khi mất mạng.
    - `scripts/backup/download.mjs`: bỏ qua bảng chưa có trong `counts` khi tải từ database bản cũ trước khi đẩy migration (sau migration tự tải đủ 16 bảng).
  - **Kiểm tra Bước 2 trên Docker**: `npm test` (219/219), `npm run lint` (0 lỗi), `npm run build` sạch, `npm run test:db` (ĐẠT phần 1–20), Chrome CDP (7/7 ĐẠT, 0 lỗi console: ngắt mạng giữa khóa bài cũ hiện `"Đang tạm dừng vì mất mạng"` và bấm Thử lại đủ 15/15 bài; `/nhac-nho` mất mạng hiện thông báo + nút Thử lại không lỗi console; ngắt mạng lúc xóa nháp cũ sau khi tạo bài nháp rồi tải lại tự dọn còn đúng 1 bài nháp + nháp mới nguyên vẹn).
  - **Bước 3 (Database thật)**:
    - `git fetch`: `origin/main` không có commit lạ.
    - `npm run backup`: lưu thành công `backups/dayseye-2026-12-30_175643.json.gz` (15/15 bảng); chạy `npm run test:restore -- backups/dayseye-2026-12-30_175643.json.gz` ĐẠT TẤT CẢ.
    - `db push --remote --dry-run`: đúng duy nhất `20261231000000_e2e_encryption.sql`.
    - Đẩy migration thành công lên `znmfomwvqteitubvhulx`. Số dòng trước và sau khớp 100% ở cả 17 bảng cũ (`achievements=0, answers=7, app_settings=1, categories=5, characters=2, drafts=0, entries=13, entry_versions=9, garden_items=1, letter_contents=1, letters=1, moods=45, note_kinds=12, notes=0, profiles=4, questions=365, seed_log=14`), `user_keys = 0`.
    - `db advisors --remote`: 0 lỗi `ERROR`; chỉ có các `WARN` quen thuộc (`anon_security_definer_function_executable`: `backup_rows`, `signup_open`; `authenticated_security_definer_function_executable`: 37 hàm gồm 12 hàm RPC mới có kiểm tra `auth.uid()`; `auth_leaked_password_protection`).
    - Bản web cũ đang chạy (`assets/index-CxYcYFiD.js`) tại `https://dayseye.vercel.app/dang-nhap` vẫn lên bình thường, 0 lỗi console.
  - **Bước 4 (Web mới)**:
    - `git push origin main` (`7e3195a..68960b1`), Vercel build xong bundle mới `/assets/index-gVudFiJr.js`.
    - Mở ẩn danh `https://dayseye.vercel.app/dang-nhap` và `/dang-ky`: lên đúng bản mới, 0 lỗi console.
    - `npm run lock-status`: 4/4 tài khoản (`hhuy`, `Hung`, `Hungcute`, `Stella`) ở trạng thái `'Chưa bật khóa'` với đủ số dòng chữ thường.
  - **Việc người dùng cần làm**: dán lại `scripts/backup/Code.gs` vào Google Apps Script để lịch sao lưu tự động lấy thêm bảng `user_keys`; thử bật khóa trên web thật.

- **Đợt Sửa lỗi Giai đoạn 14 (30/12/2026, `1348483`)**:
  - **Migration (`supabase/migrations/20261231000000_e2e_encryption.sql`, đã `db reset` trên Docker)**: thêm `drafts.archived_key_id` + 3 partial unique index (`archived_key_id is null`) để viết được nháp mới bên cạnh nháp cũ đang khóa; thêm trigger `zz_protect_archived` chặn UPDATE trực tiếp đổi chữ của dòng khóa bằng chìa `archived` (trừ `reencrypt_row`, vẫn cho xóa vào Đã xóa gần đây / đổi loại / đổi tên mới); thêm `jsonb_null_to_sql` sửa `reencrypt_row` với `entries.content = null`; `create_user_key` idempotent khi gọi lại cùng `key_id`.
  - **Phần 1 (Bảo vệ `_locked`/`_corrupted`)**: `textDrafts.js`, `draftSaver.js`, `expiredDrafts.js`, `lockMigration.js` (mở lại nháp cũ trùng ô thì chuyển sang bài nháp nhật ký, giữ cả hai), `questions.js` (`getAnswerRecords`), `QuestionPage.jsx`, `AnsweredList.jsx`, `letters.js`, `LetterPage.jsx`, `ReminderPage.jsx`, `categoriesMoods.js` + `MoodForm.jsx` + `CategoryDialog.jsx` (`keepName`), `drafts.js`, `trash.js`, `VersionsPage.jsx`, `LettersPage.jsx`, `TrashPage.jsx`, `entries.js` (`getLookbackEntries`).
  - **Phần 2 & 3 (Mã khôi phục, 2 máy bật khóa, đổi mật khẩu mất mạng)**: `KeyContext.jsx`, `KeyGate.jsx` (màn cảnh báo 2 máy bật khóa cùng lúc), `KeyDialogs.jsx` (mất mạng khi tạo mã mới tự kiểm tra lại hoặc dặn giữ CẢ mã cũ và mã mới + nút "Kiểm tra lại"), `KeyCard.jsx` (bấm Đóng không hiện "Vừa kiểm tra xong"), `PasswordForm.jsx` (giữ `pw_pending` khi lỗi mạng đổi mật khẩu, lần đăng nhập sau tự chọn bản khớp làm bản chính).
  - **Phần 4 & 5 (Không kẹt ở KeyGate & lỗi nhỏ)**: nút `"Đăng xuất"` trên mọi màn `KeyGate` (cảnh báo nếu còn bản tạm), nút `"Tôi không mở được"` ở `KeyUnlockFlow.jsx`, `crypto.js` (`ignoreBOM: true`, chuẩn hóa lone surrogate khi khóa chữ mới), `lockMigration.js` (phân biệt lỗi mạng vs tên bảng, tự đọc lại khi dòng vừa đổi), `SetupFlow` nhớ `totalSteps` và `isNewAccount`, `RecoveryCodeBox.jsx` dùng `--soft-highlight`, `entries.js` + `useEntrySearch.js` + `JournalPage.jsx` phân trang theo offset DB thật, `scripts/backup/restore.sql` đặt lại 3 loại lời nhắc mặc định khi khôi phục file cũ cho tài khoản đã bật khóa.
  - **Kiểm tra mục 6**: `npm test` (219/219), `npm run lint` (0 lỗi), `npm run build` (2.01s), `npm run test:db` (ĐẠT phần 1–20 gồm `zz_protect_archived` và `content = null`), script trình duyệt Chrome CDP nối Docker (17/17 ĐẠT, 0 lỗi console, quét chuỗi đánh dấu = 0, ciphertext dòng khóa nguyên vẹn từng ký tự sau khi mở mọi trang và viết nháp mới, chụp đủ 40 ảnh ở 5 cỡ sáng & tối tại `docs/mau-giao-dien/ma-hoa/kiem-tra-sua-loi/`).

- **Đang dừng sau Phần E của Giai đoạn 14 (phiên bản 31 — Mã hóa đầu cuối, 30/12/2026), chờ người dùng đồng ý mới làm Phần F (sao lưu, đẩy migration thật, push lên Vercel)**:
  - **Phần A (`4d755f9`)**: sửa `scripts/backup/restore.sql` (nâng ngưỡng cảm xúc mặc định `> 5` lên `> 9` và điền mặc định cột `NOT NULL` thêm ở bản mới khi khôi phục file cũ) và thêm kiểm tra tự động bước `6b` trong `scripts/backup/check-restore.mjs`. Đạt 2/2 file cũ nhất và mới nhất.
  - **Phần B (Chìa khóa & KeyGate)**: `src/lib/crypto.js` (+ `crypto.test.js`, Web Crypto thuần: AES-GCM 256, PBKDF2-SHA-256 600.000 vòng NFC, Crockford Base32 24 ký tự + HKDF-SHA-256, HMAC `text_mark`), `src/lib/keyStore.js` (IndexedDB + RAM fallback), `src/lib/KeyContext.jsx`, `src/lib/recoveryImage.js`, `src/components/RecoveryCodeBox.jsx`, `src/components/KeyDialogs.jsx`, `src/components/KeyUnlockFlow.jsx`, `src/components/KeyGate.jsx`, `src/components/KeyCard.jsx`; tích hợp vào `App.jsx`, `AuthContext.jsx`, `LoginPage.jsx`, `RegisterPage.jsx`, `PasswordForm.jsx`, `useSignOut.jsx`, `AccountPage.jsx`, `HomePage.jsx` (nhắc kiểm tra mã 90 ngày).
  - **Phần C (Khóa dữ liệu)**: `src/lib/vault.js` (`openData`, `encryptField`, `encryptEntryContent`, `buildEntryCryptoMeta`); gắn `openData` vào `run()` trong `supabase.js` và các chỗ gọi thẳng (`categoriesMoods.js`, `useLists.js`, `memories.js`); mã hóa ghi ở `entries.js`, `letters.js`, `questions.js`, `textDrafts.js`, `remindersApi.js`, `categoriesMoods.js`, `expiredDrafts.js`; tìm kiếm trên máy có tiến độ ở `entries.js` & `useEntrySearch.js`; xếp loại bằng `localeCompare('vi')`; xử lý bài hỏng `_corrupted`, bài khóa chìa cũ `_locked`, thông báo bản mới ở `EntryList.jsx`, `JournalPage.jsx`, `EntryPage.jsx`, `WritePage.jsx`, `LetterPage.jsx`, `SaveNotice.jsx`, `exportData.js`, `BackupDialog.jsx`.
  - **Phần D (Khóa bài cũ & mở lại bài cũ)**: `supabase/migrations/20261231000000_e2e_encryption.sql` (bảng `user_keys` + RLS + RPC, `text_size`/`is_empty`/`text_mark`, nới check constraint cho `enc1:`, trigger `zz_require_encrypted` trên 11 bảng, `get_sealed_letter_for_lock`, `reencrypt_row`, `finish_lock`, `backup_rows` 16 bảng) và `src/lib/lockMigration.js`.
  - **Phần E (Sao lưu, kiểm tra & tài liệu)**: cập nhật `Code.gs`, `Code.test.mjs`, `download.mjs`, `restore.mjs`, `restore.sql`, `check-restore.mjs`, `reset-password.mjs`, thêm `scripts/lock-status.mjs` (`npm run lock-status`); bổ sung Phần 20 vào `scripts/check-db.mjs`; cập nhật `docs/thiet-ke-web-nhat-ky.md` (phiên bản 31), `CLAUDE.md`, `docs/huong-dan-sao-luu.md`.
  - **Còn lại (Phần F — chờ duyệt)**: `npm run backup` + `test:restore`, đẩy migration lên Supabase thật, kiểm tra web cũ ở `main` chạy ổn với DB mới trên Docker, `git push`, kiểm tra trang đăng nhập web thật, chạy `npm run lock-status`, nhắc dán lại `Code.gs`.

- **Đã xong 4 mục nâng cấp theo mẫu HTML đã duyệt (30/12/2026)**:
  - **Mẫu duyệt tương tác**: lưu tại `docs/mau-giao-dien/de-xuat-moi/` (`index.html`, `1-goi-y-thu-tuong-lai.html`, `2-cam-xuc-inside-out.html`, `3-sua-loi-long-dat.html`, `4-fun-fact-tam-ly.html`).
  - **Database**: migration `supabase/migrations/20261230133000_inside_out_moods_and_gazette.sql` và `20261230133500_revoke_anon_seal_letter.sql` (thêm màu `#9B95C9`, cập nhật bộ 9 cảm xúc Inside Out 2 cho mọi tài khoản cũ & `handle_new_user` giữ nguyên id bài cũ không vỡ khóa ngoại, thêm `secondary_mood_ids uuid[]` kèm trigger kiểm tra chủ sở hữu trên `entries`/`letters`/`drafts`, cập nhật `seal_letter` có thu hồi quyền `anon`, thêm `profiles.saved_gazette_ids`). Đã sao lưu `backups/dayseye-2026-12-30_132533.json.gz` trước khi đẩy; đẩy thành công lên Supabase thật (`profiles=4, entries=12, letters=1, active_moods=36`).
  - **Mục 1 (Gợi ý viết thư tương lai — Mẫu 2)**: `src/lib/letterPrompts.js`, `src/components/LetterPromptDialog.jsx`, `src/components/LetterForm.jsx` (nút `"Gợi ý viết thư"` mở hộp thoại lọc theo mốc, chọn ngẫu nhiên, chèn khung mở đầu và ngày mở gợi ý mà không mất chữ đang gõ).
  - **Mục 2 (9 cảm xúc Inside Out 2 & nhiều cảm xúc — Mẫu 3 + nền Viên bi ký ức)**: `src/lib/options.js`, `src/components/Stamp.jsx`, `src/lib/entryFields.js`, `src/lib/entries.js`, `src/lib/draftSaver.js`, `src/lib/textDrafts.js`, `src/lib/letters.js`, `src/components/MoodScene.jsx` (thời tiết theo cảm xúc chính, màu nền hòa trộn nhiều cảm xúc + hoa phụ nở hai bên đồi), `src/components/EntryOptions.jsx`, `src/pages/WritePage.jsx`, `src/components/WriteForm.jsx`, `src/pages/EntryPage.jsx`, `src/components/EntryList.jsx`, `src/pages/JournalPage.jsx`, `src/components/LetterMoodPicker.jsx`, `src/components/SealedLetters.jsx`, `src/pages/LettersPage.jsx`. Bài/thư có tiêu đề hiện đủ cảm xúc (phong bì thư chỉ hiện logo hoa phụ bên cạnh tem chủ đạo, bỏ chữ tên cảm xúc); không có tiêu đề chỉ hiện cảm xúc chủ đạo.
  - **Mục 3 (Sửa lỗi nền lòng đất Cây nhắc nhở + tương tác sinh vật)**: `src/components/ReminderSoil.jsx` (đo khung thật bằng `ResizeObserver` phủ kín 100% đất, cỏ, rễ cây ở mọi cỡ màn hình; thêm chuyển động nhẹ và phản ứng khi chạm vào giun, bọ rùa, hóa thạch, củ mầm, chuột chũi, kiến) và `src/index.css`.
  - **Mục 4 (Cuộn báo vườn & Nhật báo “Vườn Tâm Trí”)**: `src/lib/gazetteData.js`, `src/components/GardenGazette.jsx`, `src/lib/AuthContext.jsx`, `src/pages/QuestionPage.jsx` (đặt cuộn báo buộc nơ san hô ở trang Câu hỏi mỗi ngày; bấm mở tờ nhật báo có bài trang nhất, mẩu nhanh 10 giây, lọc chuyên mục, lưu bài đồng bộ theo tài khoản, và nút `"Viết nhật ký từ điều này"`).
  - **Kiểm tra**: `npm test` (213/213 đạt), `npm run lint` (0 lỗi), `npm run build` sạch (1.85s), đã đẩy migration và kiểm tra `db advisors --remote`. Đã commit cục bộ, **chưa push** (chờ người dùng duyệt push lên web thật).

- **Đã xong tối đa 10 cảm xúc đang dùng, 14 màu hoa và 10 biểu cảm gương mặt (29/12/2026)**:
  - **Database**: migration `supabase/migrations/20261229170000_more_moods_colors_faces.sql` (nới check constraint `moods.color` & `profiles.avatar_color` lên 14 màu, `moods.face` lên 10 mặt, thêm trigger `limit_active_moods` chặn >10 cảm xúc đang dùng có khóa dòng `profiles`). Đã sao lưu `backups/dayseye-2026-12-29_170654.json.gz` trước khi đẩy migration.
  - **Logic & hình vẽ**: `src/lib/options.js` (`MAX_ACTIVE_MOODS = 10`, 14 `MOOD_COLORS`, 10 `FACES`), `src/lib/categoriesMoods.js` (chặn ở `saveMood` & `setMoodHidden`), `src/components/Flower.jsx` (10 mặt gốc + 10 mặt khi kéo/chạm/dỗ thuần nét mảnh Dayseye), `src/index.css` (thêm `.face-anim-sleepy`), `src/components/MoodScene.jsx` (ánh xạ thời tiết cho 5 mặt mới), `src/components/Stamp.jsx` (nền tem cho 6 màu mới).
  - **Giao diện phẳng chuẩn Dayseye**: `src/pages/MoodsPage.jsx` (bộ đếm `X/10`, nút `+` cạnh tiêu đề *Đang dùng*, ẩn nút `+`/mobile khi đủ `10/10`, thẻ báo gọn ở cột phải khi đủ `10/10` nhưng vẫn sửa/ẩn được), `src/components/EntryOptions.jsx` (ẩn nút `+` khi đủ `10/10`), `src/components/LetterMoodPicker.jsx` (thêm nút `+ Thêm` nét đứt cuối hàng dẫn tới `/cam-xuc`, ẩn khi đủ `10/10`).
  - **Tài liệu & kiểm tra**: cập nhật `docs/thiet-ke-web-nhat-ky.md` (mục 2.8 & quy tắc 8 mục 6). `npm test` (213/213 đạt), `npm run lint` (0 lỗi), `npm run build` sạch. Đã đẩy migration `20261229170000_more_moods_colors_faces.sql` lên Supabase thật, số dòng sau đẩy khớp 100% (`moods=20, profiles=4, entries=11`), `db advisors` không có cảnh báo mới nghiêm trọng. Đã push lên `main`.

- **Đã xong thêm nút quay lại ở "Đã xóa gần đây" và đưa nút `.glass-pill` về style phẳng chuẩn Dayseye (29/12/2026)**:
  - `src/pages/JournalPage.jsx`, `src/pages/LettersPage.jsx`: truyền `state={{ from: 'nhat-ky' }}` / `state={{ from: 'thu' }}` khi mở `/da-xoa`.
  - `src/pages/TrashPage.jsx`: thêm nút `"Về nhật ký"` / `"Về thư tương lai"` cùng hàng ngang với nhóm chuyển tab `[ Nhật ký | Thư ]` (dùng style phẳng `bg-card rounded-full min-h-11 press-soft`, không làm tăng chiều cao dọc nên không ảnh hưởng giỏ mây và 2 hàng giấy).
  - `src/index.css`: bỏ đổ bóng (`box-shadow`), bỏ hiệu ứng nhô lên (`translateY`) và bỏ phóng to huy hiệu (`scale`) trên `.glass-pill`, chỉ giữ đổi màu nền trong `150ms` và đặt `:hover` trong `@media (hover: hover)` đúng theo quy tắc mục 4 bản thiết kế.
  - Kiểm tra: `npm test` (213/213 đạt), `npm run lint` (0 lỗi), `npm run build` sạch. Đã commit cục bộ, **chưa push**.

- **Đã xong hiển thị giờ viết `hh:mm` ở đầu bài nhật ký — Mẫu 1 bỏ icon/chữ buổi, màu riêng đổi theo sáng/tối (29/12/2026)**:
  - Không sửa database (mọi bài cũ đều đã có sẵn `published_at`, chỉ định dạng `HH:mm` theo giờ Hà Nội `Asia/Ho_Chi_Minh`).
  - `src/index.css`: thêm biến `--entry-time` (`#4a6b24` bộ sáng, `#c9db6a` bộ tối) tách biệt rõ với số ngày `--date` và chữ nội dung `--ink`.
  - `src/components/EntryTitle.jsx`: thêm `formatEntryTime(publishedAt)` và hiển thị `hh:mm` (kèm tiêu đề nếu có), bỏ hoa không thân.
  - `src/lib/entries.js` (`getTrash`, `getNeighbors`) và `src/lib/memories.js`: lấy thêm cột `published_at`.
  - Cập nhật giao diện theo cấu trúc `hh:mm → <tiêu đề nếu có> → <nội dung>`: `src/components/EntryList.jsx` (giữ nguyên bố cục 4 cột thẳng hàng + hoa ép `PressedFlower`), `src/pages/EntryPage.jsx` (đầu bài và nút Bài trước/Bài sau), `src/components/DayDialog.jsx` (dòng phụ bỏ lặp giờ), `src/components/TrashCard.jsx`, `src/pages/MemoriesPage.jsx`, `src/components/MemoryPaperDialog.jsx`.
  - Kiểm tra: `npm test` (213/213 đạt), `npm run lint` (0 lỗi), `npm run build` sạch. Đã commit cục bộ, **chưa push**.

- **Đã xong đổi biểu cảm hoa khi kéo gần, chạm nhanh và dỗ hết dỗi theo 5 khuôn mặt gốc — thuần style Dayseye (29/12/2026)**:
  - `src/components/Flower.jsx`: giữ nguyên `cuoi` (cười tít má hồng nhún) và `nhe` (cười mỉm má phớt); cập nhật 3 mặt sang **Kiểu 3** thuần nét mực mảnh Dayseye: `thang` (nhướn mày bất ngờ + chấm mắt + miệng bầu dục mảnh), `buon` (mắt nheo `> <` mềm + má hồng nhạt + miệng mếu run), `lo` (mày cong vút + chấm mắt + má hồng nhạt + miệng ngoằn ngoèo rung). Giữ nguyên cơ chế dỗi khi kéo xa.
  - `src/index.css`: giữ lại `.face-anim-bounce`, `.face-anim-shiver`, `.face-anim-jitter` (dọn bỏ các animation không còn dùng).
  - Kiểm tra: `npm test` (213/213 đạt), `npm run lint` (0 lỗi), `npm run build` sạch. Đã commit cục bộ, **chưa push**.

- **Đã xong làm nổi bật khách mới ở trang chủ, sửa hình thời tiết bị cắt `viewBox`, và đổi nút Washi Tag (29/12/2026)**:
  - **Khách mới mở khóa lần đầu ở trang chủ (Kiểu 1 căn tâm + đổi màu theo 4 buổi + thẻ thông báo)**:
    - `src/index.css`: thêm 4 bộ biến màu `--guest-new-ring`, `--guest-new-glow-core`, `--guest-new-glow-mid`, `--guest-new-sparkle` cho 4 cảnh (`sang` vàng nắng, `trua` cam san hô, `hoang-hon` vàng kem sáng, `toi` vàng dịu như đom đóm), hiệu ứng `.guest-new-halo`, `.guest-new-ring` (xoay đúng tâm), `.guest-new-sparkle-1/2/3`, `.guest-toast-in` (vòng sáng `pointer-events: none` không chắn chạm hoa; tự tắt khi bật Giảm chuyển động).
    - `src/lib/newGuestNotice.js` (+ `src/lib/newGuestNotice.test.js`): lưu hàng đợi trong `sessionStorage` theo `userId` (`queueNewGuests`, `consumeNewGuests`) để dù bấm "Xong" rồi tự về `/` hay cứu ngày bằng bình tưới vẫn chào nổi bật đúng 1 lần.
    - `src/components/BloomDialogs.jsx`, `src/components/DayDialog.jsx`, `src/lib/useCharacters.js`: ghi nhận đủ 3 đường mở khóa (`useSavedDay`, cứu ngày, tự mở khóa khi tải trang chủ).
    - `src/components/GardenGuests.jsx`, `src/components/HomeGarden.jsx`, `src/components/NewGuestToast.jsx`, `src/pages/HomePage.jsx`: vẽ vòng sáng căn đúng tâm hình học `(cx, cy)` trong cùng `<svg>` của từng loài (ưu tiên con được tặng), giữ vòng sáng **10s** (tắt sớm khi chạm/kéo con vật hoặc đổi sang Khu vườn), thẻ thông báo **7s** (bấm vào thẻ thì con vật nhún nhẹ chỉ vị trí, bấm `×` đóng sớm), đợi *Lời nhắc mỗi ngày* và *Hộp chào tháng mới* đóng xong mới chạy. Không sửa database.
  - **Sửa 5 hình thời tiết bị cắt đứt đoạn**:
    - `src/components/MoodScene.jsx`: nới rộng `viewBox` của cả 5 hình thời tiết trong `Weather` (`cuoi`: `-114 -114 228 228`, `nhe`: `-116 -94 218 138`, `thang`: `-75 -106 162 178`, `buon`: `-116 -122 218 216`, `lo`: `-100 -70 210 132`) và thêm `overflow-visible` (áp dụng cho cả trang đọc và trang viết).
  - **Nút Viên thuốc kính mờ + Huy hiệu tròn màu + icon 2 tông màu Duotone (Phong cách 2)**:
    - `src/index.css`: đổi từ `.washi-tag` sang `.glass-pill` (`backdrop-filter: blur(10px)`, phóng nhẹ huy hiệu khi hover) và các biến màu `--glass-btn-*`, `--badge-*-bg`, `--duo-*-fill` cho cả bộ sáng và bộ tối.
    - `src/components/ActionTag.jsx`: cập nhật render dạng viên thuốc tròn kính mờ + huy hiệu tròn màu (dùng chung, tự áp dụng cho cả 5 trang: `EntryPage.jsx`, `LetterPage.jsx`, `JournalPage.jsx`, `LettersPage.jsx`, `MoodsPage.jsx`), đảm bảo vùng chạm tối thiểu `44px`.
  - **Kiểm tra**: `npm test` (213/213 đạt, thêm 4 test `newGuestNotice`), `npm run lint` (0 lỗi), `npm run build` sạch. Bản đầu đã push `f32bd3f`; bản đổi sang Phong cách 2 đã commit cục bộ, **chưa push**.

- **Đã xong hiển thị bông hoa cảm xúc không thân thay chữ "Không có tiêu đề" (28/12/2026)**:
  - Không sửa database (`title` vẫn lưu rỗng `''` khi để trống, để đổi cảm xúc hoa tự đổi theo, mở sửa vẫn để trống ô tiêu đề, trình đọc màn hình/hộp xác nhận xóa/sao lưu vẫn giữ chữ `"Không có tiêu đề"`).
  - Thêm `src/components/EntryTitle.jsx` (dùng lại `FlowerIcon` không thân, kèm `sr-only` và `title` cảm xúc; giữ chữ khi không có cảm xúc).
  - `src/lib/entries.js`: `getNeighbors` lấy thêm `mood:moods(name, flower, color, face)` cho nút Bài trước/Bài sau.
  - Cập nhật 5 màn hình: `src/pages/EntryPage.jsx` (`<h1>` 42/48px, nút trước/sau 22px), `src/components/EntryList.jsx` (26/28px, giữ hoa ép bên phải), `src/components/DayDialog.jsx` (24px, bỏ `line-clamp-2` khi hiện hoa), `src/components/TrashCard.jsx` (22px tờ thu nhỏ, 30px hộp mở to — chỉ bài nhật ký `status === 'done'`), `src/lib/memories.js` + `src/pages/MemoriesPage.jsx` + `src/components/MemoryPaperDialog.jsx` (24px thẻ Ngày này, 22px thẻ Đã ghim, 28px tờ giấy mở ra). Giữ nguyên ở Bản nháp, Bản cũ, hộp xác nhận xóa và file xuất sao lưu.
  - Kiểm tra: `npm test` (209/209 đạt), `npm run lint` (0 lỗi), `npm run build` sạch (1.18s). Kiểm tra `.trash-g1 b` và `.trash-big h3` trong `src/index.css` không cắt hoa. Đã push lên `main`.

- Đang làm **Giai đoạn 13 (phiên bản 30)**:
  - **Đã xong Chặng 1: Sửa nhanh (8 mục)** (`215a196`). Kiểm tra bổ sung mở thật hòm thư bằng click: `390x844` và `1440x900` nhãn `"3 thư đang chờ"` hiện rõ `opacity: 1`, `fontSize: 13px`, không đè "+ Viết thư" hay "Đã xóa gần đây" (`mailbox-open-390.png`, `mailbox-open-1440.png`).
  - **Đã xong Chặng 2: Hoa (kéo từng bông, lắc lư, dỗi và dỗ)**:
    - `Flower.jsx`, `DayPlant.jsx`: thêm mặt dỗi (`.sulk-face`), 2 nét phụng phịu (`.sulk-huff`) và vùng chạm trong suốt cho từng bông/nụ/lá/mầm.
    - `sceneDrag.js`: kéo đúng bông được chọn, giữ góc nghiêng gốc trong khóm (`baseAngle`), trả về `{ maxDist, dx, plant }` khi bay về xong.
    - `scenePlay.js`: `findTargetPlant` chọn đúng bông (hoặc bông gần nhất nếu chạm khoảng giữa); rê chuột lắc từng bông (`data-stalk-hover`); cảm ứng giữ 0,3s lắc trong tay (`data-hold`), giữ quá 0,6s rồi thả không mở hộp của ngày; kéo xa > 190px (điện thoại 120px) thì dỗi ~4s (`data-sulk`), chạm lúc đang dỗi thì hết dỗi và cười (không mở hộp); giữ nguyên ưu tiên cầm con vật trong 24px, khách bay đi khi kéo hoa, vuốt ngang quay cảnh.
    - `src/index.css`: thay kiểu nghiêng cả cây bằng `stalk-sway` cho từng bông, thêm style dỗi/`grump`/`huff` (tắt khi `prefers-reduced-motion: reduce`).
    - Kiểm tra Chặng 2: `npm test` (200/200), `npm run lint` (0 lỗi), `npm run build` sạch; Chrome CDP nối Docker `consoleErrors: []`, ngày 3 bông `hoverCount=1`, `awayDuringDrag=1`, `sulkAfterFar=1`, `sulkAfterSoothe=0`, `dialogAfterSoothe=false`, Lịch viết `calAway=1`, `calSulk=1`. Đã chụp và mở xem ảnh tại `docs/mau-giao-dien/giai-doan-13/chang-2/`.
  - **Đã xong Chặng 3: Database và sao lưu**:
    - Migration `supabase/migrations/20261227200000_reminder_tree_and_month_greeting.sql`: thêm 4 cột cho phép `null` trên `profiles` (`daily_note_on`, `daily_note_unlocked`, `daily_note_day`, `month_greeted`), 3 bảng mới (`note_kinds`, `notes`, `achievements`) bật RLS, quyền tối thiểu, khóa ngoại kèm `user_id`, tạo 3 loại mặc định cho tài khoản cũ & `handle_new_user`, 3 hàm RPC (`delete_note_kind`, `claim_daily_note`, `claim_month_greeting`), cập nhật `backup_rows` lên 15 bảng.
    - Cập nhật sao lưu/khôi phục: `Code.gs`, `Code.test.mjs`, `download.mjs`, `restore.mjs`, `restore.sql` (file cũ không có `note_kinds` vẫn giữ 3 loại mặc định), `check-restore.mjs`, `check-db.mjs` (thêm phần 19).
    - Cập nhật "Tải về máy" (`.html` và `.json`): `exportData.js`, `exportFiles.js` (+ `exportFiles.test.js`), `BackupDialog.jsx`.
    - Kiểm tra trên Docker: `npm test` (200/200), `npm run lint` (0 lỗi), `npm run build` sạch, `npm run test:db` ĐẠT 100%, `check-restore.mjs` ĐẠT 3/3 file (`dayseye-2026-12-25_130143.json.gz`, `dayseye-2026-12-27_181025.json.gz`, `docker-full-s13.json.gz` có đủ cảm xúc thư, nháp, đã xóa, lời nhắc, loại tự tạo, thành tựu).
    - Đẩy lên thật: dry-run đúng 1 migration, đẩy thành công, so số dòng trước/sau khớp 100% (`profiles=4, entries=6, answers=4, letters=1, drafts=0, categories=5, moods=20, note_kinds=12, notes=0, achievements=0`). Đã sao lưu mới `backups/dayseye-2026-12-27_211540.json.gz` (đủ 15/15 bảng). `db advisors --remote` không có lỗi bảo mật mới nghiêm trọng.
  - **Đã xong Chặng 4: Đã xóa gần đây**:
    - Tách chuyển động lá rơi, gió thổi, kéo giỏ (trống ban đầu, hứng tối đa 12 lá), sóc hoảng hốt 2,7s và chạm cây rung lá vào `src/lib/trashSceneMotion.js` (một vòng `requestAnimationFrame`, dừng khi ẩn tab và rời trang, giới hạn số lá trên đất, hỗ trợ giảm chuyển động).
    - `TrashScene.jsx`, `TrashCard.jsx`, `TrashList.jsx`, `TrashPage.jsx`, `src/index.css`: tải cả 2 danh sách khi mở trang (đổi mục trượt ngang không hiện "Đang tải…"), mỗi trang đúng 2 hàng không lộ nửa chừng, lướt/lăn/phím mũi tên/nút dùng chung hàm sang trang, tờ mở to dùng `<dialog>` thật (Esc trả focus, nhật ký lấy `content_text` có sẵn, thư không gọi `letter_contents`), bỏ dòng "Đã khôi phục …" trên màn hình (giữ `sr-only`), bỏ thẻ giải thích khi trống. Đã sửa `viewBox="0 0 60 72"` cho tem thư và `!bg-[#fffdf6] !text-[#23211d]` cho nút "Xóa hẳn" trên nền tối.
    - Kiểm tra trên Docker: `npm test` (200/200), `npm run lint` (0 lỗi), `npm run build` sạch; Chrome CDP `consoleErrors: []`, `sawLoadingOnSwitch=false`, `letterContentHits=0`, `letterHasLockedNotice=true`, `focusReturned=true`, `1536x695` `moreBottom=502 < basketTop=568`, `390x844` giỏ nằm hẳn trên menu dưới. Đã chụp và mở xem ảnh tại `docs/mau-giao-dien/giai-doan-13/chang-4/`.
  - **Đã xong Chặng 5: Tháng mới, Cây nhắc nhở, Lời nhắc mỗi ngày**:
    - `src/lib/remindersMath.js` (+ `remindersMath.test.js`), `src/lib/remindersApi.js`: hàm thuần chọn 12 tờ (ưu tiên mỗi loại ít nhất 1 tờ), rút ngẫu nhiên cùng loại, xếp táo `packApples`, điều kiện mở khóa; thêm/sửa/xóa lời nhắc, loại, thành tựu (id do web đặt để tránh tạo 2 dòng khi mất mạng rồi bấm lại).
    - `ReminderTree.jsx`, `ReminderSoil.jsx`, `ReminderBasket.jsx`, `ReminderDialogs.jsx`, `ReminderPage.jsx`: 3 cảnh trên URL (`/nhac-nho`, `?xem=duoi-dat`, `?xem=ro-tao`), hình phẳng không đổ bóng/gradient, rổ táo cắt theo `clipPath` nên không có quả nào lọt ra ngoài ở mọi khung hình vào/ra.
    - `DailyNoteOverlay.jsx`, `MonthGreetingDialog.jsx`, `Sidebar.jsx`, `AccountMenu.jsx`, `Layout.jsx`, `HomePage.jsx`: thêm mục Cây nhắc nhở (cả sidebar màn hình thấp & menu mobile), thứ tự ưu tiên trên trang chủ (Lời nhắc mỗi ngày -> Hộp chào tháng mới -> Chỉ dẫn).
    - Sửa lỗi phát hiện khi kiểm tra Docker: bổ sung 4 cột `daily_note_on, daily_note_unlocked, daily_note_day, month_greeted` vào `PROFILE_COLUMNS` trong `src/lib/AuthContext.jsx` và thêm chờ `profileState === 'ready'` trong `HomePage.jsx`.
    - Kiểm tra trên Docker: `npm test` (206/206), `npm run lint` (0 lỗi), `npm run build` sạch; Chrome CDP `consoleErrors: []`, khóa 3/5, mở khóa 3 & 14 tờ (có loại `"Nhắc hiếm"`), `lowScreen1520` (`navOverflow: false`, `signBottom=615`, `basketBottom=648`), lọc loại ở lòng đất, rổ táo 0/9/50 quả (`shown=39`, có nút `"Còn 11 quả bên dưới"`), vào/ra rổ không có quả lọt ra ngoài ở cả `1440x900` và `390x844`, bấm nhanh 2 lần "Về cây" về đúng `/nhac-nho`, lời nhắc mỗi ngày hiện đúng (tải lại/tắt công tắc không hiện), hộp chào tháng mới hiện ngày 1 (tải lại không hiện, ngày 4 không hiện). Đã chụp và mở xem ảnh tại `docs/mau-giao-dien/giai-doan-13/chang-5/`.
  - **Đã xong Chặng 6: Chỉ dẫn cho chức năng mới (7 mã, mục 2.25 phiên bản 30)**:
    - `src/lib/guideList.js` (+ `guideList.test.js`): thêm 7 mã mới (`feat_reminder`, `feat_flower_drag`, `page_reminder`, `feat_apple_basket`, `feat_daily_note`, `page_trash`, `feat_day_group`), tạo `V30_GUIDE_IDS` loại khỏi `getExistingUserAutoSeen` để tài khoản đang dùng vẫn thấy.
    - `src/lib/GuideContext.jsx`: thêm `evaluateReminderGuide`, `evaluateTrashGuide`, `evaluateJournalGuide`, không làm tối khi đang gõ (`isUserTyping`), `startReplay` bật lại cả `reminder` và `trash`, dọn sạch route guard.
    - `HomeGarden.jsx`, `ReminderTree.jsx`, `ReminderPage.jsx`, `JournalPage.jsx`: gắn `data-guide="flower-cluster"` cho khóm đầu tiên >= 2 bông, tạm đứng yên hoa và tờ giấy trên cây khi chỉ dẫn đang chiếu vào.
    - Kiểm tra trên Docker: `npm test` (208/208), `npm run lint` (0 lỗi), `npm run build` sạch; Chrome CDP `consoleErrors: []`, `featReminderDesktop=true`, `featReminderMobile=true`, `featFlowerDrag=true`, `pageReminderStep1..3=true`, `featDailyNote=true`, `pageTrashStep1=true`, `pageTrashStep3=true` (`pageTrashStep2` tự bỏ qua khi chưa có trang 2), `featDayGroup=true`, `dailyNoteBlocksGuide=true`. Đã sửa tiêu đề `DAY_GROUP_GUIDE` thành `"Gom theo ngày"` để không lặp câu mô tả. Đã chụp và mở xem ảnh tại `docs/mau-giao-dien/giai-doan-13/chang-6/`.
  - **Đã xong kiểm tra cuối Giai đoạn 13**:
    - `npm test` (208/208), `npm run lint` (0 lỗi), `npm run build` sạch, `npm run test:db` (ĐẠT tất cả phần 1–19), `check-restore.mjs` (ĐẠT 3/3 file).
    - Kiểm tra 2 tab mở `/` cùng lúc lần đầu trong ngày: `twoTabsDaily: { tab1Daily: false, tab2Daily: true, exactlyOne: true }`.
    - Web thật `https://dayseye.vercel.app/dang-nhap`: `{ title: "Nhật ký", hasForm: true, consoleErrors: [] }`, đã mở xem `docs/mau-giao-dien/giai-doan-13/live-vercel-check.png`.
    - **Đã xong Sửa 4 lỗi giao diện màn hình dọc**:
      - `src/components/ReminderTree.jsx`: dùng `maxByWidth = Math.max(0.36, contentW / 940)` cho mọi cỡ (bỏ 680/650); tách `isPortrait = isPhone || isTabletPortrait` với bố cục ghế/biển/rổ/mặt trời/mây sạch sẽ ở điện thoại và iPad dọc (`benchX/K`, `signX/Y/K`, `basX/Y/K`, `sunY = 235` trên phone, `248` trên iPad dọc, nâng cây ở iPad dọc, chữ trên biển to rõ, hoa/cỏ không đè biển). Giữ nguyên bố cục laptop & iPad ngang.
      - Vùng chạm `rm-hit` trên điện thoại & iPad dọc cao tối thiểu `44px` (`plankHitH = Math.max(50, Math.ceil(44 / Math.max(0.2, signK)) + 4)`), tấm trên nới lên trên, tấm dưới nới xuống dưới, không chồng nhau (`plankN_bottom <= plankA_top`), không đè rổ và menu dưới (`51–55px` ở cả 5 cỡ dọc, bấm từng tấm vào đúng `?xem=duoi-dat` và `?xem=duoi-dat&phan=thanh-tuu`).
      - `src/pages/HomePage.jsx`: hai dấu chấm trên mobile thấp lại `h-7` (`28px`) ở `bottom-[calc(86px+env(safe-area-inset-bottom))]`, giữ vùng chạm nút `min-h-11` (`-my-2`), không che số ngày/menu dưới/nút `+`.
      - Đã kiểm tra trên Chrome headless CDP: đủ `12/12` tờ nằm trọn trong khung không bị sidebar che ở `375x667`, `390x844`, `430x932`, `768x1024`, `820x1180`; rổ táo 0/9 quả lúc vào và ra ở `390` & `820`; 4 cỡ ngang không đổi. Ảnh lưu tại `docs/mau-giao-dien/giai-doan-13/sua-loi/`.
    - **Đã xong Sửa lỗi Giai đoạn 13 (Phần A, B, C)**:
      - **Phần A (`02cf0c8`, đã push ngay trước 1/1/2027)**: sửa `HomePage.jsx` (boolean `prevMonthReady`/`prevMonthHasStems`, `claimMountedRef`, `retryTick` 600ms khi đang gõ/có hộp thoại, reset khi `today` đổi); kiểm tra mạng trễ 0/50/150/400ms × 5 lần đạt 20/20, thứ tự lời nhắc → tháng mới → chỉ dẫn đạt, ngày 3 hiện / ngày 4 không hiện.
      - **Phần B (Cây nhắc nhở)**: `ReminderTree.jsx` đo kích thước thật tràn kín cả dưới sidebar, ngọn cây tròn đủ ở 6 cỡ (`minTop >= 126`), `820x1180` cân đối, `390x844` cỏ/hoa không che biển & rổ; `ReminderBasket.jsx` phóng chính cảnh vườn thật lại gần rổ theo mẫu (`zoom`/`shape`/`basket`/`leave`), ẩn tiêu đề phía sau khi ở trong rổ, đợi `!loading` khi tải thẳng `?xem=ro-tao`; `ReminderDialogs.jsx` giữ nguyên chữ & loại khi sửa loại; thêm `pickTreeTapNote` (+ unit test) chạm lần đầu đúng tờ đó, chạm lại đúng tờ (> 12 lời) mới rút ngẫu nhiên cùng loại; kiểm tra chuỗi lỗi trả về từ `saveProfile` ở công tắc & mở khóa lời thứ 5 + tự đồng bộ cờ nếu đã có ≥ 5 lời.
      - **Phần C**: `TrashCard.jsx`/`TrashPage.jsx` hiện lỗi khôi phục ngay trong hộp `.trash-big` đang mở; `HomePage.jsx` dời dấu chấm `390x844` xuống `bottom-[calc(70px+env(safe-area-inset-bottom))]` không che số ngày, thu gọn nhãn lời chào `"Chào buổi sáng, Huy"` gọn 1 dòng ở `390px`.
      - Ảnh kiểm tra lưu tại `docs/mau-giao-dien/giai-doan-13/sua-loi/` (trang chủ đủ 4 khung giờ có 4 mã băm SHA-256 khác nhau).
    - **Hoàn thành Giai đoạn 13 (phiên bản 30)** — đã đẩy cả 6 chặng lên `main` (`215a196`, `90189e6`, `f641247`, `25f8338`, `839a1a3`, `795dae6`, `64bec73`, `02cf0c8`). Nhắc chủ dự án dán lại `scripts/backup/Code.gs` vào Google Apps Script để lịch sao lưu tự động lấy đủ 15 bảng.

- Trước đó vừa hoàn thành **mục 2.27 (27/12/2026)**: khóm hoa nhiều bông trong một ngày, cảm xúc của thư trên tem, hòm thư chỉ đếm thư đang chờ, giao diện góc vườn mùa thu cho "Đã xóa gần đây".
  - Database: thêm `supabase/migrations/20261227180000_cluster_letter_moods.sql` (`letters.mood_id`, `letters.reply_mood_id`, `drafts.mood_id`, check `drafts_answer_no_mood`, cập nhật `seal_letter`/`save_reply` thêm `p_mood_id default null` và bỏ bản cũ, thêm computed field `text_length(public.entries)`). Không sửa `Code.gs`.
  - Khóm hoa: `src/lib/entries.js` (`text_length`), `src/lib/garden.js` (`CLUSTER_PLACE`, `getDayFlowers`, `flowers`, `getDayLabel` thêm số bông), `src/components/DayCluster.jsx`, `src/lib/guests.js` (`getClusterPerch`), gắn vào `HomeGarden.jsx`, `CalendarGrid.jsx`, `DayDialog.jsx`. Bó hoa, nhà kính, thống kê cảm xúc giữ `DayPlant` với bông chính.
  - Cảm xúc thư & tem: `src/lib/draftSaver.js`, `src/lib/textDrafts.js`, `src/lib/letters.js`, `src/lib/categoriesMoods.js` (`getMoods`), `src/components/LetterMoodPicker.jsx`, `src/components/Stamp.jsx` (vẽ theo `mood`, 8 màu hoa nổi rõ, không có thì cây lá), gắn vào `LetterForm.jsx`, `TextForm.jsx`, `OpenedLetter.jsx`, `LetterPage.jsx`, `SealedLetters.jsx`, `SealedLetter.jsx`, `LettersPage.jsx`, `exportData.js`, `exportFiles.js`.
  - Hòm thư: `countLetters` và `LettersPage.jsx` chỉ đếm thư đang chờ (`open_date > today`, chưa mở, chưa xóa); `Mailbox.jsx` đổi nhãn `"X thư đang chờ"` / `"Không có thư đang chờ"` với khung nhãn co giãn, lệch trái để không tràn màn hình `390px`.
  - Đã xóa gần đây: `src/components/TrashScene.jsx`, `src/components/TrashCard.jsx`, cập nhật `src/components/TrashList.jsx`, `src/pages/TrashPage.jsx`, biến `--trash-*` và animation trong `src/index.css`.
  - Kiểm tra: `npm test` (192/192), `npm run lint` (0 lỗi), `npm run build` sạch, `npm run test:db` (ĐẠT gồm phần 18 mới), `npm run test:restore` (ĐẠT 2 file cũ & mới), Chrome CDP nối Docker (0 lỗi console, `1440x900` & `1520x686` không phải cuộn). Đã sửa 3 điểm UI sau khi xem ảnh (hạ hòm thư tránh nút "+ Viết thư", dịch giỏ mây ra khỏi sidebar, nới nút "Bình thường").
  - Đưa lên thật: đã sao lưu (`backups/dayseye-2026-12-27_181025.json.gz`), dry-run đúng 1 migration, đẩy thật lên Supabase, đếm lại số dòng mọi bảng khớp 100%, `db advisors --remote` không có cảnh báo mới nghiêm trọng.

- Trước đó vừa hoàn thành **bỏ dòng thông báo quyền riêng tư trên trang đăng ký (27/12/2026)**: xóa thẻ `<p>` chứa câu `"Người quản lý web về kỹ thuật có thể đọc được dữ liệu."` trong `src/pages/RegisterPage.jsx`, thêm `mt-1.5` cho nút "Tạo tài khoản" để khoảng cách cân đối như trang đăng nhập, cập nhật câu cuối dòng "Quyền riêng tư" ở mục 7 của `docs/thiet-ke-web-nhat-ky.md`.
  - Đã kiểm tra: `npm test` (188/188), `npm run lint` (0 lỗi), `npm run build` thành công.
  - Đã chụp và mở xem 4 ảnh trang `/dang-ky` (`1440x900` và `390x844`, ngày và tối): không còn dòng chữ, khoảng cách 24px cân đối, không tràn ngang, 0 lỗi console.
  - Đã kiểm tra trên Docker Supabase: nhập hai mật khẩu khác nhau vẫn báo `"Mật khẩu nhập lại không khớp."` đúng dưới ô "Nhập lại mật khẩu" và ở lại `/dang-ky`; nhập khớp đăng ký thành công chuyển sang `/`, 0 lỗi console (đã xóa tài khoản thử trên Docker).

- Trước đó vừa hoàn thành **thêm câu giải thích cho ô đất trống trước ngày viết đúng ngày đầu tiên (mục 2.26, 27/12/2026)** (`743d88e`).

### Báo cáo câu giải thích trước ngày đúng ngày đầu tiên (27/12/2026)

- `src/lib/garden.js`, `src/lib/garden.test.js`: thêm `getFirstOnTimeDay(onTimeDays)` và dùng lại trong `getWateredDays`, `getStreakDays`, `getWaterInfo`, `getRescueInfo`. Thêm unit test cho mảng rỗng, null, undefined, 1 ngày, nhiều ngày chưa xếp thứ tự và qua năm.
- `src/components/DayDialog.jsx`: ngày `empty` nằm trước `firstOnTimeDay` thì thêm đoạn chữ phụ `"Bạn bắt đầu viết từ ngày DD/MM nên ngày này không phải ngày bị lỡ. Bình tưới chỉ cứu được các ngày sau đó."` (khác năm với hôm nay thì ghi thêm năm). Chưa có ngày đúng ngày nào hoặc chưa tải xong `stats` thì không hiện.
- `docs/thiet-ke-web-nhat-ky.md`: bổ sung gạch đầu dòng vào mục 2.26.
- Kiểm tra trên Docker (`npm test` 188/188, `npm run lint` 0 lỗi, `npm run build` thành công, Chrome CDP console 0 lỗi):
  - Tài khoản đúng ngày 25, 26, 27/12 (+1 viết bù tháng 11): chạm 10/12 và 24/12 ở "Tháng này", Lịch viết và 20/11 ở Lịch viết tháng 11 đều có câu giải thích, không có khung bình.
  - Tài khoản đúng ngày 20, 22–27/12: chạm 21/12 có khung bình, không có câu giải thích.
  - Ngày đầu 10/11, bài tiếp 25–27/12: chạm 15/11 quá 30 ngày không có cả hai.
  - Tài khoản chưa viết gì: không có cả hai, không lỗi.
  - Đã chụp và mở xem ảnh `1440x900` và `390x844` ngày/tối ở `docs/mau-giao-dien/binh-tuoi/truoc-ngay-dau/`: rõ chữ, không cắt.

- Trước đó vừa sửa xong **2 lỗi nhỏ của Bình tưới hòa hôi (mục 2.26, 27/12/2026)** (`d304d27`).

### Báo cáo sửa 2 lỗi nhỏ Bình tưới hòa hôi (27/12/2026)

- `src/index.css`: thay `@keyframes rescue-can-pour` (nâng bình lên cao hơn chậu) và `@keyframes rescue-drop-fall` (dùng `translate: 0 0` → `translate: 0 46px` để không đè mất `transform` vị trí của `WaterDrop`).
- `src/pages/ShopPage.jsx`: bỏ điều kiện `if (!res.alreadyBought)` trong `handleBuyCan` để cứ `res.ok` là hiện `"Đã có bình tưới. Chạm vào ngày bị lỡ để dùng."` và cho bình nhún. Không đổi phần mua con vật.
- Kiểm tra trên Docker (`npm test` 187/187, `npm run lint` 0 lỗi, `npm run build` thành công):
  - Chụp và mở xem 4 bộ 8 khung hình liên tiếp (0–1750ms) ở `1440x900` và `390x844` cho cả đất trống và ngày viết bù (`docs/mau-giao-dien/binh-tuoi/sua-2-loi/`): nước bắt đầu ở vòi, rơi xuống cây/chậu, không rơi dưới đáy chậu, bình không che chậu.
  - Bật "Giảm chuyển động": bình và 3 giọt nước đều `display: none`, chậu mầm `opacity: 1`.
  - Giả lập mất response `POST /rest/v1/rpc/buy_item` sau khi máy chủ Docker đã ghi: vẫn báo `"Đã có bình tưới. Chạm vào ngày bị lỡ để dùng."`, nhãn `"Có 1 bình"`, chỉ trừ đúng 20 hạt (`intercepted=1, deducted=20, canCount=1`), console không có lỗi ứng dụng.

- Trước đó vừa hoàn thành **Bình tưới hòa hôi (mục 2.26, 27/12/2026)** (`6403bb3`).

### Báo cáo Bình tưới hòa hôi (27/12/2026)

- Tài liệu: cập nhật `docs/thiet-ke-web-nhat-ky.md` phiên bản 28 (mục 2.26, 2.5, 6 quy tắc 29–30, mục 9).
- Database: `supabase/migrations/20261227160000_streak_can.sql` (`shop_items` role `'tool'` + `streak_can`, `garden_items.used_day` + unique index, `buy_item`, `sell_item`, `rescue_day`, `get_written_days` có `saved`). Không sửa `Code.gs`, không thêm bảng, không gắn trigger vào `entries`/`answers`.
- Cách tính & UI: `src/lib/garden.js` (+ test), `useGarden.js`, `SceneryContext.jsx`, `streakCan.js`, `dayUnlocks.js`, `components/StreakCan.jsx`, `DayPlant.jsx`, `CalendarGrid.jsx`, `ShopShelfItem.jsx`, `DayDialog.jsx`, `BloomDialogs.jsx`, `pages/ShopPage.jsx`, `HomePage.jsx`, `CalendarPage.jsx`, `src/index.css`.
- Kiểm tra trên Docker: `npm test` (187/187), `npm run lint` (0 lỗi), `npm run build`, `npm run test:db` (18 món + phần 17), `npm run test:restore` (file cũ, file mới, file Docker có bình đã dùng & chưa dùng), Chrome CDP 0 lỗi console, chụp & mở xem ảnh ở `docs/mau-giao-dien/binh-tuoi/` (đủ 5 cỡ ngày/tối + `1536x695` Cửa hàng `scrollH=695=innerH`, `minBtnH=46`).
- Đưa lên thật: đã `npm run backup` (`backups/dayseye-2026-12-27_160736.json.gz`), đếm dòng trước & sau đẩy khớp (`shop_items`: 17 → 18), `db advisors --remote` không có cảnh báo mới nghiêm trọng.

- Trước đó đã hoàn thành **dễ cầm con vật bằng ngón tay ở "Tháng này" (bán kính 24px) & con vật đợi khi sắp được ghép ở cả hai cảnh (27/12/2026)**.

### Báo cáo dễ cầm cảm ứng & con vật đợi ghép cặp (27/12/2026)

- Việc đã làm:
  - `src/lib/scenePlay.js`: với ngón tay giữ đủ 0,3s, tìm con vật có tâm gần nhất trong bán kính `24px` (chặn khi có nút/ô chữ/hộp thoại che; sửa lỗi `isBlockedForGuestHold` duyệt xuyên xuống `.scene` có nền trời).
  - `src/lib/homePairScenes.js`, `src/lib/guestFlight.js`: thêm `isWaitingForDragged`, con rảnh trong khoảng gấp đôi bán kính ghép đứng đợi không tự bay/nhảy/bò đi, kéo ra xa hoặc thả thì sinh hoạt lại.
  - `src/lib/animalDrag.js`, `src/lib/bigGardenMotion.js`, `src/lib/pairScenes.js`: thêm `isWaitingForDraggedActor` (140 * k), đánh dấu `actor.waiting`, bỏ qua trong `flit`/bò ốc sên/táo rụng/ghế gỗ/cảnh tự diễn.
  - Thêm unit test trong `src/lib/homePairScenes.test.js` và `src/lib/animalDrag.test.js`.
- Kiểm tra CDP nối Docker (`consoleErrors: []`):
  - Cầm cảm ứng 20px (`390x844` và `820x1180`): `46/50` (40/40 cho bướm, ong, ốc sên, chim; 6/6 thỏ đứng yên, 4 lượt trượt do thỏ nhảy xa 47–53px).
  - Chạm nhanh hoa mở hộp (`true`), kéo hoa xa (`true`), vuốt ngang quay cảnh (`true`).
  - Giữ đợi 12s cả hai cảnh: `homeStayed=true`, `homeHeartAfterWait=true`, `homeResumed=true`, `bigStayed=true`, `bigHeartAfterWait=true`.
  - Khu vườn lớn: `15/15` cặp hiện tim, `swingMoved=true`, `sceneryLifted=true`.
- Tài liệu: cập nhật mục 2.10, 2.21 và 9 của `docs/thiet-ke-web-nhat-ky.md`.

### Báo cáo kéo và ghép cặp con vật ở "Tháng này" (27/12/2026)

- Việc đã làm: thêm sự kiện kéo `guest-drag-*` trong `src/lib/scenePlay.js`; tạo `src/lib/homePairScenes.js` (và `src/lib/homePairScenes.test.js`); nối vào `src/lib/guestFlight.js`, `src/components/GardenGuests.jsx`, `src/index.css`; nới mức rung ngón tay khi giữ 0,3s từ 6px lên 10px trong `src/lib/animalDrag.js` và `src/components/BigGardenArt.jsx`. Sửa bug `finishScene` trong `src/lib/homePairScenes.js` (giữ trước `preferredSpots` cho thỏ/ốc sên để `bird+rabbit` không đậu trùng chỗ).
- Kiểm tra CDP nối Docker (`consoleErrors: []`, `remoteHits: 0`):
  - Mục 1 (`qa-pet-crowd-4`, 1 con bướm): `1440x900` chuột, `1180x820`, `820x1180`, `390x844` cảm ứng đều `ok: true`, `errPx: 0`, `dragging: true`, `flying: true`, `dialogOpen: false`, `stageView: "month"`.
  - Mục 2: đủ 15 cặp ở `1440x900` (`bird+rabbit` sau sửa `endDist: 187.7px`), `orbit` 21 lần đổi góc (`[-94, -47, -17, 2, 21, 51, 104, 160]`). Ở `820x1180` và `390x844` cảm ứng đủ 5 kiểu cảnh.
  - Mục 3: rung 9px khi giữ 0,45s kéo được ở cả "Tháng này" và Khu vườn lớn (con vật + cảnh vật); vuốt ngang quay sang `?xem=vuon` và lướt ngang Khu vườn lớn.
  - Mục 4 & 6: buổi tối, giảm chuyển động, resize khi đang kéo, chạm giữa chừng cảnh cặp, đầu tháng 1 ngày viết, tháng đủ 31 ngày đều đạt.
  - Mục 7: chụp và mở xem 8 ảnh `home-drag-*.png` và `home-pair-*.png` trong `docs/mau-giao-dien/tuong-tac-con-vat/`.
- Tài liệu: cập nhật `docs/thiet-ke-web-nhat-ky.md` phiên bản 27 (mục 2.10, 2.21, 9).

## Tiến độ tương tác con vật (27/12/2026)

- [x] Bước 0: Lưu prompt vào `docs/viec-tuong-tac-con-vat.md`, bật Docker Supabase, xác nhận ESLint `no-unexpected-multiline` bắt đúng lỗi `pairScenes.js:205` (tái hiện trên trình duyệt đã đo ở Kiểm tra 1 sau khi sửa)
- [x] Việc 1: Sửa cảnh bướm và ong (`src/lib/pairScenes.js`, `src/lib/bigGardenMotion.js`, `eslint.config.js`)
- [x] Việc 2: Không tương tác với đồ vật chưa có (`src/lib/bigGarden.js`, `src/lib/pairScenes.js`, `src/components/BigGardenArt.jsx`)
- [x] Việc 3: Ngăn con vật đậu chồng nhau (`src/lib/bigGardenMotion.js`, `src/lib/bigGarden.js`)
- [x] Việc 4: Chạm đồ vật thì con đang ở đó bay hoặc chạy đi
- [x] Việc 5: Ghế gỗ (gọi thỏ gần nhất, ngồi 8s tự xuống, chạm xuống ngay, tránh điểm sát ghế)
- [x] Việc 6: Táo và thức ăn dưới ao tự mờ rồi biến mất (20s / 15s)
- [x] Việc 7: Kéo con vật lại gần nhau (`src/lib/animalDrag.js`, `src/lib/pairScenes.js`, `src/lib/panoramaInput.js`, `src/components/BigGardenArt.jsx`)
- [x] Việc 8: Đỡ phải đợi và dễ biết (10–20s cảnh đầu, chọn ngẫu nhiên, dòng gợi ý, `guideList.js`)
- [x] Việc 9: Hộp của ngày mọc nụ bỏ câu "Bài viết bù nên mọc nụ hoa."
- [x] Việc 10: Cập nhật tài liệu (`docs/thiet-ke-web-nhat-ky.md` phiên bản 26, `process.md`)
- [x] Kiểm tra 1–14: unit test (173/173), lint, build, Chrome headless CDP nối Docker (ảnh ở `docs/mau-giao-dien/tuong-tac-con-vat/`), đã mở xem tất cả 9 ảnh chụp. Đã push `main` (`3e0065f..ab1c499`), kiểm tra web thật `https://dayseye.vercel.app` 0 lỗi console.

### Báo cáo tương tác con vật (27/12/2026)

- Việc đã làm: Hoàn thành Việc 1–10 (`4b54b1e` → `ab1c499`), bổ sung unit test (`src/lib/animalDrag.test.js`, `src/lib/bigGarden.test.js`, `src/lib/guideList.test.js`), cập nhật `docs/thiet-ke-web-nhat-ky.md` phiên bản 26, chụp và mở xem 9 ảnh kiểm tra trong `docs/mau-giao-dien/tuong-tac-con-vat/`.
- Số đo Mục 1 (bướm & ong quay quanh tâm, mỗi 0,2s trong 5s): 25 mẫu, 24/24 bước đổi góc, tổng độ quét 713,3°, mẫu góc `[-17.2, 62.5, -178.2, -25, 87.4, -147.9, -23.9]`, ốc sên vẫn bò (+47px), 0 lỗi console.
- Số đo Mục 6 (3 bướm, 3 ong, 1 chim, 1 thỏ, khoảng cách nhỏ nhất khi đậu): mốc 4 ngày (`390x844`: 62,7px, `820x1180`: 108,7px, `1536x695`: 107px), mốc 14 ngày (`390x844`: 78,2px, `820x1180`: 108,7px, `1536x695`: 117,6px), mốc 60 ngày (`390x844`: 61,3px, `820x1180`: 113,4px, `1536x695`: 73,7px). Luôn ≥ 20px.
- Ghế gỗ: từ `[357, 677]` xuống `[972, 671]` (616px).
- Táo: `3 → 0` sau 21,5s, rung lại ra `1`. Ao sen: `12 → 0` sau 22s, thả thêm ra `3`.
- Hộp ngày mọc nụ: `hasOldText=false`, `hasMoodLine=true`. Chỉ dẫn `feat_animal_drag`: `shown=true`.
- Web thật `https://dayseye.vercel.app`: tải sạch, 0 lỗi console.

### Báo cáo sửa 6 lỗi nhỏ khi kéo con vật (27/12/2026)

- Commit: `7c7c4c5` (sửa 6 lỗi + unit test) và commit cập nhật padding ao `1.24`, ốc sên `hide=0`/bám đường bò, tài liệu & ảnh `sua6-tha-tho-gan-ao.png`.
- Lỗi 1 (mặt ao/nhà kính): thêm `isValidGroundSpot` & `findValidPairStage`. Thả thỏ `(1170, 760)` tự dịch ra bãi cỏ `(927, 778)`.
- Lỗi 2 (thỏ nhảy về chỗ cũ): `actor.dragging` bận ở mọi nơi, xóa `m`/`scr`/`on` lúc bắt đầu kéo và thả. Bước lớn nhất 1s sau thả: `20,5px`.
- Lỗi 3 (thả chim lên xích đu): so khoảng cách `'seat'` ngang hàng điểm đậu khác. Trước: `distFromSeat=157px`; sau: đậu lên ghế (`45px`), nhấn xích đu bay đi (`369px`, `flying=true`).
- Lỗi 4 (ốc sên nhảy): trườn sát đất (`arc=0`), rơi nhẹ khi thả trên cao, không gắn `data-flying`. Sau khi đáp: `landedDiffY=0px` (`baseY=832.5`).
- Lỗi 5 (giật lúc kéo): giữ độ lệch `offsetX`/`offsetY`. Trước (bấm lệch tâm 10px, kéo 7px): `dx=17, dy=-10`; sau: `dx=7, dy=0` (bướm/ong/chim/thỏ), ốc sên `dx=10.8, dy=0` (do đang bò).
- Lỗi 6 (chỗ đậu bị che & trôi mép): thêm `isPerchOccluded` (đủ chỗ ở mốc 365) và vòng `requestAnimationFrame` tự trôi mép. `390x844` giữ sát mép 900ms: trước `delta=0px`, sau `delta=392px`.
- `npm run lint`, `npm test` (176/176), `npm run build` đều đạt.

### Báo cáo sửa 2 lỗi: ốc sên trôi trên trời & nấm sau ghế gỗ (27/12/2026)

- Lỗi 1 (`src/lib/pairScenes.js`): thêm `dropSnailToGround` (xóa `snail.scr` tạm trước khi gọi `moveActor`, thời gian `0,2–0,5s`), dùng cho `bf-snail` và `friendly` có ốc sên, xử lý rơi nhẹ trong `releaseActor`. Đo CDP mỗi 50ms:
  - Chim: `350ms`, `6` điểm trung gian, `finalDiff=0px`, `sawHeart=true`.
  - Ong: `350ms`, `6` điểm trung gian, `finalDiff=0px`, `sawHeart=true`.
  - Bướm: `400ms`, `7` điểm trung gian, `finalDiff=0px`, `sawHeart=true`.
  - Thỏ: `300ms`, `5` điểm trung gian, `finalDiff=0px`, `sawHeart=true`.
  - Thả một mình: `250ms`, `4` điểm trung gian.
- Lỗi 2 (`src/lib/bigGardenMotion.js`, `src/lib/pairScenes.js`, `src/lib/animalDrag.js`): dùng chung `getPointList` đã lọc `filterBenchOccluded` ở `placeInit`, `flit`, `clearStage`, `releaseActor`, `getValidDropPoint` (thêm unit test). Đo CDP tài khoản 60 ngày có ghế gỗ + 3 bướm + 3 ong: `mushroomHits=0` (40 mẫu), 0 lỗi console.
- `npm run lint`, `npm test` (177/177), `npm run build` đều đạt.

- Đã hoàn thành **đổi nội dung câu hỏi số 7 (27/12/2026)** ngày 27/12/2026: giữ nguyên `topic = 'Cảm xúc'`, `level = 'Sâu'`, sửa dòng 7 trong `docs/cau-hoi-365.csv` và tạo migration `supabase/migrations/20261227104500_update_question_7.sql` (chặn `raise exception` nếu đã có câu trả lời cho câu 7 hoặc nháp ngày `2026-12-27`). Nay chỉ giữ nguyên câu **1–6**. Đã thử trên Docker (`test:db` và `npm test` 166/166 đạt), sao lưu (`backups/dayseye-2026-12-27_104350.json.gz`, `backups/questions-before-q7-2026-12-27.json`), kiểm tra lại điều kiện trước khi đẩy (`answers_pos7=0, drafts_20261227=0`), `--dry-run` đúng 1 migration, đẩy lên Supabase thật và xác nhận 365 dòng khớp 100% CSV, chỉ khác câu 7 (`text`, `follow_up`), số dòng `answers/entries/letters/drafts` giữ nguyên (`3/6/2/0`).
- Trước đó đã hoàn thành **sửa lỗi lóe Khu vườn lớn** (`be023a8`), **sửa giật khu vườn (Phần A, commit `85a68bc`)** và **thay bộ câu hỏi mới 8–365 (Phần B, commit `06db313`)** ngày 27/12/2026:
  - **Phần A**: thêm `src/lib/pageCache.js` (Map trong RAM theo `user.id`, không ghi `localStorage`/`sessionStorage`) kèm test; xóa cache khi đăng xuất ở `AuthContext.jsx`; khởi tạo từ cache và trả thêm `isFresh` ở `useGarden.js`, `useCharacters.js` (2 effect mở khóa chỉ chạy khi `isFresh`, đồng bộ cache sau mọi thao tác khi `isFresh`); cache ở `HomeQuestion.jsx` (giữ kiểm tra `data.day === today`); `HomePage.jsx` chỉ chạy chỉ dẫn khi cả `useGarden` và `useCharacters` đều `isFresh`. Đã kiểm tra trên Docker + mạng trễ 150ms ở `390x844`, `820x1180`, `1440x900` (4 trang quay về `/`, khu vườn lớn, mất mạng, viết bài mới, đổi tài khoản, chỉ dẫn người mới & "Xem lại chỉ dẫn"). Đã push `85a68bc`, Vercel `Ready`.
  - **Phần B**: kiểm tra `docs/cau-hoi-365.csv` (365 dòng, không trùng, không ô trống, `muc_do` khớp bản cũ trong git, 358 câu thay đổi từ câu 8–365). Đọc DB thật (`question_start_date = 2026-12-21`, hôm nay `27/12/2026` là câu 7, `answers` có câu 4 & 5, `drafts` trống), giữ nguyên câu **1–7**. Tạo migration `supabase/migrations/20261227100000_update_questions.sql` chỉ `UPDATE` câu 8–365. Đã thử trên Docker (`test:db`, `npm test` 166/166, `test:restore` file mới nhất `dayseye-2026-12-27_001724.json.gz`), chụp và mở xem 12 ảnh câu hỏi dài nhất (câu 152 và câu 1) ở `390x844`, `820x1180`, `1520x686` ngày/tối (không tràn, `1520x686` không cuộn). Đã chạy `npm run backup` (`dayseye-2026-12-27_092232.json.gz`), sao lưu bảng `questions` ra `backups/questions-before-2026-12-27.json`, đẩy migration lên Supabase thật và kiểm tra sau đẩy khớp 100% (365 dòng, giữ nguyên 1–7, `answers=3, entries=6, letters=2, drafts=0`).
- Trước đó đã hoàn thành **sửa lỗi giai đoạn 12** (`c323f80`) và ghi nhận kết quả kiểm tra sao lưu Google Drive (`38c02d1`). Việc còn lại là thử trên điện thoại thật.

## Tiến độ giai đoạn 12

- [x] Bước 0: Kiểm tra điều kiện, lưu prompt vào `docs/viec-giai-doan-12.md`, tạo tiến độ, đặt lịch gọi lại mỗi giờ
- [x] Việc 1: Chụp ảnh trước/sau 5 cỡ (ngày/tối), sửa bông hoa `FlowerHead` trong `src/pages/ShopPage.jsx`, commit riêng
- [x] Việc 2: Migration `profiles.seen_guides`, đẩy lên Docker, cập nhật `check-db.mjs`, chạy `test:db` và `test:restore` (file cũ nhất, mới nhất, file Docker có `seen_guides`), commit riêng
- [x] Việc 3: Mở xem `chi-dan.html` trên trình duyệt; viết `guideList.js` + test, `GuideContext.jsx`, `GuideLayer.jsx`, CSS, cập nhật `AuthContext.jsx`, gắn `data-guide`, thêm "Xem lại chỉ dẫn" ở Cài đặt, commit
- [x] Việc 4: Kiểm tra toàn bộ dòng Giai đoạn 12 mục 9 trên Docker (mọi tình huống, 5 cỡ ngày/tối, kiểm tra phần cũ), chụp và tự xem ảnh trong `docs/mau-giao-dien/giai-doan-12/anh-that/`
- [x] Việc 5: `lint`, `test`, `build`, `test:db`, `test:restore` đạt; `npm run backup`; đẩy migration thật trước rồi push `main`; kiểm tra Vercel; cập nhật `process.md` & mục 9; bật bản thử LAN Docker (1 tài khoản mới, 1 tài khoản cũ 30 ngày); hủy lịch; in báo cáo Giai đoạn 12

## Tiến độ giai đoạn 11

- [x] Bước 0: Đặt lịch gọi lại mỗi giờ, mở xem và chụp ảnh 2 bản mẫu ở 1536x695 và 390x844 (ngày/tối)
- [x] Chặng 1: Import `CHARACTER_BY_KIND` trong `BloomDialogs.jsx` (và thêm `pendingRareUnlocks` cho StrictMode)
- [x] Chặng 1: Sửa `setSeeds`, `checkSceneryUnlock` trong `QuestionPage.jsx`
- [x] Chặng 1: Sửa cảnh cặp (`pairScenes.js`, `bigGardenMotion.js`) không đứng cứng, không lơ lửng
- [x] Chặng 1: Đổi màu cột đèn lồng (`SceneryArt.jsx`) rõ ở 4 cảnh
- [x] Chặng 1: Sửa `bigGarden.js` laptop màn hình thấp và khoảng cách hàng nút `BigGarden.jsx`
- [x] Chặng 1: Sửa ốc sên (`Guest.jsx`) bỏ viền nâu, râu cùng màu thân
- [x] Chặng 1: Gỡ `LookbackCard` khỏi trang chủ và xóa file
- [x] Chặng 1: Bỏ chậu cây ở sidebar và dọn code thừa
- [x] Chặng 1: Thêm ESLint (`no-undef`, `react/jsx-no-undef`), `npm run lint`, ghi vào `CLAUDE.md`
- [x] Chặng 1: Tự kiểm tra (chuỗi 89->90, 4 cảnh cặp, 1536x695/1280x620), backup, commit riêng (không `Claude outputs/`) và push lên web thật
- [x] Chặng 2: Migration mới (`characters.spot`, `profiles.pinned_notes`), bổ sung `check-db.mjs`, test Docker & khôi phục file mới/cũ, commit
- [x] Chặng 3: Bầu trời khu vườn lớn tương tác như trang chủ, mây mobile dưới hàng nút, giữ 0,3s mới kéo trên mobile
- [x] Chặng 3: Bỏ biển chữ "Nhà kính" và "Ao sen", giữ `aria-label`, Enter/Space, rê sáng nhẹ
- [x] Chặng 3: Đồng bộ đèn nhà kính theo `userId` trên máy giữa `/nha-kinh` và khu vườn lớn
- [x] Chặng 3: Sửa xích đu 2 đầu dây đứng yên, ghế gần ngang, chim không nghiêng theo dây
- [x] Chặng 3: Bụi cỏ ra côn trùng ngẫu nhiên (tối: dế/ếch), nghỉ 5 giây mỗi bụi
- [x] Chặng 3: Kéo cảnh vật (`sceneryLayout.js` + test), lưu `characters.spot`, không reset vị trí con vật
- [x] Chặng 3: Hộp "Khu vườn của tôi" 2 tab + nút đưa cảnh vật về chỗ cũ + nối `onOpenMine` từ `SceneryContext`
- [x] Chặng 3: Kiểm tra `lint`, `test`, `build` và commit
- [x] Chặng 4: Cửa hàng dạng sạp gỗ theo bản mẫu (ngày/tối), bỏ nút "Về khu vườn", biển giữa mái hiên, khóa "Đồ cho ao sen" khi < 30 ngày, commit
- [x] Chặng 5: Logic `memories.js` + test, `getLookbackEntries`, phân trang >1.000 bài, ghim tối đa 12
- [x] Chặng 5: Trang `/ky-niem` (hũ khóa <30 ngày, hũ mở, rút theo cảm xúc, tờ giấy kẻ dòng, Ngày này, Đã ghim)
- [x] Chặng 5: Cập nhật `Sidebar`, `BottomNav` (Kỷ niệm thay Lịch), `AccountMenu` (Lịch viết, Cửa hàng trên mobile), chấm đỏ/đếm ngày
- [x] Chặng 5: Kiểm tra `lint`, `test`, `build` và commit
- [x] Chặng 6: Kiểm tra toàn bộ (`lint`, `test`, `build`, `test:db`), thử từng dòng mục 9 Giai đoạn 11, đo FPS sau 3s
- [x] Chặng 6: Chụp và đối chiếu ảnh ở 7 cỡ (ngày/tối) tại `docs/mau-giao-dien/giai-doan-11/anh-that/`
- [x] Chặng 6: Backup, đẩy migration lên Supabase thật, so số dòng, `db advisors`, push `main`, kiểm tra web thật
- [x] Chặng 6: Để Docker + `http://localhost:5173` chạy với 2 tài khoản thử (230 ngày + 12 ngày), cập nhật `process.md`, hủy lịch, in BÁO CÁO GIAI ĐOẠN 11

## Tiến độ việc đêm

- [x] Chuẩn bị: commit bản thiết kế 17, bản mẫu giai đoạn 10, `docs/viec-dem.md`
- [x] Chặng 0: sửa lỗi che biển Nhà kính/hoa ở 390x844 và 360x640, test và commit riêng
- [x] Chặng 1: kiểm tra Supabase thật (8 loại cũ), tạo migration mới (`characters` + `unlock_rare`), cập nhật `check-db.mjs`, test Docker + khôi phục file mới/cũ, commit
- [x] Chặng 2: cửa hàng (`/cua-hang`), `SeedsContext`, hộp "Khu vườn của tôi", mua/bán/cất/thả, nhiều con cùng loài theo mã riêng, điểm đứng thỏ
- [x] Chặng 3: 8 cảnh vật ở khu vườn lớn, đếm chạm hoa/táo, hộp báo món mới, ẩn thông tin món bí mật
- [x] Chặng 4: kiểm tra đầy đủ 9B (test, build, Docker, trình duyệt 5 cỡ ngày/tối, FPS), sao lưu, đẩy migration và push 9B lên web thật
- [x] Chặng 5: màu hiếm cho 5 loài vật ở mọi nơi
- [x] Chặng 6: thẻ Nhìn lại ngày này ở trang chủ + test `dates.js`
- [x] Chặng 7: 4 cảnh cặp ở khu vườn lớn
- [x] Chặng 8: kiểm tra đầy đủ giai đoạn 10, sao lưu, push lên web thật, bật tài khoản thử 230 ngày trên Docker + `localhost:5173`, in `BÁO CÁO VIỆC ĐÊM` và hủy lịch gọi dậy

## Các giai đoạn

| # | Việc | Trạng thái | Ngày xong |
|---|---|---|---|
| 1 | Khung web, sidebar, menu dưới, cảnh nền theo giờ Hà Nội, đưa lên Vercel | Xong, chờ thử trên thiết bị thật | 25/12/2026 |
| 2 | Database, phân quyền, nạp câu hỏi, đăng ký, đăng nhập | Xong, chờ người dùng kiểm tra | 25/12/2026 |
| 3 | Nhật ký: viết, tự lưu, đọc, sửa, xóa, loại, tìm và lọc; trang Cảm xúc của tôi; menu tài khoản; hiệu ứng nút; trang Tài khoản; danh sách chọn | Xong, chờ người dùng kiểm tra | 25/12/2026 |
| 4 | Câu hỏi mỗi ngày; thư tương lai, cảnh bóc dấu niêm phong; nháp trên Supabase; "Đã xóa gần đây" cho thư | Xong, chờ người dùng kiểm tra | 25/12/2026 |
| 5 | Khu vườn ở trang chủ và lịch viết, thông báo, sao lưu trong Cài đặt, kiểm tra trên các thiết bị | Xong, người dùng đã thử trên iPad và điện thoại | 26/12/2026 |
| 6 | Khách ghé vườn (mục 2.10), bó hoa của tháng (mục 2.11) | Xong, người dùng chưa báo kết quả thử trên máy thật | 25/12/2026 |
| 7 | Chỉnh giao diện (phiên bản 14): trang chủ, Câu hỏi, trang viết/đọc theo cảm xúc, Lịch viết, phụ kiện cây cỏ, Cài đặt, Cảm xúc, Nhật ký, icon màn hình chính. Không đổi database | Xong, đã push lên main; chờ thử icon màn hình chính trên máy thật | 26/12/2026 |
| 8A | Tưới cây, thanh mốc chuỗi, 5 nhân vật (`characters`), bật/tắt đồng bộ, sao lưu/khôi phục `characters` | Xong, đã đẩy migration và push lên main; chờ dán lại `Code.gs` | 26/12/2026 |
| 8B | Khu vườn lớn (`/?xem=vuon`), Nhà kính (`/nha-kinh`), đặt bó hoa lên bàn (`table_bouquet`), sửa 3 chỗ phần A | Xong, đã push lên main; đang mở bản thử Docker cho người dùng tự thử | 26/12/2026 |
| 9A | Database giai đoạn 9, hạt giống (mục 2.17), ao sen (`/ao-sen`, mục 2.18), khu vườn lớn lướt ngang (mục 2.15), sửa nút Thử lại Nhà kính | Xong, đã đẩy migration và push lên main; chờ dán lại `Code.gs` | 26/12/2026 |
| 9B | Sửa lỗi mobile Chặng 0, migration cảnh vật & màu hiếm, cửa hàng `/cua-hang`, hộp "Khu vườn của tôi", 8 cảnh vật, bộ đếm chạm hoa/táo | Xong, đã đẩy migration và push lên main | 26/12/2026 |
| 10 | Màu hiếm 5 loài vật (mục 2.22), thẻ Nhìn lại ngày này (mục 2.23), 4 cảnh cặp (mục 2.21) | Xong, đã push lên main; chờ người dùng thử trên máy thật | 26/12/2026 |
| 11 | Sửa lỗi 9B/10, ESLint, migration `spot`/`pinned_notes`, nâng cấp Khu vườn lớn, Cửa hàng sạp gỗ, trang Kỷ niệm & điều hướng mới | Xong, đã đẩy migration và push lên main; chờ người dùng thử máy thật | 26/12/2026 |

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

| 25/12/2026 | Xóa bài thì giữ 30 ngày trong "Đã xóa gần đây"; bản cũ của bài giữ 30 ngày; mỗi đêm sao lưu sang Google Drive riêng, giữ mọi file | Người dùng chọn, đã ghi vào bản thiết kế phiên bản 6 |
| 25/12/2026 | Nút "Bản cũ" có cả ở trang viết, không chỉ ở trang đọc | Bản nháp không có trang đọc, nếu không có nút này thì không lấy lại được chữ của nháp |
| 25/12/2026 | Nháp bị xóa trắng thì database lấy lại chữ ngay lúc chuyển vào "Đã xóa gần đây", chọn bản dài nhất trong 10 phút xóa cuối | Người dùng có thể xóa làm nhiều lần, bản cuối chỉ còn vài chữ |
| 25/12/2026 | Bỏ nháp hoặc xóa bài khi máy còn chữ chưa lưu thì đưa chữ đó lên Supabase trước, mất mạng thì báo lỗi và giữ nguyên | Để khôi phục có đủ chữ |
| 25/12/2026 | Hai bài của một người không được trùng `draftKey`, chặn ở database | Chắc chắn không có dòng trùng, kể cả khi mở hai tab |
| 25/12/2026 | Khôi phục chỉ ghi vào tài khoản còn mới tinh, một lần ghi hết hoặc không ghi gì | Không đè lên bài đang có |
| 25/12/2026 | Câu trả lời, thư và phản hồi có nháp trong bảng `drafts`, bộ tự lưu riêng ở `draftSaver.js`. Sửa câu trả lời là ghi đè, không có bản cũ | Người dùng chọn, thiết kế phiên bản 7 |
| 25/12/2026 | Mỗi cửa sổ cất bản tạm dưới một tên riêng (`nhap-chu:...`) | Hai cửa sổ không xóa nhầm chữ của nhau |
| 25/12/2026 | Database chặn tạo lại nháp thư có id của thư đã niêm phong | Cửa sổ khác còn mở không để lại một nháp chép y lá thư kín |
| 25/12/2026 | Mở thư: lấy nội dung trước, rồi mới ghi giờ mở. Hết cảnh thì bấm "Đọc thư" | Không có lúc thư đã mở mà không hiện được chữ |
| 25/12/2026 | Nháp quá hạn có thêm nút "Bỏ nháp" ngoài "Chép" và "Chuyển thành bài nhật ký" | Không có nút này thì nháp nằm mãi trên trang |
| 25/12/2026 | Thẻ thư đang niêm phong trên điện thoại là một hàng, từ 768px là hình phong bì (đã thay bằng phong bì kẹp dây ở mọi cỡ, thiết kế phiên bản 8). Tiêu đề trên 70 ký tự thì chữ nhỏ hơn ở trang mở thư | Theo ảnh mẫu, và đủ chỗ cho tiêu đề 200 ký tự |
| 25/12/2026 | Duyệt bản thiết kế phiên bản 8: nền riêng cho Nhật ký, Câu hỏi, Thư (mục 2.7 và mục 4). Lịch viết để giai đoạn 5 | Người dùng duyệt |
| 25/12/2026 | Đồi thứ ba (xanh đậm) và hoa chỉ có ở cảnh mở thư, các trang thư khác có hai đồi | Chữ cuộn qua quả đồi đó chỉ đạt khoảng 4:1, dưới mức 4,5:1 |
| 25/12/2026 | Hòm thư ở trang danh sách cuộn cùng trang, nền trời và đồi đứng yên | Bong bóng vàng chỉ vào hòm thư nên hai thứ phải đi cùng nhau |
| 25/12/2026 | Tiêu đề thư trên 70 ký tự thì phong bì ở cảnh mở cũng nhỏ hơn | Để lá thư trượt lên không che tiêu đề |
| 25/12/2026 | Giấy viết thư tự dài ra theo chữ, ô nhập không cuộn bên trong | Chữ và dòng kẻ luôn khớp nhau, kể cả trên Safari |
| 25/12/2026 | Ngày có bài đúng ngày nhưng không chọn cảm xúc, kèm bài viết bù có cảm xúc: mọc nụ, vẫn cộng chuỗi | Người dùng đồng ý, đã ghi vào mục 2.5 |
| 25/12/2026 | Ngày chưa tới ở trang chủ vẽ vòng viền đứt | Theo bảng mục 2.5, ảnh mẫu vẽ vòng liền |
| 25/12/2026 | Chưa viết gì bao giờ thì trang chủ hiện lời chào mừng thay câu hỏi, có nút "Trả lời câu hỏi" | Theo ảnh mẫu của người mới |
| 25/12/2026 | Số ngày ở hàng giữa của khu vườn và ở ô lịch có miếng nền đậm phía sau | Chữ trắng đặt thẳng lên màu đồi không đủ tương phản 4,5:1 |
| 25/12/2026 | Màn hình thấp hoặc câu hỏi dài thì trang chủ cuộn được, khu vườn giữ chiều cao tối thiểu | Không để chữ và hoa đè lên nhau |
| 25/12/2026 | Phím Tab ở trang chủ không dừng ở từng ngày mà tới nút "Mở Lịch viết". Ở Lịch viết thì từng ngày bấm được bằng bàn phím | Khỏi phải bấm Tab 31 lần |
| 25/12/2026 | Lịch chọn ngày luôn cao bằng 6 hàng | Đổi tháng thì hộp không nhảy, nút mũi tên không chạy khỏi con chuột |
| 25/12/2026 | Chấm trên chuông có viền kem ở cả hai bản | Màu nâu đặt thẳng lên nền tối thì khó thấy |
| 25/12/2026 | Tải về máy: mỗi lần 50 dòng, tiến độ đếm chung mọi mục ("Đã lấy 30 trên 81 mục") | Mạng chậm vẫn kịp 15 giây mỗi lần, thanh tiến độ không chạy lại từ đầu ở mỗi phần |
| 25/12/2026 | Bài có nội dung bị hỏng thì file .html dùng phần chữ thường của bài | Một bài hỏng không làm cả file không tải được |
| 25/12/2026 | Hình bị quả đồi hoặc hình vẽ khác che thì không phản ứng. Ở hòm thư chỉ cái hòm phản ứng, cột gỗ thì không | Chạm vào đâu thì đúng hình nhìn thấy ở đó phản ứng |
| 25/12/2026 | Hình được chọn theo lúc nhấn xuống | Hình đang trôi hoặc lắc vẫn nhận đúng cú chạm |
| 25/12/2026 | Bấm Enter vào một ngày ở Lịch viết cũng chờ 0,6 giây rồi mới mở hộp | Giống khi chạm |
| 25/12/2026 | Mầm mở bằng Ctrl, Shift, Alt hoặc nút chuột giữa thì để trình duyệt tự mở, không chờ hiệu ứng | Mở tab mới vẫn như đường dẫn bình thường |
| 25/12/2026 | Thư kẹp trên dây chỉ đung đưa từ 768px. Hoa trong hộp "vừa nở" sau khi viết không tương tác | Điện thoại không có chuột, hộp "vừa nở" đã có chuyển động riêng |
| 25/12/2026 | Duyệt bản thiết kế phiên bản 11: kéo hình ở nền, hòm thư mở cửa, bỏ chú thích ở Lịch viết | Người dùng duyệt |
| 25/12/2026 | Hoa của từng ngày giữ con trỏ bàn tay bấm, chỉ hình trong nền có bàn tay nắm | Theo bản thử. Bấm để mở hộp là việc chính của hoa này |
| 25/12/2026 | Vệt gió nằm trong nền. Cục mây buổi tối ở Lịch viết màu tím `#7a6590` | Không che chữ, hợp với nền tím |
| 25/12/2026 | Kéo bị ngắt giữa chừng thì hoa về ngay, mây và mặt trời từ từ về | Hoa là bản sao nên phải dọn ngay, mây và mặt trời thì không có gì để sót |
| 25/12/2026 | Hoa đang bay về mà kéo lại thì không kéo được, thả ra cũng không mở hộp | Người dùng đang kéo, không phải bấm |
| 25/12/2026 | Trang viết thư hỏi riêng số thư. Mất mạng đúng lúc đó thì cửa hòm không mở cho tới khi mở lại trang | Không báo sai là trống |
| 25/12/2026 | Ô ngày ở Lịch viết trên laptop, iPad ngang cao thêm tối đa 10px mỗi ô | Bù chỗ của chú thích vừa bỏ |
| 25/12/2026 | Mặt trời, mặt trăng lớn ở tranh đăng nhập từ 1024px: tâm (510, 450), bán kính 160, quầng 221 và 280 | Người dùng duyệt mẫu. Cửa sổ thấp không đè lên chữ |
| 25/12/2026 | Đặt lại mật khẩu bằng lệnh trên máy chủ dự án, gọi Supabase CLI, không dùng `service_role`. Câu SQL đi qua stdin | Mật khẩu tạm không nằm trên dòng lệnh hay trong file |
| 25/12/2026 | Nâng bản thiết kế lên phiên bản 13, vì số 12 đã dùng cho đặt lại mật khẩu và mặt trăng ở trang đăng nhập | Người dùng duyệt |
| 25/12/2026 | Biết lần lưu này làm hôm nay thành đúng ngày bằng cách đếm bài và câu trả lời đúng ngày của hôm nay sau khi lưu: đúng 1 thì phải | Không phải hỏi database trước khi lưu, mất mạng không cản việc lưu |
| 25/12/2026 | Có khách mới thì "Xem khu vườn" mở trang chủ. Không có thì vẫn mở Lịch viết như cũ | Khách chỉ sống ở trang chủ |
| 25/12/2026 | Bó hoa chưa mở: mọi bông hoa dùng chung một hình bóng (bản mẫu giữ hình từng loài) | Loài hoa cũng cho biết cảm xúc |
| 25/12/2026 | Nút "Bó hoa tháng ..." nằm trong thẻ "ngày đã viết" ở Lịch viết. Thẻ ở trang chủ nằm giữa lời chào và câu hỏi | Trên điện thoại, chỗ cạnh nút chuyển tháng là mặt trời. Nằm trong dòng chảy của trang nên không che gì |
| 25/12/2026 | Chữ và nút ở trang chủ nằm trên khách đang bay | Khách không che nút |
| 26/12/2026 | Chạm ra nền khi đang gõ thì con trỏ rời ô, giữ nguyên như vậy | Người dùng đã thử trên máy thật và chọn |
| 26/12/2026 | `test:db` chỉ chạy trên Docker, từ chối địa chỉ khác localhost và 127.0.0.1 | Không cần tài khoản thử trên dự án thật nữa |
| 26/12/2026 | Biển gỗ Lịch viết đặt tâm chính biển và cột gỗ đúng tâm một thanh rào; hai mũi tên đặt `absolute` hai bên | Ẩn hoặc hiện mũi tên không bao giờ làm lệch cột gỗ khỏi thanh rào |
| 26/12/2026 | Dưới 1024px, `header` của Lịch viết giữ `min-h-39` | Đảm bảo mặt trời và chữ "ngày liên tiếp" nằm hẳn phía trên ngọn rào ở 820x1180 và 390x844 |
| 26/12/2026 | Phụ kiện cây cỏ lọc ra khỏi danh sách `spots` loại `ground` của `HomeGarden.jsx` (khi vẫn còn khe khác) | Không đặt chim đậu trùng vị trí cỏ, nấm, sỏi, hoa dại; không sửa `guests.js` |
| 26/12/2026 | Hoa màu kem `#F6EBCF` dùng `--cream-flower-stroke` (`#cdb67e` sáng, `none` tối); màu pha nền trang viết/đọc sáng đổi `#F6EBCF` thành `#D9C48A` | Hoa và nền pha rõ màu trên nền sáng, đúng bản thiết kế phiên bản 14 |

## Kiểm tra phân quyền

- Bật Supabase trong Docker, rồi chạy `npm run test:db`. Không cần `.env.local`, không đụng dự án thật.
- Lệnh tự tạo hai tài khoản thử và một mã sao lưu ngẫu nhiên, xong thì tự xóa. Bị ngắt giữa chừng thì lần chạy sau tự dọn.
- Docker cần còn trống 2 chỗ, vì giới hạn 10 tài khoản cũng áp dụng ở đó. Ngày 26/12/2026 Docker có 8 tài khoản thử cũ, tức là vừa đủ 2 chỗ.
- Chạy lại sau mỗi lần thêm migration, trước khi đẩy lên dự án thật.
- `supabase db advisors` còn 15 cảnh báo về hàm và 2 ghi chú về bảng, đều là cố ý: `signup_open` và `backup_rows` cho người chưa đăng nhập gọi (`backup_rows` phải có mã bí mật), các hàm còn lại cho người đã đăng nhập gọi (chỉ trả về đúng/sai hoặc một ngày, hoặc tự kiểm tra chủ thư, chủ bài), và `app_settings`, `backup_access` không có policy nào để không ai đọc được. Ghi chú "Unused Index" là do database còn mới. Cảnh báo "Leaked Password Protection" (chặn mật khẩu từng bị lộ) cần gói Pro nên bỏ qua.

## Vấn đề còn mở

- Chỗ còn có thể mất chữ ở câu trả lời, thư, phản hồi: trình duyệt chặn lưu trên máy và mất mạng mà vẫn chuyển trang; người dùng tự chọn bỏ một bản, bỏ nháp, hoặc vẫn đăng xuất; xóa bớt chữ rồi dừng quá 2 giây thì bản ngắn ghi đè nháp, vì nháp không có bản cũ; sửa câu trả lời, phản hồi là ghi đè.
- File tải về được gom qua nhiều lần tải. Đang gom mà viết ở máy khác thì phần vừa viết có thể chưa có trong file.
- Bản cũ không ghi lại từng bước: xóa bớt chữ dần dần, mỗi lần chưa tới một nửa, thì trong 10 phút chỉ có một bản được cất.
- Giai đoạn 6: người dùng chưa báo kết quả thử trên iPad và điện thoại thật.
- Hộp nháp so giờ của máy (bản tạm) với giờ của Supabase (nháp đã lưu). Đồng hồ máy sai nhiều phút thì có thể hỏi nhầm nháp không phải mới nhất, nhưng không mất nháp nào.
- Đổi mật khẩu thì Supabase đăng xuất các thiết bị khác. Trang Tài khoản có ghi rõ.
- Lệnh `vercel link` tự tạo `.env.local` chứa token tạm và sửa `.gitignore`. Nếu chạy lại, xóa dòng token đó và trả `.gitignore` về như cũ.

## Thay đổi trên máy Windows

- 25/12/2026: thêm một chứng chỉ gốc "USERTrust ECC Certification Authority" vào kho Root của riêng tài khoản Windows (CurrentUser), người dùng đã đồng ý.
  - SHA1: `D1CBCA5DB2D52A7F693B674DE5F05A1D0C957DF0`
  - Lý do: máy thiếu chứng chỉ này và chính sách tự cập nhật chứng chỉ gốc đang tắt, nên Windows không tin github.com, không cài và không dùng được GitHub CLI.
  - Lệnh gỡ: `certutil -user -delstore Root D1CBCA5DB2D52A7F693B674DE5F05A1D0C957DF0`. Gỡ rồi thì `gh` sẽ lỗi lại.

## Nhật ký thực hiện

Mục mới nhất ở trên cùng. Mỗi mục ghi: ngày, đã làm gì, file chính, đã kiểm tra gì, còn lại gì.

### 27/12/2026: Đổi nội dung câu hỏi số 7 (câu hôm nay, 27/12/2026)

- **Thay đổi:** sửa dòng 7 trong `docs/cau-hoi-365.csv` (giữ nguyên `topic = 'Cảm xúc'`, `level = 'Sâu'`); thêm migration `supabase/migrations/20261227104500_update_question_7.sql` (kiểm tra nếu có câu trả lời cho câu 7 hoặc nháp câu trả lời cho ngày `2026-12-27` thì `raise exception`, còn lại thì `UPDATE text, follow_up where position = 7`). Nay chỉ giữ nguyên câu **1–6**.
- **Kiểm tra:**
  - DB thật trước khi đẩy (đọc 2 lần, gồm ngay trước khi đẩy): `vn_today = 2026-12-27`, `question_start_date = 2026-12-21`, `today_position = 7`, `answers_pos7 = 0`, `drafts_20261227 = 0`.
  - Docker: đã dọn 1 dòng `answers` thử cho câu 7 (chỉ ở Docker), đẩy migration thành công, `npm run test:db` **Tất cả đều ĐẠT**, `npm test` **166/166 ĐẠT**.
  - Sao lưu: `backups/dayseye-2026-12-27_104350.json.gz` và `backups/questions-before-q7-2026-12-27.json`.
  - `--dry-run` đúng 1 migration mới rồi đẩy lên Supabase thật.
  - Sau khi đẩy: `questions` đủ 365 dòng khớp hoàn toàn `docs/cau-hoi-365.csv`, so với bản sao lưu chỉ khác đúng câu 7 (`text`, `follow_up`). Số dòng giữ nguyên: `answers = 3`, `entries = 6`, `letters = 2`, `drafts = 0`.

### 27/12/2026: Sửa lỗi lóe Khu vườn lớn khi mở web và quay về trang chủ

- **Thay đổi:** thêm lớp `garden-view` vào thẻ có `ref={gardenRef}` trong `src/pages/HomePage.jsx` và thêm quy tắc `.home-stage:not([data-view='moving'], [data-view='garden']) .garden-view { visibility: hidden; }` trong `src/index.css`. Giữ nguyên `pageCache.js` và cách dựng sẵn khu vườn lúc máy rảnh.
- **Kiểm tra trên Supabase Docker (`REMOTE_HITS=0`, `requestAnimationFrame` ghi từng khung hình, mở web + từ `/thu`, `/cai-dat`, `/nhat-ky`, `/cau-hoi` về `/`, mỗi trang 5 lần):**
  - Trước khi sửa: `390x844` (CPU 1x: 21/853, 4x: 21/1245), `820x1180` (CPU 1x: 20/864, 4x: 21/1326), `1440x900` (CPU 1x: 20/888, 4x: 21/1559).
  - Sau khi sửa: **0** khung hình lỗi ở cả 3 cỡ, CPU 1x (953/963/981 khung hình) và CPU 4x (1664/1726/1754 khung hình).
  - Mục c (dấu chấm, vuốt dừng ở quãng suối, quay về, mở thẳng `/?xem=vuon`): ĐẠT.
  - Mục d (giả lập lỗi REST 500, `"Khu vườn của bạn"` không đè lên lời chào): ĐẠT.
  - Mục e (bật `prefers-reduced-motion: reduce`, đổi cảnh vẫn chạy): ĐẠT.
- **Lệnh kiểm tra:** `npm run lint` sạch, `npm test` **166/166 ĐẠT**, `npm run build` sạch.

### 27/12/2026: Giai đoạn 12 — Chỉ dẫn trong web và sửa bông hoa ở Cửa hàng

- **Việc 1 (`43f4eac`):** sửa nút `"Khu vườn của tôi"` trong `src/pages/ShopPage.jsx` dùng `FlowerHead` trong `<g transform="translate(0 -46) scale(0.62)">`, bỏ import `FlowerIcon`; chụp và mở xem 10 ảnh 5 cỡ ngày/tối ở `docs/mau-giao-dien/giai-doan-12/anh-that/cua-hang-sau-*.png`.
- **Việc 2 (`e7e02a8`):** migration `supabase/migrations/20261227001000_seen_guides.sql` thêm `profiles.seen_guides text[]` (`null` cho tài khoản cũ, mặc định `{}` cho tài khoản mới, giới hạn `<= 60`, cấp quyền `update (seen_guides)` cho `authenticated`). Thêm mục 16 vào `scripts/check-db.mjs`. `npm run test:db` ĐẠT; `test:restore` ĐẠT 3/3 file (cũ nhất `2026-12-25_130143`, mới nhất `2026-12-26_213357`, file Docker có `seen_guides` `2026-12-27_000545`).
- **Việc 3 (`f0b6bb3`):** thêm `src/lib/guideList.js` (+ 6 unit test), `src/lib/GuideContext.jsx`, `src/components/GuideLayer.jsx`, CSS mục 18 trong `src/index.css`; thêm `seen_guides` vào `AuthContext.jsx`; gắn `data-guide` ở trang chủ, trang viết, hộp hoa nở, khu vườn lớn, Câu hỏi, Thư, Kỷ niệm, menu; thêm dòng `"Xem lại chỉ dẫn"` ở `SettingsPage.jsx`.
- **Việc 4:** kiểm tra trên Docker (`0` request `*.supabase.co`) — phát hiện và sửa 3 lỗi thật (thứ tự khai báo `shownAnimals`/`sceneryKinds` trong `HomePage.jsx`, race `userId !== user.id` khi tài khoản mới vừa đăng nhập và thiếu `onQuit`/`onLater`/`onAction` ở bước 4 trong `GuideContext.jsx`). Chụp và tự xem ảnh hộp chào, bước 1, bước 4, hộp bổ sung 30 ngày ngày/tối, trang Câu hỏi, trang Thư, Xem lại chỉ dẫn.
- **Việc 5:** `npm run lint` sạch, `npm test` **161/161 ĐẠT**, `npm run build` sạch; sao lưu `backups/dayseye-2026-12-27_001724.json.gz`; đẩy migration lên Supabase thật (xác nhận 2/2 tài khoản cũ `seen_guides` đều là `null`, số dòng khớp 100%); push `main` và kiểm tra `https://dayseye.vercel.app/dang-nhap`.
- **Chưa kiểm tra được (giữ `[ ]` ở mục 9):** kiểm tra thủ công hết cả 12 chỉ dẫn chức năng mới trên trình duyệt (đã có unit test `guideList.test.js`), và `backups/tu-drive/` chưa có trên máy.

### 26/12/2026: Kiểm tra cuối sau giai đoạn 11 và sửa 4 lỗi

- **Sao lưu & khôi phục (`be4611b`):**
  - Thêm `scripts/backup/check-restore.mjs`, lệnh `npm run test:restore` trong `package.json`, cập nhật mục 5 `docs/huong-dan-sao-luu.md`. Chỉ chạy khi địa chỉ Supabase là `localhost`/`127.0.0.1`, không in email hay nội dung nhật ký.
  - 6/6 file thật trong `backups/` (`dayseye-2026-12-25_130143`, `dayseye-before-8a-2026-12-26_114753`, `dayseye-2026-12-26_132650`, `dayseye-2026-12-26_163609`, `dayseye-2026-12-26_183635`, `dayseye-2026-12-26_213357`) đều **ĐẠT đủ 7 bước**, khớp từng dòng từng cột.
  - File lớn từ dữ liệu giả (4 profiles, 1.349 `entries`, 1.060 `answers`, 267 `seed_log`, 22 `characters`, 3 `garden_items`, 21 `moods`, 3 `letters`/`letter_contents`/`drafts`, đủ ký tự đặc biệt/emoji/`avatar_photo`/màu hiếm/`spot` object & array/`pinned_notes`): **ĐẠT đủ 7 bước**.
  - File cắt bớt dòng và file có dòng sai: đều báo lỗi (`exit=1`), DB không đổi.
  - Thư mục `backups/tu-drive/` chưa tồn tại -> ghi nhận chưa kiểm tra được.
- **Sửa 4 lỗi (`f88c335`):**
  1. iPad dọc (`src/lib/panorama.js`, `src/lib/panorama.test.js`): thêm mức `768..1023px` `{ left: 0.36, right: 0.15 }`, test theo `--garden-height` ở 4 cỡ (`768x1024`, `810x1080`, `820x1180`, `834x1194`). Ảnh trước/sau ở `docs/mau-giao-dien/kiem-tra-cuoi/suoi-820x1180-{truoc,sau}-{day,night}.png`.
  2. Thỏ đi vòng ao (`src/lib/bigGarden.js`, `src/lib/bigGardenMotion.js`, `src/lib/bigGarden.test.js`): thêm `segmentHitsPond` & `getRabbitPath`, dùng trong `moveActor` cho mọi lần thỏ di chuyển, test lưới ghế hợp lệ × `rabbitAt` ở 5 cỡ.
  3. Cảnh bướm và ong (`src/lib/bigGardenMotion.js`, `src/lib/pairScenes.js`): giữ `data-flying` suốt lúc bay vòng qua `actor.scr?.flying` (không bật khi bướm đậu trên vỏ ốc sên); đợi đủ cả 2 con kết thúc mới hiện tim, đặt `active = null`, thả và cho cả hai bay đi.
  4. Giỏ táo sát mép phải (`src/lib/bigGarden.js`, `src/lib/bigGardenMotion.js`, `src/lib/bigGarden.test.js`): thêm `getAppleRollTarget` lăn vào trong khi thiếu chỗ và không rơi xuống nước.
- **Kiểm tra:** `npm run lint` sạch, `npm test` **155/155 ĐẠT**, `npm run build` sạch, `npm run test:db` **Tất cả đều ĐẠT**; 7 mục trên trình duyệt nối Docker (`0` request `*.supabase.co`) đạt hết, gồm kéo đủ 8/8 cảnh vật (7 món ban đêm + cầu vồng ban ngày 10:00), cảnh cặp ban ngày `maxFlying=2`.
- **Chưa kiểm tra được (giữ `[ ]` ở mục 9):** `backups/tu-drive/`, 3 dòng cần thiết bị thật (icon màn hình chính, kéo phụ kiện Ao sen và kéo cảnh vật bằng ngón tay).

### 26/12/2026: Lướt nhanh và con suối (Thiết kế phiên bản 24)

- Đã áp patch `docs/mau-giao-dien/giai-doan-11/luot-nhanh.patch` sạch sẽ (không đổi database, không thêm thư viện, không đổi các con số tốc độ trong `panoramaInput.js`):
  - File mới: `src/lib/streamPlay.js` (nước gợn khi chạm/rê chuột, cá nhảy khi chạm, hình tạm tự xóa).
  - File đã sửa: `src/lib/panoramaInput.js` (giữ tay chỉ đi theo tay; lướt nhanh rồi thả mới sang hẳn; lướt chậm hoặc dừng 0,3s rồi thả dừng được ở suối; hỗ trợ bàn di chuột), `src/lib/usePanorama.js` (`data-gliding` tạm dừng dòng chảy khi tự trôi nhanh), `src/lib/panorama.js` (bờ bên khu vườn ngắn hơn, `bushLeft` tự ẩn trên màn hình hẹp để không che `sproutFront`), `src/components/PanoramaHills.jsx` (gắn `attachStreamPlay`, `stream-clip`, `data-ripples`, `data-fish`), `src/components/BigGardenArt.jsx` (cắt cầu vồng theo `#above-hill`, bỏ dòng nhắc `"Lướt ngang để xem hết khu vườn"`, giữ thanh `.garden-thumb`), `src/index.css` (dòng chảy liên tục ở quãng giữa, `.stream-water` nhận chạm, cầu vồng mờ dần `300ms`).
- Đã thêm test vào `src/lib/panorama.test.js`: bụi hoa bên trái (`bushLeft`) hoặc có `scale === 0`, hoặc không chạm cây non `sproutFront` ở cả 3 cỡ (`390x844`, `820x1180`, `1536x695`).
- Đã kiểm tra:
  - `npm run lint` sạch, `npm test` **152/152 ĐẠT**, `npm run build` sạch.
  - Trình duyệt trên Docker (`http://localhost:5173`, `remoteHits: 0`, `consoleErrors: 0`, `pageErrors: 0`):
    - `390x844` & `820x1180` (giả lập ngón tay): đạt đủ 4 trường hợp (giữ tay không sang, lướt nhanh thả sang cả 2 chiều, lướt chậm dừng ở suối, lướt nhanh dừng 0,3s rồi thả không sang).
    - `1536x695` (`thu230@example.com`): kéo chuột ở trời trống đạt đủ 4 trường hợp; bàn di chuột, phím mũi tên, 2 dấu chấm hoạt động đúng.
    - Suối: giữ chuột vào nước `currentTime` tăng (`1049.9` → `1299.9`, không về 0); chạm suối có 2 gợn nước và cá nhảy (`playState: running`); sau 3 giây `[data-ripples]` trống (`0`).
    - Cầu vồng: `opacity` giảm `1` → `0.26` → `0` khi rời khu vườn, nằm trong `clipPath="url(#above-hill)"`.
    - Phiên mới (`sessionStorage.clear()`) ở `390x844` và `820x1180`: không hiện dòng `"Lướt ngang để xem hết khu vườn"`; `.garden-thumb` hiện ở Khu vườn, chạy theo `scrollLeft`, ẩn ở Tháng này.
    - `prefers-reduced-motion: reduce`: đổi cảnh ngay lập tức.
  - Đã chụp và mở xem 7 ảnh trong `docs/mau-giao-dien/giai-doan-11/anh-that/`: `suoi-390x844-day.png`, `suoi-390x844-night.png`, `suoi-820x1180-day.png`, `suoi-820x1180-night.png`, `suoi-1536x695-day.png`, `suoi-1536x695-night.png`, `site-12days-1536x695-day.png`.
- Chưa kiểm tra được (giữ `[ ]` ở mục 9): dòng "Quay giữa..." trên điện thoại, iPad, laptop thật của chủ dự án.

### 26/12/2026: Sửa 6 lỗi nhỏ + tách component sau Giai đoạn 11

- Đã sửa đủ 7 việc (không đổi database, không thêm migration, không thêm thư viện, không sửa `entrySaver.js`/`draftSaver.js`):
  1. `ShopPage.jsx`: đổi `rounded-b-[50%/26px]` sang `style={{ borderBottomLeftRadius: '50% 26px', borderBottomRightRadius: '50% 26px' }}`, giữ bo góc trên ở hai đầu. Kiểm tra CSS `bl: '50% 26px', br: '50% 26px'` và chụp lại 3 cỡ (`1536x695`, `820x1180`, `390x844`).
  2. `MemoriesBadgeContext.jsx`: gọi `refresh()` ở `BloomDialogs.jsx`, `QuestionPage.jsx`, `EntryPage.jsx`, `TrashPage.jsx` (`onChanged`), `MemoriesPage.jsx`. Kiểm tra tài khoản 29→30 ngày: menu đổi ngay từ `Kỷ niệm 29/30` sang `Kỷ niệm` không cần tải lại trang.
  3. `MemoriesPage.jsx`: đổi `<main>` sang `overflow-clip`, mặt bàn gỗ `h-[1600px]` bị cắt gọn. Ở `1536x695`, chưa ghim gì `scrollH = 695 === innerH = 695`.
  4. `MemoriesPage.jsx` + `MemoryPaperDialog.jsx` + `AuthContext.jsx`: **phát hiện và sửa thêm lỗi `AuthContext.jsx` thiếu `pinned_notes` trong `PROFILE_COLUMNS`** (nên khi tải lại trang ghim cũ bị mất khi ghim mới). Đưa cảnh báo đủ 12 ghim vào bên trong `<dialog>`; khi đủ 12 nhưng có bài đã xóa thì tự bỏ 1 tờ cũ nhất không còn hiện để nhường chỗ (chỉ bỏ khi `pinsStatus === 'ready'`). Kiểm tra thật: 11+1 đã xóa -> tự thay còn đúng 12; 12 đều hiện -> hiện cảnh báo `"Đã ghim đủ 12 tờ. Bỏ ghim bớt rồi ghim thêm nhé."` ngay bên trong hộp.
  5. `SceneryArt.jsx`: thêm `<rect fill="transparent">` phủ hết hình cho `bench`, `lantern` (`x="-10" width="40"`, đo thật ở `1536x695` = `34x56px >= 32px`), `pinwheel`, `mailbox`. Bấm thử vùng chạm đèn lồng đổi màu `#ffdf85` → `#fff1cf`.
  6. `sceneryLayout.js` + `sceneryLayout.test.js`: nới vùng cấm ao `okAt` ra `(258*k, 112*k)` (tránh viền đá và bụi lau); thêm 2 test (điểm sát viền đá/bụi lau bị chặn; cả 8 vị trí mặc định hợp lệ ở 7 cỡ màn hình).
  7. Tách `MemoriesJar.jsx` và `MemoryPaperDialog.jsx` ra `src/components/`. `MemoriesPage.jsx` còn khoảng 340 dòng.
- Kiểm tra khôi phục file cũ trên Docker: đã chạy `npm run restore -- backups/dayseye-2026-12-26_164149.json.gz` (tạo trước giai đoạn 11, chỉ vào Docker). Lệnh chạy qua `restore.sql` không lỗi schema; cả 2 email trong file chưa có tài khoản trống trên Docker nên không ghi đè dữ liệu (`chưa đăng ký lại`).
- `npm run lint` sạch, `npm test` **146/146 ĐẠT**, `npm run build` sạch.

### 26/12/2026: Giai đoạn 11 (Chặng 1 → Chặng 6, gồm sửa lỗi 9B/10)

- Chặng 1 (`caadfff`): sửa `BloomDialogs.jsx` (import `CHARACTER_BY_KIND` + thêm `pendingRareUnlocks` cho StrictMode trong `characters.js`), `QuestionPage.jsx` (chuyển `useSeeds`/`useScenery` vào `QuestionOfDay`), cảnh cặp (`pairScenes.js`, `bigGardenMotion.js`), màu cột đèn lồng (`SceneryArt.jsx`, `index.css`), laptop màn hình thấp (`bigGarden.js`, `BigGarden.jsx`), ốc sên bỏ viền nâu (`Guest.jsx`), gỡ `LookbackCard.jsx`, bỏ `SidebarPlant`, thêm ESLint (`no-undef`, `react/jsx-no-undef`). Backup `backups/dayseye-2026-12-26_181039.json.gz`, đã push `main`.
- Chặng 2 (`2bc4dd5`): migration `20261226181500_scenery_spot_and_pinned_notes.sql` thêm `characters.spot` (<=400 ký tự) và `profiles.pinned_notes` (<=12 phần tử); bổ sung kiểm tra trong `scripts/check-db.mjs`; `db reset` Docker + `npm run test:db` **Tất cả đều ĐẠT**.
- Chặng 3 (`0dddce8`): bầu trời tương tác ở Khu vườn lớn (`sun`, `cloud`, `star`, `shooting-star`), bỏ nhãn chữ "Nhà kính" & "Ao sen", đồng bộ đèn nhà kính (`greenhouseLamp.js`), xích đu 2 đầu dây đứng yên (`swingArt`/`swingTo`), bụi cỏ ra côn trùng nghỉ 5s, kéo cảnh vật (`sceneryLayout.js` + 5 unit test) không khởi tạo lại `motion`, hộp "Khu vườn của tôi" 2 tab + nút đặt lại + nối `onOpenMine` từ `SceneryContext.jsx`.
- Chặng 4 (`014f625`): làm lại `ShopPage.jsx` dạng sạp gỗ theo bản mẫu (ngày/tối), bỏ nút "Về khu vườn", biển chính giữa mái hiên (đo lệch tâm `0px` ở cả 7 cỡ), khóa "Đồ cho ao sen" khi `< 30` ngày.
- Chặng 5 (`9554ffc`): trang Kỷ niệm `/ky-niem` (`MemoriesPage.jsx`, `memoryMath.js`, `memories.js`, `memories.test.js`, `MemoriesBadgeContext.jsx`), phân trang lô 1.000 dòng, ghim tối đa 12, `getLookbackEntries`, cập nhật `Sidebar`, `BottomNav` (Kỷ niệm thay Lịch trên điện thoại), `AccountMenu` (Lịch viết & Cửa hàng trên mobile), `Icon`.
- Chặng 6: `npm run lint` sạch, `npm test` **144/144 ĐẠT**, `npm run build` sạch, `npm run test:db` **Tất cả đều ĐẠT**; chụp và mở xem ảnh thực tế tại `docs/mau-giao-dien/giai-doan-11/anh-that/` (sửa bố cục `820x1180` ở `ShopPage.jsx` và chiều cao bàn gỗ ở `MemoriesPage.jsx`); FPS CPU 4x sau 3s: `1440x900 = 59 fps`, `390x844 = 53 fps`. Backup `backups/dayseye-2026-12-26_183635.json.gz`, đẩy migration lên Supabase thật (số dòng mọi bảng khớp 100%, `db advisors` không có cảnh báo mới ngoài các cảnh báo cố ý).
- Còn lại: các mục đánh `[ ]` ở mục 9 (thử kéo/ghim đồng thời 2 máy thật, seed thực tế >1.000 bài trên DB, thử `npm run restore` với file cũ sau migration 11, chụp khung hình động xích đu có chim đậu).

### 26/12/2026: Việc đêm — Giai đoạn 9, phần B và Giai đoạn 10

- Đã hoàn thành từ Chặng 0 đến Chặng 8:
  - Chặng 0 (`8ff487c`): tính chiều rộng và tỉ lệ hình Khu vườn lớn theo `groundHeight` (`bigGarden.js`, `BigGarden.jsx`). Biển "Nhà kính >" và hoa trên nóc hết bị hàng nút che ở `390x844` và `360x640`.
  - Chặng 1 (`f1e6f49`): migration `20261226160000_scenery_and_rare_colors.sql` thay 8 loại cũ bằng 8 cảnh vật, thêm `rare_unlocked_at` / `uses_rare`, thêm RPC `unlock_rare`; bổ sung mục 15 trong `scripts/check-db.mjs`; kiểm tra khôi phục file mới và cũ trên Docker đều khớp từng dòng.
  - Chặng 2 (`0239517`): trang `/cua-hang` (`ShopPage.jsx`), `SeedsContext.jsx`, tách `shopActions.js`, `gardenInventory.js`, hộp `"Khu vườn của tôi"` (`CharactersDialog.jsx`) với nút `−` / `+` và bán lại nửa giá; đổi `BigGardenArt`/`bigGardenMotion`/`GardenGuests` sang mã riêng từng con (`instanceId`); giới hạn điểm đứng thỏ không băng qua ao.
  - Chặng 3 (`72a0844`): 8 cảnh vật (`scenery.js`, `sceneryApi.js`, `SceneryArt.jsx`, `ScenerySection.jsx`, `SceneryUnlockDialog.jsx`, `SceneryContext.jsx`), bộ đếm chạm hoa/táo (`tapCounter.js`, `tapMath.js`); ẩn sạch tên/điều kiện/tiến độ món bí mật.
  - Chặng 4 (`0e31d27`): sửa nền xanh cỏ cho khung con vật (để thấy rõ Thỏ trắng), dời khinh khí cầu trên mobile, đổi class `.pinwheel-spin` -> `.pw-spin` (`LEAK_CHECK: found []`); sao lưu `backups/dayseye-2026-12-26_163609.json.gz`, đẩy migration lên Supabase thật (số dòng 7 bảng khớp 100%), push `main`.
  - Chặng 5 (`496dbbd`): màu hiếm cho 5 loài vật (`rareColors.js`, `Guest.jsx`, `useCharacters.js`, `BloomDialogs.jsx`, `CalendarMilestones.jsx`, `GreenhousePage.jsx`/`GreenhouseArt.jsx`, `CharactersDialog.jsx`).
  - Chặng 6 (`0166f48`): thẻ `"Nhìn lại ngày này"` (`LookbackCard.jsx`, `getLookbackDays` trong `dates.js` kèm test ngày 31/29-2/tháng 1, `getLookbackEntry` trong `entries.js`). Đã thu gọn thẻ để `1520x686` giữ nguyên `scrollHeight = 686`.
  - Chặng 7 (`0c4261f`): 4 cảnh cặp (`pairScenes.js`) gắn vào `bigGardenMotion.js`.
  - Chặng 8: `npm test` **135/135 ĐẠT**, `npm run build` sạch, `npm run test:db` **Tất cả đều ĐẠT**, sao lưu `backups/dayseye-2026-12-26_164149.json.gz`, remote DB up to date; chụp và mở xem ảnh thực tế tại `docs/mau-giao-dien/giai-doan-10/anh-that/`.
- Còn lại: thử chạm hoa đồng thời hai thiết bị thật và chờ đủ 60–120s xem trọn 4 cảnh cặp trên máy thật. Docker + `http://localhost:5173` đang chạy với tài khoản thử 230 ngày.

### 26/12/2026: Giai đoạn 9, phần A (sửa 7 lỗi + 3 chỉnh nhỏ)

- Đã sửa đủ 7 lỗi và 3 chỉnh nhỏ (không thêm migration, không làm phần B, không sửa `entrySaver.js`/`draftSaver.js`):
  1. `PondPage.jsx` / `PondShop.jsx`: chuyển `pendingBuyIds` lên `PondPage`; lỗi mạng thì giữ mã và gọi `openPond()` để kiểm tra (đã có món thì báo thành công và bỏ mã); lỗi từ database thì hiện đúng lý do và bỏ mã.
  2. `pondMotion.js`: lưu `x` sau khi đồ trượt dừng hẳn (`pendingSave`), tự lưu khi ẩn tab/rời trang/đổi cỡ (`flushAllPending`), `syncItems` không giật món đang giữ/đang trượt về chỗ cũ.
  3. `PondPage.jsx` / `PondShop.jsx`: `sell_item` không lỗi thì luôn bỏ món khỏi danh sách và đóng hộp hỏi (kể cả khi `sold = false`).
  4. `pondMotion.js`: `syncItems` chỉ thêm/xóa phần tử DOM của món đổi, giữ nguyên DOM còn lại để bấm mũi tên liên tiếp không mất focus.
  5. `HomePage.jsx`: chờ `charactersState.status !== 'loading'` mới gọi `collectSeeds()` lần đầu; dùng `mountedRef` để không làm mất dòng báo hạt cho bài cũ khi `unlockedCount` đổi.
  6. `BigGarden.jsx` / `bigGarden.js` / `BigGardenArt.jsx`: điện thoại trừ `bottomInset = 148` khi tính bố cục (cỏ và lối đi vẫn kéo xuống tận đáy `height`), mọi con vật và cầu gỗ nằm trọn trên menu dưới, 2 dấu chấm và thanh chỉ đoạn.
  7. `BigGardenArt.jsx` / `HomePage.jsx`: đưa dòng `"Lướt ngang để xem hết khu vườn"` và dòng báo hạt cho bài cũ xuống phía dưới trên cả điện thoại và iPad dọc, tách tầng không chồng nhau.
  - Chỉnh nhỏ: đổi `"Cá chép koi"` → `"Cá chép"`; dùng `--pond-card` (`#3A4D68` bản tối) cho thẻ món và thanh tab; thêm `overflow-hidden` cho `<aside>` bảng `"Đồ của ao"`.
- Đã kiểm tra: `npm test` **121/121 ĐẠT**, `npm run build` sạch, `npm run test:db` **TẤT CẢ ĐẠT**; tái hiện trước và kiểm tra lại cả 7 lỗi bằng Chromium CDP nối Docker; kiểm tra `"Giảm chuyển động"` ở `/ao-sen` (đã đánh dấu `[x]` ở mục 9, dòng kéo phụ kiện trên thiết bị thật vẫn để trống); giả lập đồng hồ **20:00 giờ Hà Nội** để các con vật ngủ thật; đã mở xem lại 6 ảnh mới trong `docs/mau-giao-dien/giai-doan-9/anh-that/`.
- Còn lại: bản thử Docker + `http://localhost:5173` đang chạy với tài khoản thử 130 ngày viết và 200 hạt.

### 26/12/2026: Giai đoạn 9, phần A

- Đã làm:
  - Việc 0 (commit riêng `86b5baf`): xóa mật khẩu tài khoản thử Docker khỏi `process.md`; sửa `GreenhousePage.jsx` và `GreenhouseArt.jsx` để luôn tải `vaseMonth` (kể cả năm khác) và hiện nút `"Thử lại"` trên bàn gỗ khi tải lỗi.
  - Việc 1 (database, một migration mới `supabase/migrations/20261226140000_seeds_shop_and_pond.sql`, gồm cả phần B sẽ dùng): bảng `shop_items` (ghi sẵn 5 nhân vật + 12 món ao), `seed_log`, `garden_items` có RLS/GRANT; mở rộng `characters` thêm 8 loại đặc biệt; thêm `flower_taps`, `apple_drops` vào `profiles` (cho phép NULL, không cấp update trực tiếp); 7 hàm RPC (`collect_seeds`, `buy_item`, `sell_item`, `open_pond`, `update_item`, `get_special_progress`, `add_taps`) đặt `search_path = ''`, kiểm tra `auth.uid()`, khóa dòng `profiles` trước khi đổi hạt/đồ; cập nhật `backup_rows`; **không gắn trigger nào vào `entries` và `answers`**. Cập nhật sao lưu/khôi phục (`Code.gs`, `download.mjs`, `restore.mjs`, `restore.sql`, `Code.test.mjs`) và `scripts/check-db.mjs`.
  - Việc 2 (hạt giống): `src/lib/seedMath.js`, `src/lib/seeds.js`, `src/lib/seeds.test.js`, `src/components/SeedIcon.jsx`; cập nhật `BloomDialogs.jsx` (chạy `unlockCharacters` xong mới gọi `collectSeeds`, khung vàng `+5`/`+10` gộp chung, chống StrictMode), `QuestionPage.jsx`/`TextForm.jsx` (dòng `"+3 hạt giống"` khi trả lời mà không có hộp), `HomePage.jsx`/`BigGarden.jsx` (hiện số hạt trên khu vườn lớn, `"–"` khi chưa tải, chưa có nút Cửa hàng).
  - Việc 3 (ao sen `/ao-sen`): `src/lib/pondCatalog.js`, `src/lib/pondItems.js`, `src/lib/pondItems.test.js`, `src/components/PondItemArt.jsx`, `src/lib/pondMotion.js` (có `destroy()`, `touch-action: none`, lưu `x` sau khi thả tay, hỗ trợ bàn phím), `src/components/PondShop.jsx` (2 tab Mua / Của tôi, UUID cố định khi mất mạng lúc mua), `src/pages/PondPage.jsx`, CSS mục 16 trong `src/index.css`; thêm lại `role`/`tabIndex`/`aria-label`/nhãn `"Ao sen"` và bỏ gợn sóng ở khu vườn lớn.
  - Việc 4 (khu vườn lớn lướt ngang): `getBigGardenWorldWidth` và bỏ bố cục riêng điện thoại trong `src/lib/bigGarden.js`, cập nhật `bigGarden.test.js`, `useSwipeView.js` (chỉ vuốt từ sát mép trái mới về `"Tháng này"`), `BigGardenArt.jsx` (khung cuộn ngang gốc, thanh chỉ báo dùng `thumbRef` để mượt 60 fps, gợi ý 2s nằm trên 2 dấu chấm, nhớ `scrollLeft`, kéo nền chuột), `bigGardenMotion.js` (chặn cuộn khi kéo xích đu).
- Đã kiểm tra:
  - `npm test`: **121/121 ĐẠT**. `npm run build`: sạch.
  - Supabase Docker: `db reset` + `npm run test:db` **TẤT CẢ ĐẠT** (gồm gọi trùng mã mua, 2 lệnh mua song song chỉ đủ hạt cho 1 món -> đúng 1 thành công, hạt = 0; bán nửa giá làm tròn xuống; không bán được cá vàng tặng; B không đụng đồ A; giới hạn 14 con vật; `add_taps`/`get_special_progress`).
  - Sao lưu & khôi phục trên Docker: file mới (xóa dòng tự sinh trước khi ghi, khớp 100% `seed_log` và `garden_items`) và file cũ (thiếu 2 bảng + 2 cột mới) đều **ĐẠT**.
  - Trình duyệt Chromium nối Docker (`remoteHits: 0`): kiểm tra 29 ngày chưa vào được ao sen; mất mạng lúc mua bấm lại gửi đúng cùng UUID; `collect_seeds` lỗi 500 khi vừa viết xong bài thì bài vẫn lưu và hộp báo vẫn mở; Nhà kính lỗi kệ Tháng 10 + bó hoa trên bàn năm 2025 hiện đủ 2 nút `"Thử lại"`, bấm thì tải lại bó hoa; nhớ `scrollLeft = 320` khi vào Ao sen quay lại; bản ngày và tối ở 5 cỡ. Chụp và mở xem ảnh tại `docs/mau-giao-dien/giai-doan-9/anh-that/`.
  - FPS (CPU chậm 4x): Ao sen 14 con vật + 12 phụ kiện **38 fps**; Khu vườn lớn đang lướt ở `390x844` **60 fps**.
- Supabase thật: đã sao lưu (`backups/dayseye-2026-12-26_132650.json.gz`), `db push --remote --dry-run` đúng 1 migration mới, đẩy thật thành công, số dòng 10 bảng cũ trước/sau khớp hoàn toàn (`shop_items` = 17, `seed_log` = 0, `garden_items` = 0), `db advisors` không có cảnh báo bất ngờ ngoài các cảnh báo cố ý của hàm `SECURITY DEFINER` và `auth_leaked_password_protection`.
- Chưa thử thật trên thiết bị: kéo phụ kiện bằng ngón tay trên Safari iPad/iPhone thật, và bật "Giảm chuyển động" của hệ điều hành (để trống 2 dòng này ở mục 9).
- Còn lại: người dùng dán lại `scripts/backup/Code.gs` vào Google Apps Script; thử trên máy thật trước khi làm phần B.

### 26/12/2026: Giai đoạn 8, phần B (sửa 9 lỗi sau kiểm tra)

- Đã sửa đủ 9 mục:
  1. Giữ nguyên vị trí con vật khi `HomePage` vẽ lại hoặc mở/đóng hộp nhân vật (`useMemo` cho `shownCharacters`, `kindsKey` trong `BigGarden`/`BigGardenArt`, chỉ `setSize` khi kích thước đổi, xóa sạch `data-fx` trong `destroy()`).
  2. `useSwipeView.js`: cho phép vuốt ngang từ `.day-button`, mây, mặt trời, khoảng trống; chặn mở hộp của ngày sau khi vuốt; không chuyển cảnh khi đang kéo (`data-dragging`).
  3. `newGuests` chỉ bay vào một lần, dọn về `[]` khi rời cảnh hoặc sau 2,6 giây.
  4. `bigGardenMotion.js`: thêm `pickFreePoint` để hai con không đậu chồng lên nhau (bướm và ong tách riêng).
  5. Thêm cỏ, nấm, sỏi, hoa dại từ 0 ngày (dùng lại `GardenProps.jsx`, đứng yên, không nhận chạm, tránh ao sen và lối đi).
  6. Vòng nét đứt chỉ hiện cho món sắp có (đủ 5 mốc 14, 30, 60, 120, 365), chữ `{days} ngày` nằm trên miếng nền màu thẻ đọc rõ ở cả 4 cảnh.
  7. Điện thoại: 2 dấu chấm nằm trên viên thuốc nền thẻ rõ nét; dời ao sen (`0.69*H`) và vùng ốc sên (`0.58*H`) lên trên để không chồng lên cầu gỗ và dấu chấm.
  8. Ao sen: bỏ `role`, `tabIndex`, `aria-label` (để dành giai đoạn 9).
  9. Nhà kính: bàn gỗ đậm hơn và có viền (`--gh-table`, `--gh-table-edge`) nổi rõ khỏi sàn trên điện thoại; tiêu đề `"Nhà kính"` và dòng phụ đặt trên miếng nền màu thẻ (1 dòng gọn trên điện thoại); dời điểm đậu của chim trên nhà kính để không che nhãn `"Nhà kính >"`.
- Đã kiểm tra: `npm test` 114/114 ĐẠT; `npm run build` sạch; kiểm tra trực tiếp trên `http://localhost:5173` nối Docker với các mốc `0, 13, 30, 60, 120, 365` ngày, mở/đóng hộp nhân vật không reset vị trí, cảm ứng giả lập ở `390x844` và `820x1180` (vuốt ngang từ hoa chuyển cảnh và không mở hộp), bật "Giảm chuyển động" vẫn vào được `/nha-kinh`, cảnh trưa và hoàng hôn; đã chụp và mở xem 7 ảnh trong `docs/mau-giao-dien/giai-doan-8/anh-that/`.
- Còn lại: để bản thử Docker + `http://localhost:5173` chạy tiếp với tài khoản 365 ngày (`thu365@example.com`).

### 26/12/2026: Giai đoạn 8, phần B

- Đã làm:
  - Việc 0 (commit `bd19715`): giảm vòng lặp ốc sên xuống ~10 lần/giây bằng `setTimeout`, làm đậm/viền thân ốc sên, đổi nền vòng tròn khách đã mở ở Lịch viết sang xanh cỏ nhạt (`--milestone-bg`).
  - Việc 1: Khu vườn lớn (`/?xem=vuon`) với các mốc 14 (bụi hoa), 30 (ao sen), 60 (nhà kính), 120 (cây lớn + xích đu), 365 (cối xay gió); màu đủ 4 cảnh; chuyển cảnh bằng nút "Tháng này / Khu vườn", 2 dấu chấm trên điện thoại và vuốt ngang cảm ứng (chặn khi cuộn dọc, kéo xích đu hoặc kéo hoa); 5 nhân vật dùng lại `Guest.jsx` (chim đậu xích đu, thỏ ăn táo hiện trái tim, bướm bay đi khi rung bụi, ốc sên rụt vỏ, không con nào đứng trên mặt nước).
  - Việc 2: Nhà kính (`/nha-kinh`, ngoài Layout), mở từ 60 ngày, 12 ô kệ (tháng này một màu xám không lộ cảm xúc, tháng trống có chậu đất, tháng lỗi có nút Thử lại), bó hoa nhỏ tối đa 14 cành không vẽ mặt, nút "Đặt lên bàn" trong `BouquetDialog` lưu vào `profiles.table_bouquet`, đèn treo bật/tắt, bình tưới, bướm bay, chuyển năm chỉ hiện năm có bài.
  - Không làm bên trong ao sen/hạt giống/cửa hàng, không thêm migration, không sửa `entrySaver.js`/`draftSaver.js`, không thêm thư viện.
- Đã kiểm tra: `npm test` 114/114 ĐẠT; `npm run build` sạch. Trên Docker + Chromium (2 tài khoản: 14 ngày và 365 ngày trải 2 năm 2025–2026, bỏ trống tháng 4/2026): kiểm tra 5 cỡ + `1520x686` (câu hỏi dài nhất + nút thư + nút chuyển cảnh: `scrollHeight = 686`, tên 50 ký tự không bị đè), 4 cảnh, cảm ứng giả lập (vuốt dọc giữ nguyên, vuốt ngang đổi cảnh), 2 tab cùng mở khóa trả về `[0, 1]`, "Đặt lên bàn" bấm chuột thật lưu DB `table_bouquet = '2026-10'`, `aria-label` tháng này là `"Bó hoa Tháng 12, đang gom"`. FPS (CPU 4x chậm): Khu vườn 365 ngày **60 fps**, Nhà kính 12 bó **44 fps**. Chụp và mở xem 8 ảnh tại `docs/mau-giao-dien/giai-doan-8/anh-that/`.
- Còn lại: để bản thử Docker + `http://localhost:5173` chạy cho người dùng tự thử; chờ người dùng bảo "tắt bản thử".

### 26/12/2026: Giai đoạn 8, phần A

- Đã làm: tưới cây (khôi phục chuỗi tối đa 2 ngày/tháng trong 3 ngày sau ngày bị lỡ), thanh mốc chuỗi ở trang chủ, phần "Khách của khu vườn" ở Lịch viết (mốc 3, 7, 14, 30, 60), 5 nhân vật (thêm ốc sên và thỏ), hộp "Nhân vật của tôi" và dòng mở trong Cài đặt. Không làm phần B, không sửa `entrySaver.js` hay `draftSaver.js`, không thêm thư viện.
- Migration: `supabase/migrations/20261226120000_watering_and_characters.sql` (cập nhật `get_written_days` thêm `late`, bảng `characters` có RLS/quyền đúng mục 6, thêm `show_characters` và `table_bouquet` vào `profiles`, thêm `characters` vào `backup_rows`).
- File chính: `scripts/backup/{Code.gs,Code.test.mjs,download.mjs,restore.mjs,restore.sql}`, `scripts/check-db.mjs`; `src/lib/{garden.js,characterList.js,characters.js,useCharacters.js,useGarden.js,AuthContext.jsx,guests.js,guestFlight.js}`; `src/components/{Guest.jsx,GardenGuests.jsx,DayPlant.jsx,HomeGarden.jsx,CalendarGrid.jsx,DayDialog.jsx,BloomDialogs.jsx,MilestoneBar.jsx,CharactersDialog.jsx,CalendarMilestones.jsx,HomeQuestion.jsx,Dialog.jsx}`; `src/pages/{HomePage.jsx,CalendarPage.jsx,SettingsPage.jsx}`.
- Đã kiểm tra: `npm test` 110/110 ĐẠT; `npm run build` sạch; Supabase Docker `db reset` + `npm run test:db` TẤT CẢ ĐẠT; khôi phục file mới (có `characters` + tự sinh trùng) và file cũ (chưa có `characters`/cột mới) đều thành công. Trên Chromium nối Docker: 6 ảnh lưu tại `docs/mau-giao-dien/giai-doan-8/anh-that/`, kiểm tra 5 cỡ chuẩn + `1520x686` (câu hỏi dài nhất 119 ký tự + nút thư + thanh mốc: `scrollHeight = 686`), sáng và tối thật (đủ 5 con ngủ + 15 đom đóm), điện thoại đúng 3 con, hộp nhân vật không lộ tên `Thỏ` khi chưa mở, tắt Bướm lưu thẳng DB `is_shown = false`.
- Supabase thật: sao lưu trước khi đẩy (`backups/dayseye-before-8a-2026-12-26_114753.json.gz`), `db push --remote --dry-run` đúng 1 migration mới, đẩy thật thành công, số dòng 9 bảng cũ trước và sau khớp hoàn toàn, `db advisors` không có cảnh báo mới.
- Đánh dấu 11/12 dòng mục 9 (còn lại dòng kiểm tra mở hai tab khi đạt mốc mới để người dùng/kiểm tra thực tế xác nhận — logic đã dùng `upsert ignoreDuplicates` + `pendingUnlocks` Map ở `characters.js`).
- Còn lại: người dùng dán lại `scripts/backup/Code.gs` vào Google Apps Script; thử trên máy thật trước khi làm phần B.

### 26/12/2026: Giai đoạn 7

- Đã làm: chỉnh giao diện theo bản thiết kế phiên bản 14 (5 phần A–E, không đổi database, không thêm migration, không sửa `entrySaver.js`, không thêm thư viện).
  - Phần A (`f7be168`): màu chữ trang chủ theo `data-scene`, bỏ "Câu hỏi hôm nay" hiển thị (giữ `sr-only`) và câu hỏi phụ, nền vàng cho số ngày hôm nay, giảm min-height `--garden-height` xuống `340px`, mở rộng khung câu hỏi, thêm `GardenProps.jsx` (cỏ, nấm, sỏi, hoa dại, cành lá, chậu cây sidebar).
  - Phần B (`e8682f6`): bỏ "Chủ đề" ở trang Câu hỏi và hộp xem, bỏ nội dung trả lời ở danh sách "Đã trả lời", thêm placeholder cho ô trả lời.
  - Phần C (`2d64eb4`): thêm `MoodScene.jsx` dùng chung cho trang viết và trang đọc (nền `color-mix` sáng/tối + chuyển 400ms tắt khi giảm chuyển động, đồi, hoa/cây lá, thời tiết), trang viết giữ nguyên editor khi đổi cảm xúc, trang đọc giấy dài theo nội dung + băng dính + hoa lớn trên đồi + nút Bài trước/Bài sau.
  - Phần D (`eb6776f`, `9cc51ce`, `9a51454`): thêm `MonthSign.jsx` (biển gỗ cắm sau hàng rào thẳng tâm thanh rào, mũi tên chỉ hiện khi bấm được), ẩn mây trên điện thoại, nút bó hoa theo `isBouquetOpen`, tách rõ số ngày/tick/hoa ở ô lịch mobile.
  - Phần E (`1bed05e`): viền `#CDB67E` cho hoa kem trên nền sáng, viền và cỡ nhỏ cho `LetterBadge`, Cài đặt đưa Đăng xuất xuống cuối & chia hai cột, Cảm xúc của tôi đổi thùng rác thành icon con mắt gạch chéo "Ẩn", Nhật ký bỏ nút Viết nhật ký từ 768px & bộ lọc cao bằng nhau, thêm `title` cho nút chỉ có icon, chép 3 icon PNG vào `public/`, thêm `manifest.webmanifest` & thẻ head trong `index.html`, cập nhật `CLAUDE.md`.
- Đã kiểm tra: 108/108 unit test, `npm run build` sạch; chạy web với Supabase trong Docker và Chromium CDP trên 6 cỡ (`1520x686`, `1440x900`, `1180x820`, `820x1180`, `390x844`, `1920x1080`), bản sáng và tối. Trang chủ không cuộn và không bị mặt trời đè kể cả câu hỏi dài nhất 119 ký tự ở `1520x686`. Đổi cảm xúc và mất mạng ở trang viết giữ nguyên editor/chữ. Tương phản nền pha 8 màu cảm xúc thấp nhất 7,20:1; trang chủ sáng/trưa/hoàng hôn đạt 4,59:1–9,06:1 (riêng đo tối lúc script mới đổi class còn đang transition). Giảm chuyển động cho `transitionDuration: 0s`. 4 file manifest/icon trả về 200. Tài khoản thử đã tự xóa và đã tắt Docker.
- Đã đánh dấu 10/11 dòng Giai đoạn 7 ở mục 9. Còn lại 1 dòng chưa kiểm tra được trên máy: thử thêm web vào màn hình chính trên điện thoại/iPad thật để xác nhận icon bông hoa.

### 26/12/2026: Giai đoạn 5, phần dọn dẹp

- Đã làm: xóa hẳn `?gio=`; `test:db` chuyển sang Docker. Không có migration, không thêm thư viện.
- File chính: `src/App.jsx`, `src/lib/dates.js`, `scripts/check-db.mjs`, `package.json`, `.env.example`.
- Đã kiểm tra: 108 test (bớt một test của `?gio=`), build, `test:db` 197 mục, không bỏ qua mục nào. Trên Docker bằng Chromium, giả lập đồng hồ: 19 trang ngày và tối; cảnh và lời chào ở 7 mốc giờ với máy đặt múi giờ Mỹ; đang viết qua 18:30; khách ở chuỗi 2, 3, 7, 30 ngày; khách vừa tới; bó hoa chưa mở và đã mở, thẻ ngày 1, 3, 4. Câu lệnh xóa ba tài khoản: đủ 3 thì xóa, thiếu một thì hủy cả câu.
- Người dùng đã thử và đạt: iPad và điện thoại cho giai đoạn 5, `reset-password` trên dự án thật, sao lưu tự chạy đêm 26/12, mở thư hẹn.
- Trên web thật bằng tài khoản A: đăng nhập, viết, tự lưu, hoàn thành, câu hỏi, niêm phong thư, Lịch viết đều đạt; `?gio=20:00` không còn tác dụng. Đã dọn sạch dữ liệu thử.
- Người dùng đồng ý xóa ba tài khoản thử trên dự án thật (A, B và một tài khoản người dùng chỉ định). Đã sao lưu trước khi xóa. Sau khi xóa: ba tài khoản còn 0 dòng ở mọi bảng, số dòng của 2 tài khoản còn lại trước và sau khớp ở cả 9 bảng. Tài khoản A không đăng nhập được nữa.
- Còn lại: kết quả thử giai đoạn 6 trên máy thật.

### 25/12/2026: Giai đoạn 6

- Đã làm: bướm, ong, chim, đom đóm ở trang chủ; dòng báo khách vừa tới; bó hoa của tháng ở Lịch viết và thẻ mời ở trang chủ ngày 1 đến 3. Không có migration, không thêm thư viện.
- File chính: `src/lib/guests.js` (có khách nào, ai vừa tới, chỗ đậu), `guestFlight.js` (việc bay), `bouquet.js` (các cành và cách xếp); `src/components/Guest.jsx`, `GardenGuests.jsx`, `BouquetDialog.jsx`, `BouquetInvite.jsx`; mục 13 và 14 của `src/index.css`.
- Đã kiểm tra trên Docker bằng Chromium và WebKit: mốc 2, 3, 7, 30 ngày, đứt chuỗi; ảnh 4 cỡ, 4 khung giờ; chạm, kéo, đổi sang tối khi đang bay, "Giảm chuyển động", chuyển trang 10 lần không còn vòng lặp; khách vừa tới bằng bài viết và câu trả lời, viết bù, bài thứ hai, đạt lại mốc cũ, mất mạng; bó hoa 1, 5, 10, 20, 30, 31 cành, qua 00:00 ngày 1, thẻ ngày 1 đến 4. Thao tác cảm ứng (vuốt, chạm) mới giả lập trên Chromium. 109 test, build.
- 12 trang ở 2 cỡ, hai bản: giống bản cũ, trừ Lịch viết có thêm nút.
- Ba dòng còn trống của giai đoạn 5 ở mục 9 được đánh dấu theo lời người dùng (đã kiểm tra bằng tay).
- Còn lại: chưa thử trên iPad, điện thoại và Safari thật.

### 25/12/2026: Giai đoạn 5, phần 5

- Đã làm: mặt trời, mặt trăng ở trang đăng nhập và đăng ký không còn đè lên chữ, hết vệt sáng ở mép đồi; lệnh `npm run reset-password`. Không có migration, không thêm thư viện.
- File chính: `src/components/AuthLayout.jsx`, `scripts/reset-password.mjs`.
- Đã kiểm tra tranh trên Chromium và WebKit: 2 trang, 9 cỡ (có 4 cửa sổ thấp), ngày và tối. Mặt trăng cách chữ gần nhất 43px, ở 1280x600.
- Đã kiểm tra lệnh trên Docker: mật khẩu cũ không vào được, mật khẩu tạm vào được và đổi được ở trang Tài khoản; người khác và dữ liệu không đổi; email sai, có dấu nháy, chèn lệnh, gõ khác "dong y" thì không đổi gì; lỗi giữa chừng thì giữ nguyên mật khẩu cũ. Chữ chưa gửi được của cả 5 loại ô viết còn đủ sau khi bị đăng xuất và đăng nhập lại.
- Dự án thật: chỉ chạy tới bước hỏi với tài khoản B rồi gõ "khong", không đổi gì. 93 test, build.
- Còn lại: lệnh chưa đổi mật khẩu thật lần nào trên dự án thật, mới kiểm tra đủ quyền bằng câu chỉ đọc.

### 25/12/2026: Giai đoạn 5, phần 4

- Đã làm: nâng cấp nền tương tác theo bản thiết kế phiên bản 11: mây nhún và bung cục nhỏ, tia nắng, trăng bị che dần, lá rụng, hòm thư mở cửa có số thư, kéo hoa, mây, mặt trời, trăng, lá; bỏ chú thích ở Lịch viết; hết vệt mờ ở cờ hòm thư. Không có migration, không thêm thư viện, không sửa các file tự lưu và trang viết nhật ký.
- File chính: `src/lib/sceneDrag.js` (mới, lo việc kéo), `src/lib/scenePlay.js` (nghe chuột và ngón tay), mục 12 của `src/index.css`, `src/components/Mailbox.jsx`, `SceneParts.jsx`, `StreakSun.jsx`; `countLetters` trong `src/lib/letters.js`.
- Đã kiểm tra trên Docker bằng Chromium và WebKit: chạm và kéo từng hình ở 6 trang, 5 cỡ, hai bản, xem từng ảnh; kéo hoa của ngày không đổi database; 8 kiểu bị ngắt khi đang kéo; kéo 30 lần liên tục; hòm thư 0, 1, 5, 8 thư, có thư đã xóa, đang tải, mất mạng; đang gõ mà chạm hoặc kéo; giảm chuyển động, phím Tab, Enter; vùng bấm của các nút và ảnh 18 trang so với bản cũ. 93 test, build.
- Tốc độ: kéo và cuộn 40 bài khoảng 60 hình/giây. Cuộn 10 thư trên máy thử là 55, bằng bản trước.
- Lỗi đã sửa khi kiểm tra: kéo lá ngang ô tìm kiếm thì Safari đưa con trỏ vào ô; kéo lại hoa đang bay về thì hộp của ngày mở ra; kéo lá bị giật.
- WebKit không giả lập được cuộn bằng ngón tay, nên "vuốt thì cuộn, giữ thì kéo" mới thử thật trên Chromium.
- Database thật: sao lưu trước khi push, `test:db` đạt 197 mục. Số dòng lệch đúng một lá thư, người dùng xác nhận tự viết lúc `test:db` đang chạy; đếm lại trước và sau khi thử link thật thì khớp.
- Trên link thật bằng tài khoản A, Chrome giả lập cảm ứng cỡ iPad ngang, bản ngày và tối: 66 mục đạt, gồm chạm và kéo hình ở 5 trang, hòm thư trống và 2 thư, kéo hoa của ngày không mở hộp, chạm thì mở hộp, gõ câu trả lời rồi chạm và kéo hình. Đã dọn sạch.
- Còn lại: chưa thử trên iPad, điện thoại và Safari thật.

### 25/12/2026: Giai đoạn 5, phần 3

- Đã làm: nền tương tác theo mục 4 của bản thiết kế; kiểm tra mục 9. Không có migration, không thêm thư viện, không sửa các file tự lưu và trang viết.
- File chính: `src/lib/scenePlay.js` (nghe thao tác chạm, chọn hình), `src/lib/useDayTouch.js` (chạm hoa rồi 0,6 giây sau mở hộp của ngày); mục 12 của `src/index.css` (mọi chuyển động); các hình trong `src/components/` có thêm thuộc tính `data-play`.
- Đã kiểm tra nền tương tác trên Docker bằng Chromium và WebKit: từng hình ở 6 trang, 5 cỡ, hai bản; cuộn, kéo, nhấn giữ, chuột phải, hai ngón; đang gõ thì hình đứng yên, chữ còn đủ, con trỏ xử lý như bản cũ; giảm chuyển động; 3.513 điểm bấm của nút và đường dẫn giống bản cũ; tốc độ ngang bản cũ. WebKit chỉ giả lập được cuộn.
- Đã kiểm tra mục 9 trên Docker: 26 trên 28 dòng đạt. Hai dòng để trống cần thiết bị thật: bàn phím ảo khi chạm hình nền, và dùng trên iPad, laptop, điện thoại. Thử thêm và đạt: sửa một bài ở hai nơi rồi chọn "Dùng bản trên máy này"; chấm trên chuông và dòng thông báo khi có thư đến ngày mở.
- 93 test, build. Đã xóa tài khoản thử trong Docker và tắt Docker.
- Database thật: sao lưu trước khi push, `test:db` đạt 197 mục, số dòng các bảng trước và sau khớp.
- Trên link thật bằng tài khoản A, Chrome giả lập cảm ứng cỡ iPad ngang, bản ngày và tối: 28 mục đạt, gồm chạm hình ở 5 trang, hộp của ngày, gõ câu trả lời rồi chạm hoa. Đã dọn sạch.
- Còn lại: chưa thử trên iPad, điện thoại và Safari thật.

### 25/12/2026: Giai đoạn 5, phần 2

- Đã làm: lịch chọn ngày tự vẽ cho ngày của bài và ngày mở thư; mục "Đã ẩn" với nút "Dùng lại"; trang Thông báo và chấm trên chuông; "Tải về máy" ở Cài đặt; khu vườn và Lịch viết tải lại khi quay lại tab. Commit kèm bản thiết kế phiên bản 10. Không có migration, không thêm thư viện.
- File chính: `src/components/DateDialog.jsx` (lịch), `DayPicker.jsx` (nút mở lịch), `BackupCard.jsx`, `BackupDialog.jsx`, `UnsavedList.jsx`; `src/lib/exportData.js` (gom dữ liệu), `exportFiles.js` (tạo .html và .json), `contentToHtml.js`, `notifications.js`, `unsaved.js`, `useTabReturn.js`; `src/pages/NotificationsPage.jsx`, `MoodsPage.jsx`, `SettingsPage.jsx`.
- Đã kiểm tra trên Docker: 93 test, build. Tải về với 1.300 bài, 1.250 câu trả lời, 60 thư, 43 nháp: từng id khớp SQL, không có chữ của thư chưa mở và bài đã xóa; mất mạng, lỗi máy chủ, hủy, thử lại; file .html mở khi tắt mạng, in PDF, bài có `<script>`. Lịch: chuột, cảm ứng, bàn phím, bàn phím ảo giả lập, qua 00:00, qua 18:30, 4 múi giờ, từ 1900 đến 2126, gõ tiếp đúng chỗ. Thông báo đủ các loại. Chạy lại tự lưu, đóng tab, mất mạng, sửa ở hai nơi, niêm phong mất trả lời. Ảnh 11 màn hình ở 5 cỡ, hai bản; tương phản thấp nhất 4,93:1; 120 cặp ảnh của 12 trang khác khớp bản cũ.
- Database thật: sao lưu trước khi đẩy, `test:db` đạt hết, số dòng 12 bảng trước và sau khớp. Trên link thật bằng tài khoản A: lịch chọn ngày, tự lưu, ẩn và dùng lại cảm xúc, Thông báo, tải hai loại file; đã dọn sạch.
- Còn lại: chưa thử trên iPad, điện thoại và Safari thật.

### 25/12/2026: Giai đoạn 5, phần 1

- Đã làm: khu vườn và chuỗi ngày ở trang chủ, trang Lịch viết, hộp của ngày, viết bù từ hộp, chuỗi ngày và nút "Xem khu vườn" ở hộp hoa nở và cây lá. Commit kèm bản thiết kế phiên bản 9.
- File chính: `supabase/migrations/20261225210000_written_days.sql`; `src/lib/garden.js` (tính trạng thái ngày và chuỗi), `useGarden.js` (tải dữ liệu cho cả hai trang), `gardenLayout.js`, `hills.js`; `src/components/HomeGarden.jsx`, `DayPlant.jsx`, `StreakSun.jsx`, `DayDialog.jsx`, `CalendarGrid.jsx`, `CalendarScene.jsx`, `MonthMoods.jsx`, `BloomDialogs.jsx`; `src/pages/HomePage.jsx`, `CalendarPage.jsx`.
- Đã kiểm tra trên Docker: 81 test, build; `check-db` đạt 196 mục, bỏ qua 2 mục cần `BACKUP_TOKEN`; tài khoản 2.115 ngày viết khớp SQL (chuỗi dài nhất 1.129); nháp, viết bù khi còn nháp, trả lời rồi viết thêm, xóa và khôi phục, ẩn cảm xúc, múi giờ Mỹ; qua 00:00, qua 18:30, qua tháng mới; mất mạng; tải lại khi đang viết bù; 3 câu hỏi dài nhất ở 11 cỡ, 4 cảnh; chuỗi 1 đến 4 chữ số; tương phản thấp nhất 4,503:1; bàn phím; giảm chuyển động; 130 cặp ảnh của 13 trang khác khớp bản cũ.
- Database thật: sao lưu trước khi đẩy, `test:db` đạt 197 mục, số dòng 12 bảng trước và sau khớp. Trên link thật bằng tài khoản A: trang chủ, hộp của ngày, Lịch viết, đổi tháng; đã xóa hẳn 2 bài thử.
- Còn lại: chưa thử trên iPad, điện thoại và Safari thật.

### 25/12/2026: Bổ sung sau giai đoạn 4, nền mới cho Nhật ký, Câu hỏi, Thư

- Đã làm: nền lá và trang sổ gáy xoắn cho Nhật ký; nền bong bóng và hoa đang hỏi cho Câu hỏi; trời, đồi, dây phơi, hòm thư, giấy kẻ dòng và cảnh mở thư mới. Không đổi logic trong `src/lib/`, không thêm migration, không thêm thư viện.
- File chính: `src/index.css` (mọi màu mới); `src/components/JournalScene.jsx`, `QuestionScene.jsx`, `LetterScene.jsx` (ba nền), `SceneParts.jsx` (đồi, mây, sao dùng chung với trang chủ), `Notebook.jsx`, `PressedFlower.jsx`, `AskingFlower.jsx`, `SpeechBubble.jsx`, `SealedLetters.jsx`, `DueLetters.jsx`, `Mailbox.jsx`, `Stamp.jsx`, `LetterPaper.jsx`; `src/lib/pickById.js`.
- Đã kiểm tra trên Docker: ảnh 13 trang và tình huống ở 5 cỡ, hai bản; tương phản thấp nhất 4,98:1; không mất chữ ở 3 ô (qua 18:30, đóng tab, tải lại, mất mạng); các nút giai đoạn 4 chưa bấm thử; phím Tab; cuộn 40 bài và 10 thư 60 khung/giây; dòng kẻ trên Chromium và WebKit; 48 cặp ảnh các trang không được đổi khớp bản cũ. 66 test, build.
- Còn lại: chưa thử trên iPad, điện thoại và Safari thật. Bàn phím ảo mới giả lập.

### 25/12/2026: Giai đoạn 4

- Đã làm: bảng `drafts`, `seal_letter` thay `create_letter`, xóa và khôi phục thư, sao lưu nháp; trang câu hỏi, 3 trang thư, trang `/da-xoa` hai phần, số thư đến hạn, câu hỏi ở trang chủ, menu 5 mục.
- File chính: 3 migration `20261225200000` đến `200200`; `src/lib/draftSaver.js`, `useDraftSaver.js`, `letters.js`, `questions.js`, `expiredDrafts.js`; `src/pages/QuestionPage.jsx`, `LettersPage.jsx`, `WriteLetterPage.jsx`, `LetterPage.jsx`, `TrashPage.jsx`; `src/components/TextForm.jsx`, `LetterForm.jsx`, `SealedLetter.jsx`.
- Database thật: sao lưu trước và sau, số dòng mọi bảng khớp, `test:db` đạt hết.
- Đã kiểm tra: 66 test, build. Trên Docker bằng trình duyệt: đóng tab, tải lại, mất mạng, đăng xuất, hai cửa sổ với cả 3 loại nháp; niêm phong mà mất trả lời; qua 00:00 (giả lập giờ); múi giờ Mỹ; 6 câu hỏi dài nhất ở trang chủ; 5 cỡ, hai nền; viết, xóa, khôi phục nhật ký. Khôi phục sao lưu kiểu mới, kiểu cũ và kiểu do `Code.gs` cũ tạo. Trên link thật bằng tài khoản A, đã dọn sạch.
- Còn lại: chưa thử trên iPad, điện thoại thật và Safari. Bàn phím ảo mới giả lập.

### 25/12/2026: Sửa hoa bị cắt ở trang đăng nhập và đăng ký

- Đã làm: `src/components/AuthLayout.jsx`. Dưới 1024px khung tranh cao dần theo chiều rộng; từ 1024px tranh lấy cỡ theo chiều rộng và nằm sát đáy.
- Đã kiểm tra: hai trang ở 12 cỡ, từ 390x844 đến 1920x1080, gồm 860 đến 1023px và iPad 1024x1366: hoa hiện đủ, không tràn ngang. 46 test, build.
- Còn lại: chưa thử trên thiết bị thật.

### 25/12/2026: Sửa hoa xem trước ở trang Cảm xúc của tôi

- Đã làm: `src/components/MoodForm.jsx` tách đồi và hoa thành hai hình, hoa không còn bị cắt trên màn hình rộng.
- Đã kiểm tra: 5 cỡ từ 390x844 đến 1920x1080, hai nền, 5 loài hoa, lúc thêm và sửa: hoa cách mép trên ít nhất 31px, nút quay lại không đè lên hoa. Trang đọc bài, hộp hoa nở, ảnh đại diện, trang đăng nhập ở 1920x1080 không bị cắt. 46 test, build.
- Còn lại: chưa thử trên thiết bị thật.

### 25/12/2026: An toàn dữ liệu

- Đã làm: "Đã xóa gần đây", bản cũ của bài, hàm lấy dữ liệu sao lưu, Apps Script, script khôi phục, hướng dẫn. Bản thiết kế lên phiên bản 6.
- File chính: 3 migration `20261225170000` đến `170200`; `src/lib/trash.js`, `entrySaver.js`, `src/pages/TrashPage.jsx`, `VersionsPage.jsx`; `scripts/backup/`; `docs/huong-dan-sao-luu.md`.
- Database thật: sao lưu trước khi đẩy, số dòng mọi bảng trước và sau khớp.
- Đã kiểm tra: 46 test; `test:db` 145 mục; trên Docker: mốc 29 và 30 ngày, quy tắc 10 phút, xóa tài khoản, hai cửa sổ cùng sửa và cùng xóa, nháp xóa trắng, khôi phục 640 bài và ảnh đại diện khớp hoàn toàn; ảnh chụp 4 cỡ, hai nền.
- Lỗi cũ đã sửa: chọn bản xong ở hộp "Bài này đã được sửa ở nơi khác" thì gõ không ra chữ.
- Còn lại: người dùng cài Apps Script. Chưa thử trên iPad và điện thoại thật.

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
