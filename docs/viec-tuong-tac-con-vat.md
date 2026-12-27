Đọc CLAUDE.md, process.md và các mục 2.5, 2.10, 2.15, 2.18, 2.20, 2.21, 2.25, 9 trong docs/thiet-ke-web-nhat-ky.md trước khi làm.
Giữ code ở mức cơ bản để tôi đọc hiểu, ko làm phức tạp quá mức cần thiết nhưng vẫn đáp ứng đủ yêu cầu.

TỰ CHẠY TỪ ĐẦU TỚI CUỐI, KHÔNG CẦN TÔI CAN THIỆP
- Tôi không ngồi máy. Tự chạy mọi lệnh, tự sửa lỗi, không dừng lại hỏi, không chờ tôi xác nhận giữa các việc.
- Chỗ chưa rõ hoặc khác bản thiết kế: làm theo prompt này. Vẫn chưa rõ thì chọn cách đơn giản, an toàn nhất, ghi lựa chọn vào báo cáo.
- Tôi đồng ý trước cho commit và push lên main khi mọi kiểm tra đạt.
- Docker chưa chạy thì tự mở Docker Desktop, chờ sẵn sàng rồi bật Supabase trong Docker.
- Một lỗi thử 3 cách vẫn không được: hoàn tác riêng phần đó, ghi rõ vào báo cáo, làm tiếp việc khác không phụ thuộc vào nó. Đừng dừng cả phiên.
- Lưu prompt này vào docs/viec-tuong-tac-con-vat.md. Xong mỗi việc thì commit trên máy và đánh dấu trong process.md, để bị ngắt hoặc hết lượt dùng thì đọc lại và làm tiếp đúng chỗ. Hết lượt thì đợi có lại rồi tiếp tục.
- Dù tự chạy, vẫn không được: xóa hoặc sửa dữ liệu thật, đẩy migration, force push, git reset --hard, xóa thay đổi chưa commit của tôi, làm việc phát sinh chi phí. Gặp việc bắt buộc phải làm một trong các điều này thì bỏ qua việc đó và ghi vào báo cáo.

MỤC TIÊU
Sửa và thêm tương tác giữa các con vật và đồ vật trong vườn, sửa 4 lỗi nhỏ đi kèm, bỏ một câu chú thích ở hộp của ngày.

TRƯỚC KHI SỬA
- Xem git status và git diff --ignore-cr-at-eol. Có thay đổi thật chưa commit thì giữ nguyên, không đưa vào commit của việc này, ghi vào báo cáo.
- Tái hiện lỗi ở việc 1 trên trình duyệt nối Docker, ghi lại lỗi trong console.

VIỆC 1. SỬA CẢNH BƯỚM VÀ ONG (src/lib/pairScenes.js, khoảng dòng 204)
- "let ended = 0" không có dấu chấm phẩy, dòng sau bắt đầu bằng "[" nên JavaScript hiểu thành 0[...].forEach và văng "Cannot read properties of undefined (reading 'forEach')". Vòng lặp dừng, bướm và ong kẹt lơ lửng, các con khác đứng im, không còn cảnh cặp nào nữa.
- Sửa bằng cách đặt mảng vào một biến có tên rồi mới forEach.
- Bật rule 'no-unexpected-multiline': 'error' trong eslint.config.js. Chạy lint trước khi sửa để chắc rule bắt được lỗi này.
- Khi cảnh bị dừng giữa chừng (chạm vào một con), con bướm hoặc ong còn lại phải bay về chỗ đậu ngay, không đứng im giữa trời. Rời cảnh hoặc ẩn tab thì đặt thẳng về chỗ đậu.

VIỆC 2. KHÔNG TƯƠNG TÁC VỚI ĐỒ VẬT CHƯA CÓ (src/lib/bigGarden.js, pairScenes.js)
- Chưa có bụi hoa (dưới 14 ngày): butterflyAt và beeAt đang là một điểm lơ lửng. Đổi thành đậu trên hoa dại, nấm và bụi cỏ đang thật sự được vẽ (lấy từ mảng props đã lọc, tính đúng đỉnh của hình trong GardenProps.jsx và BigGardenArt.jsx). Đủ chỗ cho 3 bướm và 3 ong.
- Chưa có cây lớn (dưới 120 ngày): cảnh hai con thỏ không có táo rơi. Thay bằng hai con chụm lại, chạm mũi, hiện trái tim. Các cảnh khác không lấy vị trí cái cây làm mốc mà diễn ở bãi cỏ trống.
- Rà lại mọi điểm đậu và cảnh cặp theo progress (hasBush, hasPond, hasHouse, hasTree) và cảnh vật đang hiện: món chưa mở hoặc đang tắt thì không con nào đậu lên, đi tới hay phản ứng với nó. Nhà kính đang xây không phải chỗ đậu.

