# Việc giai đoạn 11 (gồm cả sửa lỗi 9B và 10)

Giữ code ở mức cơ bản để tôi đọc hiểu, ko làm phức tạp quá mức cần thiết nhưng vẫn đáp ứng đủ yêu cầu.

Làm lần lượt chặng 1 đến 6, không dừng để hỏi. Quy tắc chạy một mình, điều cấm, cách "Kiểm tra" và "Đưa lên web" giống `docs/viec-dem.md`. Khác một chỗ: tên mục tiến độ trong `process.md` là "Tiến độ giai đoạn 11".

## Đọc trước

- `docs/thiet-ke-web-nhat-ky.md` phiên bản 20: mục 2.10, 2.15, 2.16, 2.19 đến 2.24, mục 6 (quy tắc 26, 27), phần "Giai đoạn 11" ở mục 9.
- Hai bản thử trong `docs/mau-giao-dien/giai-doan-11/`: `khu-vuon.html` và `cua-hang-ky-niem.html`. Mở bằng trình duyệt, bấm thử, chụp ở 1536x695 và 390x844, ngày và tối, trước khi viết code. Người dùng đã duyệt, làm giống mẫu. Không chép nguyên file vào `src`. Số liệu, bài viết và các nút màu đen là của bản thử.

## Chặng 1: sửa lỗi, commit riêng, đưa lên web ngay

1. `BloomDialogs.jsx` dùng `CHARACTER_BY_KIND` nhưng không import. Khi `newRares` có phần tử thì trắng cả trang.
2. `QuestionPage.jsx`: `setSeeds`, `checkSceneryUnlock` khai báo ở một component nhưng dùng trong `handleSaved` của component khác. Lấy đúng chỗ. Ngày đã có bài mà trả lời câu hỏi thì phải hiện "+3 hạt giống".
3. Cảnh cặp làm con vật đứng cứng, vì có cả `actor.m` và `actor.scr` cùng lúc. Mọi chỗ tự chọn con vật để di chuyển (`flit`, `rustleBush`, `eatApple`, ghế gỗ, giỏ táo) phải bỏ qua con đang trong cảnh, kể cả lúc nó đứng chờ. Con tới trước đứng chờ, không tự bay đi. Chạm thẳng vào con đang diễn thì vẫn dừng cảnh.
4. Cảnh chim và thỏ: xong hoặc bị dừng thì chim bay về một điểm trong `layout.birdAt`, thỏ đứng trên đất. Cả 4 cảnh dừng lúc nào cũng không còn con lơ lửng.
5. Cột đèn lồng `#74443a` chìm vào đất lúc hoàng hôn. Đổi màu để thấy rõ ở 4 cảnh.
6. Laptop màn hình thấp: nóc nhà kính, khinh khí cầu, chim nằm dưới hàng nút. Trong `bigGarden.js`, khi `bottomInset = 0` thì `k` không quá `(groundHeight * 0.69 - 180) / 335`, khinh khí cầu có `y = Math.max(groundHeight * 0.285, 172 + 66 * k)`. Hàng nút từ 768px cách dòng chữ 16px, các nút cách nhau 12px. Điện thoại giữ công thức cũ.
7. Ốc sên: bỏ viền nâu quanh thân, vỏ và dưới râu, râu cùng màu thân, cả hai màu. Giữ nét xoắn kem. Thân phải rõ trên lối đi và đất ở 4 cảnh.
8. Gỡ "Ngày này năm trước" khỏi trang chủ, xóa `LookbackCard.jsx`. Giữ `getLookbackDays`, `getLookbackEntry` và test để dùng ở chặng 5 (lúc đó sửa `getLookbackEntry` để trả về cả bài năm trước và bài tháng trước).
9. Bỏ chậu cây ở sidebar trên mọi trang, xóa code không còn dùng.
10. `SceneryUnlockDialog` có `onOpenMine` nhưng `SceneryContext.jsx` không truyền vào nên nút không hiện. Sẽ nối ở chặng 3.
11. Thêm ESLint, chỉ dùng khi phát triển, chỉ bật `no-undef` và luật JSX tương ứng. Lệnh `npm run lint`, ghi vào `CLAUDE.md`: chạy trước mỗi lần build. Không sửa kiểu viết code hàng loạt.

Tự kiểm tra riêng của chặng này:
- Tài khoản mới có 89 ngày liên tiếp ĐÚNG NGÀY (`published_at` trùng ngày bài, không phải viết bù), trang chủ hiện chuỗi 89. Viết bài hôm nay: hộp báo có "Bướm có thêm màu xanh biển." Làm lại với tài khoản khác bằng cách trả lời câu hỏi.
- Dùng `window.__pairGapMs` xem trọn 4 cảnh cặp. Mỗi cảnh thử chạm bụi hoa, cây, ghế, giỏ táo và từng con, lúc đang tới và lúc đang diễn. Sau 15 giây mọi con vẫn hoạt động.

## Chặng 2: database, một migration mới

- `characters.spot` (jsonb, trống): vị trí cảnh vật theo quy tắc 26. Ràng buộc: trống, hoặc là object hay mảng, chữ dài không quá 400 ký tự. Người dùng được đổi cột này ở dòng của mình.
- `profiles.pinned_notes` (text[], trống): theo quy tắc 27, tối đa 12 phần tử. Người dùng được đổi ở dòng của mình.
- Không thêm bảng, không trigger vào `entries`, `answers`. Không sửa `Code.gs`: kiểm tra bản sao lưu tự có hai cột này.
- Bổ sung `check-db.mjs`: đổi của người khác, quá 12 ghim, `spot` quá dài. Thử khôi phục file mới và file cũ trên Docker.