VIỆC 3. CON VẬT ĐẬU CHỒNG NHAU (src/lib/bigGardenMotion.js, bigGarden.js)
- Khi không còn chỗ trống, pickFreePoint đang gọi pickOther, chọn cả chỗ đã có con khác, nên hai con ong nằm trùng một điểm (gặp khi có 3 bướm và 3 ong).
- Hết chỗ trống thì trả về null và con vật ở yên chỗ cũ. Lúc mới vào vườn mà thiếu chỗ thì đặt lệch sang bên để không trùng. Rà mọi nơi gọi pickFreePoint để xử lý null.
- Thêm điểm đậu cho ong và bướm trên các đồ vật đang có, để con bị đuổi khỏi đồ vật luôn có chỗ khác để đi.

VIỆC 4. CHẠM ĐỒ VẬT THÌ CON ĐANG Ở ĐÓ BAY HOẶC CHẠY ĐI
Khu vườn lớn (bigGardenMotion.js):
- Mỗi điểm đậu ghi thêm nó thuộc đồ vật nào, ví dụ owner: 'bush:0', 'tree', 'swing', 'bench', 'tuft:t0'. Viết một hàm chung scareFrom(owner): con đang ở đó hoặc đang trên đường tới đó thì chuyển sang chỗ trống khác không thuộc đồ vật ấy.
- Xích đu: vừa nhấn vào là chim bay đi. Đang giữ hoặc còn đu mạnh thì không con chim nào đáp xuống. Chim vẫn tự đậu lên khi xích đu gần đứng yên như cũ.
- Cây lớn: chạm thì chim trên ngọn và chim trên xích đu bay đi.
- Bụi hoa: chỉ bướm và ong đang đậu ở đúng bụi đó bay đi, con ở bụi khác đứng yên.
- Bụi cỏ: con đang đậu ở đó bay đi, côn trùng vẫn nhảy ra như cũ.
- Bắt đầu kéo một cảnh vật có con vật ở trên thì con đó cũng đi.
"Tháng này" ở trang chủ (guestFlight.js, useDayTouch.js):
- Chạm vào hoa, nụ, cây lá hoặc mầm có con đang đậu thì con đó bay đi ngay, 0,6 giây sau hộp của ngày vẫn mở như cũ. Dùng lại cách của sự kiện flower-drag.
Buổi tối con vật bị chạm đồ vật thì sang chỗ khác rồi ngủ tiếp. Chạm thẳng vào con đang ngủ thì vẫn chỉ cựa mình.

VIỆC 5. GHẾ GỖ
- Chạm ghế trống: gọi con thỏ rảnh gần ghế nhất, không luôn lấy con đầu tiên. Thỏ ngồi khoảng 8 giây rồi tự nhảy xuống một chỗ trống.
- Chạm ghế khi có thỏ: thỏ xuống ngay.
- Ghế đang hiện thì thỏ khác không chọn điểm đứng sát ghế, kể cả khi ghế đã được kéo đi chỗ khác.

VIỆC 6. TÁO VÀ THỨC ĂN DƯỚI AO
- Quả táo nằm trên cỏ 20 giây mà chưa con nào ăn thì mờ dần rồi biến mất, kể cả táo từ giỏ. Con thỏ đang tới ăn quả đó thì chưa xóa. Lúc táo rụng mà thỏ đang bận thì khi rảnh thỏ sẽ tới ăn. Cách đếm số táo rụng giữ nguyên.
- Ao sen (src/lib/pondMotion.js): thức ăn nằm trên cát 15 giây mà chưa con nào ăn thì mờ dần rồi biến mất, để luôn thả thêm được.

VIỆC 7. KÉO CON VẬT LẠI GẦN NHAU (chỉ ở khu vườn lớn, chỉ ban ngày)
- Cách kéo giống cảnh vật: chuột nhấn rồi kéo quá 6px, ngón tay giữ yên 0,3 giây rồi kéo. Vuốt ngay thì vẫn lướt cảnh. Kéo tới mép màn hình điện thoại thì cảnh tự trôi. Đang kéo thì không quay cảnh, không cuộn trang. Thả ra không tính là chạm. Sửa cả panoramaInput.js và phần lướt cảnh bằng chuột trong BigGardenArt.jsx để bỏ qua [data-big-guest].
- Tách phần kéo ra file mới src/lib/animalDrag.js, có comment tiếng Việt.
- Đang kéo: con vật đi theo tay, bướm, ong, chim vỗ cánh. Con khác đang rảnh ở gần thì quay mặt về phía nó và nhún nhẹ, để tôi biết thả ra là chúng sẽ chơi với nhau.
- Thả gần một con đang rảnh (khoảng 70px nhân layout.k, nhiều con thì lấy con gần nhất): diễn cảnh ngay tại chỗ đó, không phải đợi.
  - Bướm + ong, bướm + bướm, ong + ong: bay vòng quanh nhau khoảng 5 giây.
  - Bướm + ốc sên: bướm đậu trên vỏ, ốc sên bò đi.
  - Chim + thỏ: chim đậu trên lưng, thỏ nhảy một đoạn. Chọn hướng và độ dài để không vào ao, không ra ngoài màn hình.
  - Thỏ + thỏ: chạm mũi, hiện trái tim. Táo rơi chỉ có ở cảnh tự diễn dưới cây lớn đã mở.
  - Mọi cặp khác: đứng cạnh nhau, quay mặt vào nhau, nhún, hiện trái tim.
- Thả chỗ không có con nào: bướm, ong, chim bay tới chỗ đậu trống gần nhất. Thỏ ở lại chỗ thả, rơi vào ao, nhà kính hoặc ra ngoài bãi cỏ thì dịch tới chỗ hợp lệ gần nhất. Ốc sên về đường bò của nó ở vị trí ngang gần nhất.
- Kéo một con đang diễn thì cảnh đó dừng, con kia trở lại bình thường. Đang có cảnh tự diễn mà tôi ghép cặp khác thì dừng cảnh cũ, diễn cặp của tôi. Con vật khác tránh ra như cảnh cặp hiện có.
- Pointer bị hủy, rời cảnh, ẩn tab hoặc trời chuyển tối khi đang kéo: con vật về chỗ đậu, không kẹt.
- Không lưu vị trí con vật. "Giảm chuyển động": không kéo được con vật, không có cảnh cặp.

VIỆC 8. ĐỠ PHẢI ĐỢI VÀ DỄ BIẾT
- Cảnh tự diễn đầu tiên sau mỗi lần vào khu vườn lớn: đợi 10 đến 20 giây. Các cảnh sau vẫn cách 60 đến 120 giây. Có nhiều con cùng loài thì chọn ngẫu nhiên, không luôn lấy con đầu tiên.
- Tab "Con vật" trong hộp "Khu vườn của tôi": khi có từ 2 con đang hiện, thêm dòng "Ban ngày, kéo một con lại gần con khác ở khu vườn để chúng chơi với nhau."
- Thêm một mục vào src/lib/guideList.js theo đúng cách các mục feat_ đang có: hiện khi khu vườn lớn có từ 2 con vật đang hiện, vào ban ngày, xếp sau "Con vật đầu tiên". Chỗ sáng là một con vật, câu: "Kéo con này lại gần con khác để chúng chơi với nhau." Kéo được một lần là xong bước. Mỗi lần mở web vẫn chỉ hiện một chỉ dẫn mới.

VIỆC 9. HỘP CỦA NGÀY (src/components/DayDialog.jsx)
- Ngày mọc nụ chỉ ghi "Cảm xúc: Bình thường." (theo tên cảm xúc của bài), bỏ câu "Bài viết bù nên mọc nụ hoa." Các câu khác giữ nguyên.

VIỆC 10. TÀI LIỆU
- Trong docs/thiet-ke-web-nhat-ky.md, sửa các mục 2.10, 2.15, 2.18, 2.20, 2.21, 2.25 cho khớp các việc trên, đổi thành phiên bản 26, ngày 27/12/2026. Thêm phần "Tương tác con vật (27/12/2026)" vào mục 9.
- Dòng cũ ở mục 9 giai đoạn 10 ghi 4 cảnh cặp chạy đúng: ghi chú là cảnh bướm và ong khi đó chưa chạy, nay mới sửa.
- Cập nhật process.md.