## Chặng 3: khu vườn lớn (mục 2.15, 2.16, 2.20)

- Mặt trời, mặt trăng, mây, sao dùng lại `scenePlay.js` và `sceneDrag.js` với đúng `data-play` như trang chủ, không viết hiệu ứng mới. Điện thoại: vuốt ngay là lướt cảnh, giữ yên 0,3 giây mới kéo. Hiện các hình này trong `BigGardenArt.jsx` chỉ là hình tĩnh, phải vẽ lại đủ phần `extra` như `SceneParts.jsx` và `StreakSun.jsx` (không có số chuỗi). Khối tiêu đề không được chặn cú chạm vào mây và sao, chỉ nút mới chặn. Điện thoại: dời mây xuống dưới hàng nút như bản thử. Thử thật: chạm và kéo mặt trời, mặt trăng, mây; chạm 3 ngôi sao thì có sao băng.
- Bỏ biển chữ "Nhà kính" và "Ao sen" trong `BigGardenItems.jsx`. Cả hình vẫn bấm được, giữ `aria-label`, phím Enter và Space, rê chuột thì sáng lên nhẹ. Giữ tiêu đề bên trong hai trang đó. Sửa test nào còn nhắc tới biển.
- Đèn nhà kính: nhớ trên máy theo từng người dùng, trong nhà kính và ngoài khu vườn đọc cùng một chỗ. Xem `lamp` trong bản thử.
- Xích đu: xem `swingArt`, `swingTo`. Hai đầu dây trên đứng yên, mỗi dây quay quanh điểm buộc của nó, ghế gần như nằm ngang. Chim đậu trên ghế không nghiêng theo dây.
- Bụi cỏ: xem `TUFT`, `BUG`, `tuft`. Nghỉ 5 giây riêng cho từng bụi. Con côn trùng tự xóa khi xong, rời cảnh thì xóa hết.
- Kéo cảnh vật: xem đoạn "Kéo cảnh vật" (`clampTo`, `okAt`, `near`). Lưu sau khi thả, lưu lỗi thì trả về chỗ cũ và báo. Đứng ở chỗ nào thì chạm vào, hiệu ứng và chỗ thỏ tới ngồi, tới ăn phải theo chỗ mới. Không gọi lại `createBigGardenMotion` sau mỗi lần kéo, để con vật không nhảy chỗ. Món đứng thấp hơn vẽ đè lên món đứng cao hơn. Kéo không tính là chạm.
- Hộp "Khu vườn của tôi": hai tab "Con vật 5/8", "Cảnh vật 3/8". Hộp báo món mới có nút mở thẳng tab Cảnh vật.

## Chặng 4: Cửa hàng (mục 2.19)

- Làm lại giao diện theo bản thử, giữ nguyên cách mua, bán, xử lý mất mạng đang có.
- Bỏ hẳn nút "Về khu vườn" ở trang Cửa hàng, kể cả nút cũ trong `ShopPage.jsx`. Biển "Cửa hàng, Rủ thêm bạn về vườn" nằm chính giữa mái hiên ở mọi cỡ: đo tâm biển và tâm mái hiên, lệch không quá 1px.
- Chưa đủ 30 ngày viết thì ô "Đồ cho ao sen" bị khóa.
- Màu mới có bản tối, khai báo trong `src/index.css`.

## Chặng 5: Kỷ niệm (mục 2.24)

- Tải danh sách nhẹ trước (id, ngày, cảm xúc), đủ mọi dòng khi có hơn 1.000 bài. Rút tờ nào mới tải nội dung tờ đó.
- Hàm chọn ngẫu nhiên là hàm thuần, có test: không trùng tờ vừa rút, rút hết một lượt mới lặp lại, lọc theo cảm xúc.
- Hình tờ giấy trong hũ vẽ cố định, không đổi mỗi lần vẽ lại. Số tờ vẽ theo số bài, tối đa 52.
- Điện thoại: thay mục Lịch ở menu dưới bằng Kỷ niệm, đưa Lịch viết vào menu tài khoản. Kiểm tra mọi link tới `/lich` vẫn chạy.
- Ngày được ghim mà bài đã xóa thì không hiện và không báo lỗi. Khôi phục bài thì hiện lại.

## Chặng 6: kiểm tra và đưa lên web

- Làm đủ mục "Kiểm tra" và "Đưa lên web" của `docs/viec-dem.md`, thêm cỡ 1536x695 và 1280x620, thêm `npm run lint`.
- Từng dòng "Giai đoạn 11" ở mục 9 phải thử thật mới đánh [x].
- Ảnh lưu ở `docs/mau-giao-dien/giai-doan-11/anh-that/`. Đặt cạnh ảnh bản thử, sửa chỗ khác nhau.
- Số khung hình mỗi giây ở khu vườn lớn đo sau khi trang đã chạy 3 giây.
- Để bản thử Docker chạy với hai tài khoản: một có 230 ngày THẬT SỰ liên tiếp, đủ 8 cảnh vật, có bài ngày này năm trước và tháng trước; một mới có 12 ngày. Cách đăng nhập chỉ nói trong câu trả lời.
- In "BÁO CÁO GIAI ĐOẠN 11" trong một khối code: từng chặng, commit, kết quả kiểm tra kèm con số, việc chưa thử được, quyết định tự chọn, việc bỏ qua. Không viết "đạt" cho việc chưa thử.