KHÔNG ĐƯỢC LÀM
- Không đổi database, không thêm migration. Không đụng tới dữ liệu thật, phần tự lưu, hạt giống, mở khóa.
- Không đổi hình vẽ con vật, đồ vật, màu, bố cục. Không thêm thư viện.
- Táo trong cảnh cặp không tính vào số táo rụng.
- Thử nghiệm chỉ chạy trên Docker. Không in nội dung nhật ký, không mở xem nội dung backups/.
- Không đưa mật khẩu, secret key, service_role, BACKUP_TOKEN vào code, báo cáo hay GitHub. Không commit backups/ và "Claude outputs/".

TỰ KIỂM TRA (trình duyệt nối Docker, console phải 0 lỗi)
1. Cảnh bướm và ong: đo vị trí hai con mỗi 0,2 giây trong 5 giây, góc quanh tâm phải thay đổi liên tục. Chỉ thấy data-flying là chưa đủ, lần trước báo "đạt" nhầm vì cách đó. Sau cảnh, ốc sên vẫn bò và cảnh tiếp theo vẫn diễn.
2. Cả 4 cảnh tự diễn, mỗi cảnh chạy tới hết và bị chạm giữa chừng: không con nào lơ lửng hoặc kẹt.
3. Kéo đủ mọi cặp của 5 loài, cả cùng loài, bằng chuột ở 1440x900 và cảm ứng giả lập ở 390x844, 820x1180. Thử thả vào ao, nhà kính, sát mép, chỗ trống.
4. Trên cảm ứng: vuốt nhanh bắt đầu từ con vật vẫn lướt cảnh. Kéo cảnh vật và xích đu vẫn như cũ.
5. Từng dòng ở việc 4, có con đậu và không có con đậu, ngày và tối.
6. 3 bướm, 3 ong, 1 chim, 1 thỏ: đo mỗi 0,4 giây trong 60 giây ở 390x844, 820x1180, 1536x695, với tổng ngày 4, 14, 60, 120. Hai con đang đậu không bao giờ cách nhau dưới 20px, trừ khi đang diễn cảnh cặp.
7. Tổng ngày viết 4, 14, 30, 60, 120: không con nào đậu vào chỗ trống, không có táo khi chưa có cây. Chụp ảnh từng mốc.
8. Ghế: thỏ tới, ngồi, tự xuống. Chạm lúc có thỏ thì xuống ngay. Kéo ghế sang chỗ khác rồi thử lại.
9. Tắt hết thỏ, rung cây tới khi có 3 quả, đợi 25 giây: hết táo, rung tiếp thì có táo mới. Bật thỏ: vẫn tới ăn và hiện tim.
10. Ao chỉ có vịt: thả 12 miếng, đợi tới khi hết, thả thêm được. Có cá thì cá vẫn ăn và hiện tim.
11. "Giảm chuyển động", rời cảnh, ẩn tab, chuyển tối khi đang kéo: không lỗi, không còn vòng lặp chạy.
12. Hộp của ngày mọc nụ không còn câu chú thích. Chỉ dẫn mới hiện đúng một lần.
13. Unit test cho hàm thuần: chọn điểm đậu theo progress, tìm con gần nhất, chọn cảnh theo cặp loài, chỗ thả hợp lệ.
14. npm run lint, npm test, npm run build đều đạt. Mở xem từng ảnh đã chụp trước khi ghi "đạt". Ảnh lưu ở docs/mau-giao-dien/tuong-tac-con-vat/.

KẾT THÚC
- Mọi kiểm tra đạt thì push main, chờ Vercel Ready, mở web thật xem không có lỗi console.
- Còn mục chưa đạt: phần đã hoàn tác sạch và không ảnh hưởng việc khác thì vẫn push phần đạt. Web có nguy cơ lỗi thì không push. Ghi rõ còn thiếu gì.
- In "BÁO CÁO" trong một khối code: việc đã làm, file đã sửa, số đo của mục 1 và 6, bảng kết quả từng cặp, các lựa chọn đã tự quyết, mục chưa đạt hoặc chưa kiểm tra được, commit, link. Lưu cùng nội dung vào process.md.
