# Thiết kế web nhật ký

Phiên bản 31, ngày 30/12/2026. Đã duyệt: Khóa nhật ký — mã hóa đầu cuối bằng Web Crypto (mục 2.30, giai đoạn 14), Cây nhắc nhở, rổ táo thành tựu, lòng đất (mục 2.29), kéo từng bông hoa, hoa dỗi, nhật ký gom theo ngày, lời chào kiểu nhãn cây, hộp chào tháng mới, Đã xóa gần đây bản mới (mục 2.28), khóm hoa, cảm xúc của thư, hòm thư đếm thư đang chờ, trang "Đã xóa gần đây" kiểu vườn mùa thu (mục 2.27), phong cách Khu vườn, bộ câu hỏi, quy tắc cây lá, gộp 7 giai đoạn thành 5, menu tài khoản, cách tự lưu và khôi phục nháp, cách tìm kiếm, hiệu ứng nút, trang Tài khoản, "Đã xóa gần đây", bản cũ của bài, sao lưu hằng đêm, nháp câu trả lời và nháp thư lưu trên Supabase, xóa thư vào "Đã xóa gần đây", nền riêng cho Nhật ký, Câu hỏi, Thư, Lịch viết, nền tương tác, hộp của ngày, lịch chọn ngày tự vẽ, trang Thông báo, tải về máy, mục cảm xúc đã ẩn, kéo hình ở nền, hòm thư mở cửa, đặt lại mật khẩu bằng lệnh, mặt trăng lớn ở trang đăng nhập, khách ghé vườn, bó hoa của tháng, chỉnh giao diện giai đoạn 7 (màu chữ trang chủ, phụ kiện cây cỏ, trang viết và trang đọc theo cảm xúc), tưới cây, thanh mốc, nhân vật, khu vườn lớn, nhà kính (giai đoạn 8), hạt giống, ao sen, cửa hàng, bán lại, 8 cảnh vật mở bằng điều kiện (thay cho nhân vật đặc biệt), khu vườn lớn lướt ngang trên điện thoại (giai đoạn 9), cảnh cặp, màu hiếm, nhìn lại ngày này (giai đoạn 10), cửa hàng dạng sạp gỗ, trang Kỷ niệm, kéo cảnh vật, côn trùng ở bụi cỏ (giai đoạn 11), chỉ dẫn trong web (giai đoạn 12), tương tác con vật và đồ vật trong vườn (27/12/2026), kéo và ghép cặp con vật ở "Tháng này" và nới mức rung tay cảm ứng 10px ở Khu vườn lớn (27/12/2026), Bình tưới hòa hôi (mục 2.26).

Mẫu giao diện: https://claude.ai/artifact/Jx1XEBK1PNTQ4PK6fGXPU8
Mẫu nền mới (hàng D, E, F, G), thay mẫu cũ của 4 trang này: https://claude.ai/artifact/CnMNNPJ4X3vrNjypHBoWQB, trên máy nằm ở `docs/mau-giao-dien/nen-moi/`
Bản thử nền tương tác: https://claude.ai/artifact/H2wfTcyrt3VYjrLg24iyJ8, trên máy là `docs/mau-giao-dien/nen-moi/nen-tuong-tac.html`
Mẫu giai đoạn 5, phần 2 (lịch chọn ngày, cảm xúc đã ẩn, tải về máy, thông báo): https://claude.ai/artifact/BEdSCm5CugwEtAqEX1hoZZ, trên máy là `docs/mau-giao-dien/giai-doan-5-phan-2.html`
Mẫu giai đoạn 6 (khách ghé vườn, bó hoa của tháng): https://claude.ai/artifact/83JgoS2ipXQXCibuGsPZ3S, trên máy là `docs/mau-giao-dien/khach-va-bo-hoa.html`
Mẫu giai đoạn 7, thay mẫu cũ của trang chủ, trang viết, trang đọc và phần đầu Lịch viết: ảnh trên máy trong `docs/mau-giao-dien/giai-doan-7/`, mã hình vẽ ở `hinh-ve.html`, icon trong `icon/`
Mẫu giai đoạn 8: bản thử bấm được https://claude.ai/artifact/7NcYTHgAunzA4Cx7nfQxFt, trên máy là `docs/mau-giao-dien/giai-doan-8/khu-vuon-nha-kinh.html` (có cả bên trong ao sen của giai đoạn 9), ảnh nằm cùng thư mục
Mẫu giai đoạn 9: bản thử bấm được https://claude.ai/artifact/3S2zdTH2gqxbNHKL1xUB9f, trên máy là `docs/mau-giao-dien/giai-doan-9/hat-giong-cua-hang.html`. Thay phần ao sen và khu vườn lớn trên điện thoại của mẫu giai đoạn 8. Số hạt, số con và tiến độ trong đó là ví dụ
Mẫu giai đoạn 9 phần B và giai đoạn 10: bản thử bấm được https://claude.ai/artifact/WmENWPLvG4Ud38HDfx72QY, trên máy là `docs/mau-giao-dien/giai-doan-10/khu-vuon-canh-vat.html`. Thay phần nhân vật đặc biệt của mẫu giai đoạn 9. Số liệu và bài viết trong đó là ví dụ
Mẫu giai đoạn 11, thay mẫu cũ của khu vườn lớn và cửa hàng: khu vườn https://claude.ai/artifact/WmENWPLvG4Ud38HDfx72QY, cửa hàng và kỷ niệm https://claude.ai/artifact/ATvGrbZWztqYj38vwX86vz, trên máy là `docs/mau-giao-dien/giai-doan-11/khu-vuon.html` và `cua-hang-ky-niem.html`
Mẫu giai đoạn 12: bản thử bấm được https://claude.ai/artifact/WT9qGbY5TQhMLMv5poHYJM, trên máy là `docs/mau-giao-dien/giai-doan-12/chi-dan.html`. Hình khu vườn, ao, thư trong đó vẽ đơn giản, chỉ lấy lớp làm tối, khung sáng, thẻ chỉ dẫn, câu chữ và thứ tự bước
Mẫu khóm hoa, tem thư, hòm thư, Đã xóa gần đây (mục 2.27): bản thử bấm được https://claude.ai/artifact/K8q9x4dG3XPT2QoUWH918d, trên máy là `docs/mau-giao-dien/khom-hoa-tem-thu-da-xoa.html`. Bài, thư và ngày trong đó là ví dụ
Mẫu phiên bản 30 (trang chủ, nhật ký gom ngày, Đã xóa gần đây, Cây nhắc nhở): bản thử bấm được https://claude.ai/artifact/4A25TYCJ1axJh7X6hPMeuU, trên máy là `docs/mau-giao-dien/cay-nhac-nho-da-xoa-trang-chu.html`. Thay phần Đã xóa gần đây của mẫu 2.27 và lời chào của mẫu giai đoạn 7. Số liệu, tên, lời nhắc trong đó là ví dụ, các nút "Xem thử" chỉ để thử mẫu
Mẫu phiên bản 31 (Khóa nhật ký — giai đoạn 14): bản thử bấm được https://claude.ai/artifact/MCfa1FxsP2NmfoKSPoy6Fn, trên máy là `docs/mau-giao-dien/ma-hoa/index.html` (15 trường hợp). Trang chủ, danh sách nhật ký và trang viết trong mẫu chỉ vẽ đơn giản để làm nền
Bộ câu hỏi: file `cau-hoi-365.csv`

## 1. Tổng quan

- Web viết nhật ký cá nhân, dưới 5 người dùng, phi thương mại, chi phí 0 đồng.
- Mở bằng trình duyệt (Chrome, Safari). Ưu tiên iPad, dùng tốt trên laptop và điện thoại.
- Giao diện tiếng Việt. Mọi phép tính ngày và cảnh nền dùng giờ Hà Nội (múi giờ `Asia/Ho_Chi_Minh`), không dùng giờ của thiết bị.
- Chủ dự án chưa từng làm web, đọc hiểu code ở mức cơ bản. Code phải đơn giản, dễ đọc.

Không làm trong phiên bản này: tải ảnh vào bài viết (chỉ cho tải ảnh để làm ảnh đại diện), thông báo qua email, chia sẻ bài viết, đăng nhập bằng Google, trang quản trị, nút đổi câu hỏi khác.

## 2. Chức năng và quy tắc

### 2.1 Tài khoản

- Ai có link đều đăng ký được, bằng email và mật khẩu (ít nhất 8 ký tự). Không cần xác nhận email.
- Có giới hạn số tài khoản, lưu trong bảng `app_settings`, mặc định 20. Đủ số thì trang đăng ký báo "Web đã đủ người dùng".
- Mỗi người chỉ đọc, sửa, xóa được dữ liệu của mình.
- Trang Tài khoản: thẻ "Khóa nhật ký" (kiểm tra mã khôi phục, tạo mã mới), đổi ảnh đại diện, tên, mật khẩu và xóa tài khoản. Email chỉ để xem. Chưa có đăng xuất mọi thiết bị.
- Xóa tài khoản: nằm ở thẻ riêng cuối trang Tài khoản, có nút gợi ý tải bản sao lưu trước. Xác nhận 2 bước (cảnh báo dữ liệu mất vĩnh viễn không vào Đã xóa gần đây → nhập lại mật khẩu hiện tại và gõ `XOA TAI KHOAN`), gọi hàm RPC `delete_my_account()` (`security definer`, chỉ xóa `auth.uid()`), dọn sạch chìa trên máy + nháp tạm + cache rồi chuyển về `/dang-nhap` kèm thông báo.
- Đổi mật khẩu (giai đoạn 14): khóa chìa dữ liệu bằng mật khẩu mới vào cột đang chờ (`pw_pending_*`), đổi mật khẩu với Supabase, thành công mới chuyển thành bản chính để tắt web giữa chừng vẫn mở được.
- Đăng xuất: lần nào cũng hỏi "Bạn còn giữ mã khôi phục không?" (nếu còn chữ chưa lưu thì hộp cảnh báo chữ chưa lưu hiện trước). Tự bấm đăng xuất xóa chìa khỏi máy này; bị đăng xuất do hết phiên hoặc đặt lại mật khẩu thì giữ chìa trên máy.
- Quên mật khẩu: sau khi chủ dự án đặt lại bằng `npm run reset-password -- <email>`, người dùng đăng nhập bằng mật khẩu tạm. Nếu dùng máy còn chìa thì tự mở được và tự khóa lại bằng mật khẩu mới; nếu máy khác thì cần mật khẩu cũ hoặc mã khôi phục; mất hết thì có thể chọn "Bắt đầu nhật ký mới" (mục 2.30).
- Ảnh đại diện có 3 kiểu: chữ cái đầu của tên (mặc định), hoa (chọn loài hoa, màu hoa, màu nền), ảnh tải lên. Ảnh tải lên được cắt vuông lấy phần giữa, thu về 256x256 và nén JPEG ngay trên trình duyệt, ảnh gốc không gửi lên mạng. File gốc tối đa 20 MB.
- Tên từ 1 đến 50 ký tự, bỏ khoảng trắng thừa.
- Đổi mật khẩu phải nhập đúng mật khẩu hiện tại, do Supabase kiểm tra. Đổi xong thì thiết bị đang dùng vẫn đăng nhập, các thiết bị khác phải đăng nhập lại.
- Quên mật khẩu: người dùng liên hệ chủ dự án để đặt lại (lý do ở mục 7). Chủ dự án chạy `npm run reset-password -- <email>` trên máy mình, xem tên và email, gõ "dong y" thì có một mật khẩu tạm 12 ký tự, chỉ hiện một lần. Gửi riêng cho người đó, họ đăng nhập rồi đổi ở trang Tài khoản.
- Đặt lại mật khẩu thì mật khẩu cũ hết dùng ngay, mọi thiết bị của người đó phải đăng nhập lại, chậm nhất sau 1 giờ. Bài, câu trả lời, thư không đổi. Chữ chưa gửi được lên Supabase vẫn giữ trên máy đó, đăng nhập lại thì còn.

### 2.2 Nhật ký

- Một ngày viết được nhiều bài. Mỗi bài có: tiêu đề, nội dung, ngày, loại, cảm xúc.
- Định dạng chữ: đậm, nghiêng, danh sách, 6 màu chữ. Không có ảnh.
- Loại nhật ký: mặc định chỉ có "Cá nhân", không xóa được. Người dùng tự thêm, sửa, xóa loại khác. Xóa một loại thì các bài của nó chuyển về "Cá nhân".
- Cảm xúc không bắt buộc, chọn từ danh sách riêng của mỗi người (mục 2.8).
- Tự lưu nháp 2 giây sau khi ngừng gõ. Khi mất mạng, giữ tạm trên trình duyệt và lưu lại khi có mạng. Báo mất mạng bằng dải thông báo nhỏ trên trang viết, vẫn gõ tiếp được.
- Mở trang viết khi còn bản nháp thì hỏi, có 3 lựa chọn: Viết tiếp, Viết bài mới (giữ nháp cũ), Bỏ bản nháp.
- Bấm "Hoàn thành" thì bài mới được tính là đã viết. Bài nháp không làm hoa nở.
- Sửa bài đã hoàn thành thì tự lưu thẳng vào bài, bài vẫn là đã hoàn thành.
- Được chọn ngày cũ để viết bù, không giới hạn số ngày. Không được chọn ngày tương lai.
- Tìm theo tiêu đề và nội dung, phải gõ đúng dấu, không phân biệt chữ hoa và chữ thường. Từ giai đoạn 14, khi có từ khóa, web tải lần lượt các bài hoàn thành theo bộ lọc, mở khóa và tìm trên máy (hiện tiến độ "Đang tìm X/Y bài"), giữ tạm trong bộ nhớ cho tới khi bài đổi hoặc đăng xuất. Lọc theo loại, tháng, cảm xúc. Loại nhật ký xếp trên máy theo tiếng Việt (`localeCompare('vi')`), "Cá nhân" đứng đầu.
- Xóa phải hỏi lại. Bài bị xóa (cả bản nháp) chuyển vào "Đã xóa gần đây", giữ 30 ngày rồi database tự xóa hẳn. Trong 30 ngày đó khôi phục được, nội dung, loại, cảm xúc và giờ hoàn thành như cũ. Xóa hẳn sớm hơn thì phải hỏi lại lần nữa.
- Bài đã xóa không tính vào danh sách, tìm kiếm, số bài, bản nháp, bài trước, bài sau. **Mọi phần làm sau này có đọc `entries` (khu vườn, lịch viết, chuỗi ngày, thông báo, tải về máy) phải bỏ qua bài có `deleted_at`.**
- Bản nháp bị xóa trắng rồi quay lại thì cũng vào "Đã xóa gần đây", khôi phục sẽ có lại chữ trước lúc xóa trắng. Nháp chưa từng có chữ thì xóa luôn.
- Bản cũ: khi tiêu đề hoặc nội dung thay đổi, database cất bản trước đó, giữ 30 ngày. Mỗi bài tối đa một bản trong 10 phút, trừ ba trường hợp luôn cất: nội dung mới ngắn hơn một nửa nội dung cũ (hoặc bị xóa trắng), khôi phục một bản cũ, chọn giữ bản trên máy này khi bài bị sửa ở hai nơi. Khôi phục bản cũ không đổi trạng thái và giờ hoàn thành.

### 2.3 Câu hỏi mỗi ngày

- Mọi người dùng chung một câu mỗi ngày, lấy từ 365 câu có sẵn. Không đổi sang câu khác được.
- Mỗi câu gồm câu hỏi chính (`cau_hoi`) và phần gợi mở (`goi_mo`). Trang Câu hỏi hiện cả hai, trang chủ chỉ hiện câu hỏi chính. Chủ đề (`chu_de`) không hiện ở đâu trên web. Có 3 mức: Nhẹ, Vừa, Sâu, đã xếp sẵn theo nhịp 7 ngày.
- Thứ tự câu của ngày D: `((D - ngày bắt đầu) mod 365) + 1`. Ngày bắt đầu lưu trong `app_settings`. Hết 365 câu thì quay lại từ đầu.
- Trả lời bù trong 3 ngày: câu của ngày D nhận câu trả lời mới đến hết ngày D+3. Quá hạn thì chỉ xem được câu hỏi.
- Câu đã trả lời thì sửa được bất cứ lúc nào. Lưu là ghi đè, không có bản cũ. Giao diện không có nút xóa câu trả lời.
- Danh sách "Đã trả lời" chỉ hiện ngày và câu hỏi, không hiện nội dung trả lời. Bấm vào thì mở hộp xem câu trả lời, có nút sửa.
- Mỗi người có một câu trả lời cho mỗi ngày. Đây là chữ thường, không định dạng.
- Đang gõ mà qua 00:00 thì chữ vẫn thuộc câu hỏi của ngày cũ.
- Nháp đã quá hạn 3 ngày thì không lưu thành câu trả lời được, nhưng chữ vẫn còn, có nút "Chép" và "Chuyển thành bài nhật ký" (tạo một bài nháp có ngày là ngày của câu hỏi).

### 2.4 Thư tương lai

- Thư gồm tiêu đề, nội dung (chữ thường), ngày mở và cảm xúc lúc viết (không bắt buộc, mục 2.27). Ngày mở sớm nhất là ngày mai, xa nhất là 100 năm nữa (giới hạn 100 năm chỉ ở lịch chọn ngày). Chọn nhanh: 1 tháng, 6 tháng, 1 năm; tháng đến không có ngày đó thì lấy ngày cuối tháng.
- Sau khi niêm phong: không xem nội dung, không sửa, không đổi ngày mở. Chỉ được xóa.
- Mỗi người có một nháp thư. Mở lại trang viết thư thì viết tiếp nháp đó, có nút bỏ nháp. Niêm phong xong thì nháp bị xóa ở mọi nơi.
- Niêm phong lại do mất mạng không được tạo ra hai thư.
- Xóa thư thì thư vào "Đã xóa gần đây", giữ 30 ngày. Trong lúc đó không xem được nội dung. Khôi phục xong thì thư trở lại như trước khi xóa, thư còn niêm phong thì vẫn niêm phong. Thư đã xóa không tính vào số thư đến hạn.
- Trước ngày mở chỉ hiện tiêu đề, ngày viết, ngày mở và số ngày còn lại.
- Đến 00:00 ngày mở, web hiện thông báo và cho mở thư.
- Khi đã mở, người dùng viết một phản hồi, lưu cùng thư và sửa lại được. Sửa là ghi đè, không có bản cũ.
- Viết thư không được tính tick trên lịch.

### 2.5 Khu vườn và lịch viết

Mỗi ngày trong tháng là một ô đất. Trạng thái của ngày quyết định ô đó mọc gì:

| Trạng thái của ngày | Hiển thị |
|---|---|
| Có bài nhật ký hoàn thành đúng ngày, có chọn cảm xúc | Hoa nở, theo loài hoa, màu và khuôn mặt của cảm xúc |
| Có bài nhật ký hoàn thành sau ngày đó (viết bù), có chọn cảm xúc | Nụ hoa, theo màu của cảm xúc |
| Chỉ trả lời câu hỏi, hoặc có bài nhưng không chọn cảm xúc | Cây lá xanh |
| Ngày đã qua, không viết gì | Đất trống |
| Ngày đã qua, chưa viết gì, đã cứu bằng Bình tưới hòa hôi (mục 2.26) | Chậu nhỏ có mầm (không tính là đã viết, không có dấu tick) |
| Hôm nay, chưa viết | Mầm cây, bấm vào để viết |
| Ngày chưa tới | Ô trống viền đứt |

Quy tắc:

- Ngày có nhiều bài: mọc một khóm tối đa 3 bông (mục 2.27). **Bông chính** của ngày: ưu tiên bài đúng ngày hơn bài viết bù, trong nhóm đó lấy bài có chọn cảm xúc dài nhất. Màu, trạng thái và cảm xúc của ngày lấy theo bông chính.
- Ngày được tính là **đã viết** khi có ít nhất một bài hoàn thành hoặc một câu trả lời. Có dấu tick trên lịch.
- Ngày được tính là **đúng ngày** khi có bài hoặc câu trả lời hoàn thành trong chính ngày đó.
- Chuỗi liên tiếp đếm ngày đúng ngày, ngày được tưới (mục 2.13) và ngày đã cứu bằng Bình tưới hòa hôi (mục 2.26). Ngày chỉ có viết bù mà không được tưới và không được cứu thì không được cộng và làm ngắt chuỗi.
- Hôm nay chưa viết thì chuỗi chưa bị ngắt, chỉ ngắt khi hết ngày.
- Xóa bài thì tính lại trạng thái của ngày đó.
- Trang chủ hiện khu vườn của tháng hiện tại, chia 3 hàng (điện thoại 4 hàng), số ngày liên tiếp nằm trong mặt trời hoặc mặt trăng.
- Trang Lịch viết hiện lưới tháng, chuỗi hiện tại, chuỗi dài nhất, số ngày đã viết và cảm xúc trong tháng.
- Phần cảm xúc trong tháng đếm theo ngày, mỗi ngày một cảm xúc theo quy tắc chọn ở trên. Ngày cây lá không được đếm.
- Trang Lịch viết xem lại được các tháng cũ, từ tháng có bài hoặc câu trả lời đầu tiên đến tháng này. Số ngày đã viết và cảm xúc tính theo tháng đang xem. Chuỗi hiện tại và chuỗi dài nhất tính trên mọi ngày, không theo tháng. Mũi tên chuyển tháng chỉ hiện khi bấm được, không hiện mũi tên bị khóa.
- Ngày vừa có bài viết bù vừa trả lời câu hỏi đúng ngày: hiện theo bảng trên (nụ hoa), và vẫn được cộng vào chuỗi.
- Ngày có bài đúng ngày nhưng không chọn cảm xúc, kèm bài viết bù có chọn cảm xúc: mọc nụ hoa, và vẫn được cộng vào chuỗi.

Chạm vào một ngày, ở khu vườn trang chủ và ở Lịch viết đều như nhau:

| Ngày | Chạm vào |
|---|---|
| Đã viết | Mở "hộp của ngày": hình cây, cảm xúc, các bài nhật ký và câu trả lời của ngày để bấm đọc, nút "Viết thêm". Nếu là ngày viết bù chưa được tính vào chuỗi và còn cứu được (mục 2.26) thì hiện thêm khung "Bình tưới hòa hôi" ở phía dưới |
| Đã cứu bằng Bình tưới hòa hôi, chưa viết | Mở hộp hình chậu mầm báo ngày này đã được cứu và cộng vào chuỗi, nút "Viết bù" và "Đóng" |
| Đất trống, còn tưới được (mục 2.13) | Mở hộp có phần "Tưới cây để nối lại chuỗi" đứng trước, rồi khung "Bình tưới hòa hôi" nếu còn cứu được (mục 2.26), nút "Viết bù", "Trả lời câu hỏi" và "Đóng" |
| Đất trống, không tưới được | Mở hộp báo ngày này chưa viết gì, viết bù thì mọc nụ nhưng không nối lại chuỗi; có khung "Bình tưới hòa hôi" nếu còn cứu được (mục 2.26), nút "Viết bù" |
| Hôm nay, chưa viết | Mở thẳng trang viết |
| Ngày chưa tới | Không bấm được |

"Viết thêm" và "Viết bù" mở trang viết với ngày đã chọn sẵn. Còn bản nháp thì vẫn hỏi như mục 2.2.

Khu vườn và Lịch viết tải lại khi sang ngày mới và khi quay lại tab, để thấy bài vừa viết ở máy khác. Trong lúc tải lại vẫn hiện dữ liệu cũ.

### 2.6 Thông báo trong web

Tính trực tiếp khi mở web, không cần bảng riêng:

1. Có thư đã đến ngày mở mà chưa mở.
2. Có câu hỏi trong 3 ngày trước hôm nay chưa trả lời. Mỗi câu một dòng, câu sắp hết hạn đứng trước, ghi rõ trả lời bù được đến hết ngày nào. Câu của hôm nay không đưa vào đây vì đã có ở trang chủ.
3. Hôm nay chưa viết: chưa có bài hoàn thành và chưa trả lời câu hỏi nào cho ngày hôm nay.

Thư đứng đầu, mỗi thư một dòng. Không có gì thì hiện "Không có gì cần xem". Tải lỗi thì báo lỗi, không được hiện "Không có gì cần xem".

Chấm báo trên chuông và số trên menu chỉ dùng cho mục 1. Số trên menu và nút thư đến hạn ở trang chủ làm ở giai đoạn 4, chấm trên chuông và trang Thông báo làm ở giai đoạn 5.

### 2.7 Cảnh nền theo giờ Hà Nội

| Khung giờ | Cảnh | Lời chào |
|---|---|---|
| 05:00–10:59 | Sáng: trời xanh, mặt trời vàng | Chào buổi sáng |
| 11:00–15:59 | Trưa: trời vàng, mặt trời cam | 11:00–12:59 Chào buổi trưa, từ 13:00 Chào buổi chiều |
| 16:00–18:29 | Hoàng hôn: trời cam đất | Chào buổi chiều |
| 18:30–04:59 | Tối: trời xanh đậm, trăng và sao | Chào buổi tối |

- Lấy giờ bằng `Intl.DateTimeFormat` với `timeZone: 'Asia/Ho_Chi_Minh'`. Người dùng ở nước khác vẫn thấy cảnh theo giờ Hà Nội.
- Kiểm tra lại mỗi phút, tự đổi cảnh khi đang mở trang. Không đổi trang và không làm mất chữ đang gõ.
- Khung tối áp dụng nền tối cho toàn bộ web. Ba khung còn lại chỉ đổi cảnh ở trang chủ, các trang khác dùng bản ban ngày.
- Nhật ký, Câu hỏi, Thư, Lịch viết có nền vẽ riêng, mỗi trang 2 bản: ban ngày và tối (mục 4).

### 2.8 Cảm xúc của tôi

- Mỗi tài khoản có danh sách cảm xúc riêng. Tài khoản mới có sẵn 5 cảm xúc ở mục 4, sửa, ẩn và thêm mới được tới tối đa **10 cảm xúc đang dùng**.
- Mỗi cảm xúc gồm tên, loài hoa (5 loài), màu (14 màu) và khuôn mặt (10 kiểu).
- Sửa một cảm xúc thì hoa của các ngày cũ đổi theo.
- Không có xóa, chỉ có "Ẩn" (icon con mắt gạch chéo): ẩn khỏi danh sách chọn, các bài cũ giữ nguyên hoa. Phải còn ít nhất một cảm xúc.
- Cuối danh sách ở trang Cảm xúc của tôi có mục "Đã ẩn", mỗi dòng có nút "Dùng lại". Không có cảm xúc nào bị ẩn thì không hiện mục này.

### 2.9 Sao lưu

**Tự động.** Mỗi đêm khoảng 3 giờ sáng, Google Apps Script tải toàn bộ dữ liệu của mọi người vào Google Drive của một tài khoản Google riêng. Mỗi lần một file `.json.gz` mới, giữ mọi file, không tự xóa. Có lỗi, số bài giảm hơn 20% hoặc Drive còn dưới 2 GB thì gửi email. Sáng thứ Hai gửi email ngắn báo vẫn chạy. Cách cài và khôi phục: `docs/huong-dan-sao-luu.md`.

File sao lưu gồm cả bản nháp (nhật ký, câu trả lời, thư), bài và thư đã xóa gần đây, thư còn niêm phong. Không gồm mật khẩu và bản cũ của bài.

**Người dùng tự tải** (giai đoạn 5). Nút "Tải về máy" mở một hộp: gom dữ liệu, hiện số bài, số câu trả lời, số thư đã mở, số bản nháp để đối chiếu, rồi có 2 nút tải riêng: `.html` để đọc (mở không cần mạng, in được, xếp từ cũ đến mới) và `.json` để lưu trữ. Gồm nhật ký, câu trả lời, thư đã mở kèm phản hồi, lời nhắc và thành tựu (mục 2.29). Bản nháp (nhật ký, câu trả lời, thư, phản hồi) cũng có, nằm ở phần riêng ghi rõ "Bản nháp". Không gồm nội dung thư chưa mở và mọi thứ đã xóa. Phải tải đủ mọi dòng, không dừng ở 1.000 dòng. Thiếu dữ liệu, mất mạng giữa chừng hoặc gặp dòng hỏng không giải mã được thì báo lỗi, không cho tải file thiếu. Nếu có bài/thư đang khóa bằng chìa cũ (mục 2.30), tải phần đọc được và ghi rõ số bài, thư chưa có trong file.

### 2.10 Khách ghé vườn

Khách là các nhân vật đã mở khóa (mục 2.14), sống trong khu vườn tháng này ở trang chủ, không có ở Lịch viết. Khu vườn lớn (mục 2.15) cũng có các con này.

| Khách | Sáng, trưa, hoàng hôn | Tối |
|---|---|---|
| Bướm | Bay từ bông này sang bông khác | Đậu ngủ, có đom đóm bay trong vườn |
| Ong | Như bướm, bay nhanh hơn | Đậu ngủ |
| Ốc sên | Bò chậm qua lại trong một khoảng trống trên đất | Rụt vào vỏ |
| Chim nhỏ | Đậu ở khoảng trống giữa hai ngày, thỉnh thoảng nhảy | Ngủ, rúc đầu vào cánh |
| Thỏ | Ngồi ở khoảng trống trên đất, thỉnh thoảng nhảy sang chỗ khác | Nằm ngủ, nhắm mắt |

- Từ 768px: có đủ các con đang bật, từ giai đoạn 9 phần B thì tối đa 8 con. Điện thoại tối đa 3 con: con mới mở khóa nhất, thêm 2 con đổi theo ngày. Trong một ngày thì không đổi.
- Bướm và ong đậu ở mép trên bên phải bông hoa, không che mặt hoa. Không đủ hoa (như đầu tháng) thì đậu ở nụ, cây lá, mầm, hết chỗ thì đậu ở khoảng trống trên đất. Hai khách không đậu cùng một chỗ. Ốc sên và thỏ nhỏ hơn cây, không che số ngày và cây.
- Chạm vào khách ban ngày: bướm, ong, chim bay sang chỗ khác; thỏ nhảy sang chỗ khác; ốc sên rụt vào vỏ khoảng 2 giây. Buổi tối thì cựa mình rồi ngủ tiếp. Chỉ phần có màu của khách nhận chạm, chạm bông hoa vẫn mở hộp của ngày.
- **Kéo và ghép cặp con vật ở "Tháng này" (27/12/2026):** chỉ ban ngày, khi "Tháng này" đang là cảnh được xem và không bật "Giảm chuyển động". Dùng lại bộ nhận thao tác của `scenePlay.js`: chuột kéo quá 6px, ngón tay giữ yên 0,3 giây (rung tối đa 10px) rồi kéo; vuốt ngay vẫn quay cảnh hoặc cuộn trang. Riêng ngón tay: khi giữ đủ 0,3 giây, nếu có con vật mà tâm hình cách ngón tay không quá 24px (không bị nút, ô chữ, hộp thoại che ở trên) thì kéo con gần nhất, kể cả khi chạm trên bông hoa hay khoảng trống; chạm nhanh giữ nguyên. Con đang kéo đi theo tay, giữ độ lệch lúc nhấn, bướm/ong/chim vỗ cánh, nổi trên hoa và chữ. Con rảnh khác nằm trong khoảng gấp đôi bán kính ghép sẽ đứng đợi, không tự bay/nhảy/bò đi; kéo ra xa hoặc thả thì sinh hoạt lại như thường. Thả một mình: bướm và ong về hoa, nụ, cây lá, mầm trống gần nhất (hết chỗ cây mới tới đất); chim, thỏ, ốc sên về khoảng trống trên đất gần nhất (ốc sên rơi nhẹ). Thả gần một con đang rảnh (bán kính `70px`, thu nhỏ theo cỡ con vật trên điện thoại) thì diễn cảnh cặp ngay bằng `src/lib/homePairScenes.js` (cùng 5 kiểu cảnh và trái tim như khu vườn lớn, không bay lên che câu hỏi và nút, ốc sên không nhảy lên). Diễn xong mỗi con về một chỗ đậu riêng. Không có cảnh tự diễn ở "Tháng này". Chạm hoặc kéo con đang diễn thì dừng cảnh, con kia về chỗ đậu. Quay cảnh, rời trang, ẩn tab, đổi cỡ, trời chuyển tối hoặc dữ liệu tải lại thì dừng và đưa con vật về chỗ đậu. Thả ra không tính là chạm. Không lưu vị trí con vật.
- Kéo hoặc chạm vào hoa, nụ, cây lá, mầm đang có khách đậu thì khách bay sang chỗ khác ngay (chạm thì 0,6 giây sau hộp của ngày vẫn mở như cũ).
- Đom đóm nằm sau hoa, không nhận chạm.
- Con vật không có viền đậm quanh thân.
- Từ giai đoạn 9 phần B có thể có nhiều con cùng loài. Điện thoại vượt 3 con thì mỗi loài một con trước, con mới nhất luôn có mặt, các con còn lại đổi theo ngày. Cảnh vật (mục 2.20) không có ở khu vườn này.
- Bật "Giảm chuyển động": khách và đom đóm đứng yên, chạm không phản ứng.

### 2.11 Bó hoa của tháng

- Mỗi ngày đã viết là đúng một cành: hoa, nụ hoặc cây lá, theo bông chính của ngày (mục 2.27), kể cả ngày có nhiều bài. Tính trực tiếp từ dữ liệu, nên viết bù, xóa bài hay sửa cảm xúc thì bó hoa đổi theo. Không lưu gì thêm vào database, không lưu thành ảnh.
- Mở ở trang Lịch viết, nút "Bó hoa tháng ..." theo tháng đang xem. Tháng không có ngày nào đã viết thì không có nút. Tháng chưa hết: nút viền, chữ "Bó hoa đang gom". Tháng đã hết: nút vàng, chữ "Bó hoa tháng ...".
- Hết tháng (00:00 ngày 1 tháng sau, giờ Hà Nội) mới thấy hoa. Trong tháng, hộp có tên "Bó hoa đang được gom", chỉ có bóng hoa một màu, số cành và ngày mở, không chạm được vào cành.
- Đã hết tháng: chạm một cành thì mở hộp của ngày đó, đóng hộp thì quay lại bó hoa. Dùng được bằng bàn phím.
- Từ ngày 1 đến hết ngày 3, trang chủ có thẻ nhỏ mời xem bó hoa của tháng vừa rồi. Tháng đó không viết gì thì không có thẻ.
- **Hộp chào tháng mới:** lần đầu mở web trong ngày 1 đến ngày 3, trang chủ hiện hộp "Chào tháng 1, Huy" có hình bó hoa thật của tháng trước, câu "Bó hoa tháng 12 đã gói xong từ 27 ngày bạn viết. Bạn có muốn xem không?", nút "Để sau" và "Xem bó hoa". Mỗi tháng một lần cho mỗi tài khoản, trên mọi máy. Web đang mở mà bước sang ngày 1 thì cũng hiện. Tháng trước không viết gì thì không hiện. Thẻ nhỏ vẫn giữ.

### 2.12 Hướng sau giai đoạn 12

Phần thêm ở phiên bản 30: mục 2.28 và 2.29. Sau đó chưa có phần nào được chốt.

### 2.13 Tưới cây (khôi phục chuỗi)

- Ngày bị lỡ được viết bài hoặc trả lời bù trong vòng 3 ngày (đến hết ngày D+3, giờ Hà Nội) thì **được tưới**: ngày đó được cộng vào chuỗi như ngày đúng ngày. Tự động, không có nút riêng.
- Mỗi tháng tối đa 2 ngày, tính theo tháng của ngày bị lỡ. Nhiều hơn 2 ngày thì ngày được viết bù trước (theo giờ hoàn thành) dùng lượt trước.
- Tính cả những ngày đã viết bù trong quá khứ, trước khi có tính năng này.
- Chỉ tính ngày nằm sau ngày đúng ngày đầu tiên của người đó. Tài khoản mới không viết bù các ngày trước khi bắt đầu để có chuỗi.
- Không lưu gì vào database, tính lại từ giờ hoàn thành của bài và câu trả lời. Xóa bài viết bù thì ngày đó hết được tưới và lượt được trả lại.
- Cây không đổi: ngày được tưới vẫn mọc nụ hoặc cây lá theo bảng ở mục 2.5.
- **Ngày còn tưới được:** đất trống, trong 3 ngày trước hôm nay, sau ngày đúng ngày đầu tiên, và tháng của ngày đó còn lượt. Ở khu vườn trang chủ và Lịch viết, ngày này có hình bình tưới có giọt nước.
- Chạm vào thì hộp của ngày có khung "Tưới cây để nối lại chuỗi": "Viết bài hoặc trả lời câu hỏi của ngày này trước hết ngày 27/12. Chuỗi của bạn sẽ thành 42 ngày." và "Tháng 12 còn 2 lượt tưới." Số ngày là chuỗi hiện tại sau khi tính thêm ngày đó. Ngày đó chưa nối được vào chuỗi hiện tại (còn ngày khác bị lỡ) thì bỏ câu về số ngày. Nút: "Trả lời câu hỏi", "Đóng", "Viết bù".
- Ngày chưa viết gì, đã hết lượt của tháng: hộp ghi "Tháng 12 đã dùng hết 2 lượt tưới, viết bù ngày này không nối lại chuỗi."
- Viết bù xong mà ngày đó được tưới: hộp báo có dòng "Đã tưới cây cho ngày 24/12." và số ngày liên tiếp. Không được tưới thì giữ câu cũ "không cộng vào chuỗi ngày".

### 2.14 Thanh mốc chuỗi và nhân vật

| Mốc chuỗi | Nhân vật |
|---|---|
| 3 ngày | Bướm |
| 7 ngày | Ong |
| 14 ngày | Ốc sên |
| 30 ngày | Chim nhỏ |
| 60 ngày | Thỏ |

- **Mở khóa:** khi chuỗi dài nhất (tính cả ngày được tưới) chạm mốc. Mở rồi thì lưu vào bảng `characters` và **giữ luôn**, kể cả khi đứt chuỗi hoặc xóa bài. Mỗi mốc mở được tặng 1 con.
- Lần đầu mở web sau khi có tính năng này, ai đã đạt mốc nào thì có ngay nhân vật của mốc đó, kể cả ốc sên ở mốc 14 và thỏ ở mốc 60.
- **Nhân vật vừa tới:** hộp báo sau khi viết bài hoặc trả lời có thêm dòng "Có một chú bướm (chú ong, bạn ốc sên, chú chim nhỏ, bạn thỏ) vừa ghé vườn bạn." và hình nhân vật. Bấm "Xem khu vườn" thì con mới đi vào từ bên phải. Có cả khi mốc đạt được nhờ tưới cây. Mỗi nhân vật chỉ báo đúng một lần, dựa vào việc dòng trong `characters` vừa được thêm. Một lần mở nhiều con thì ghi tên tất cả.
- **Thanh mốc ở trang chủ:** một viên thuốc nhỏ cùng hàng với nút "Trả lời": vòng nét đứt có dấu "?", chữ "Còn 4 ngày nữa có khách bí ẩn ghé vườn", thanh tiến độ. Điện thoại ghi "Khách bí ẩn: 10/14". Tính theo chuỗi hiện tại và mốc gần nhất chưa mở khóa, không ghi trước là con gì. Đã mở đủ 5 con thì ẩn. Người mới chưa viết gì thì không hiện.
- **Ở Lịch viết:** trong thẻ số ngày đã viết có phần "Khách của khu vườn": 5 vòng tròn cho 5 mốc, con đã mở hiện hình, con chưa mở hiện "?", dưới là số ngày.
- Bấm vào thanh mốc hoặc phần này thì mở hộp "Nhân vật của tôi".
- **Hộp "Nhân vật của tôi":** 5 thẻ. Con đã mở: hình, tên, mốc, công tắc bật tắt. Con chưa mở: chỉ có hình dáng một màu xám, tên "???", mốc và chữ "Chưa mở khóa". Trên cùng có công tắc "Hiện nhân vật" cho tất cả. Tắt thì khách không xuất hiện ở đâu, thanh mốc ở trang chủ cũng ẩn, nhưng vẫn mở khóa bình thường khi đạt mốc. Có thêm một dòng mở hộp này trong Cài đặt. Từ giai đoạn 9 phần B, hộp này đổi tên thành **"Khu vườn của tôi"** ở mọi nơi, công tắc từng con đổi thành nút − / +, và có thêm phần Cảnh vật (mục 2.19, 2.20).
- Công tắc lưu ngay trên Supabase nên giống nhau ở mọi thiết bị. Lưu lỗi thì trả công tắc về như cũ và báo lỗi. Công tắc có nhãn chữ, dùng được bằng bàn phím, vùng bấm cao 44px.
- Chưa tải được danh sách nhân vật thì khu vườn vẫn hiện đủ, chỉ không có khách. Không báo sai là chưa mở khóa.

### 2.15 Khu vườn lớn

Cảnh thứ hai ở trang chủ, lớn dần theo **tổng số ngày đã viết** (mọi tháng, tính cả viết bù và trả lời câu hỏi).

| Tổng ngày đã viết | Có thêm | Chạm vào |
|---|---|---|
| 0 | Đồi cỏ, lối đi, cỏ, nấm, hoa dại | Không |
| 14 | Bụi hoa | Rung, cánh hoa bay, bướm đang đậu thường bay đi. Rê chuột qua thì lá xào xạc |
| 30 | Ao sen có thác nước, viền đá, cầu gỗ | Vào trang Ao sen (mục 2.18) |
| 60 | Nhà kính | Vào trang Nhà kính (mục 2.16) |
| 120 | Cây lớn có xích đu | Cây rung, lá rơi, rụng một quả táo, thỏ nhảy tới ăn rồi hiện trái tim. Xích đu kéo hoặc đẩy để đung đưa |
| 365 | Cối xay gió | Quay nhanh rồi chậm dần |

- **Chuyển cảnh:** mọi thiết bị dùng chung một cách. Màn hình cảm ứng: vuốt ngang. Laptop: giữ chuột ở nền rồi kéo ngang, vuốt hai ngón trên bàn di chuột, hoặc phím mũi tên trái, phải. Không có nút chữ "Tháng này", "Khu vườn", chỉ có hai dấu chấm bấm được: điện thoại ở phía trên menu dưới, từ 768px ở cạnh chuông. Vuốt hoặc kéo bắt đầu từ xích đu, từ một hình kéo được, hoặc chéo gần dọc thì không chuyển. Khu vườn đang lướt ngang được thì theo quy tắc ở dòng "Lướt ngang". Cảnh đang xem nằm trên địa chỉ (`/?xem=vuon`), nên nút quay lại và tải lại trang chạy đúng.
- **Quay cảnh (giai đoạn 11):** hai cảnh nằm trên cùng một ngọn đồi, chuyển cảnh là quay sang góc nhìn khác. Giữa hai cảnh là một con suối có cầu gỗ: bờ trái là vườn hoa của tháng, các hàng hoa thưa dần thành nụ và mầm; bờ phải là khu vườn lớn, có cây và bụi hoa. Suối và cầu chỉ thấy lúc quay, buổi tối hai đèn lồng ở đầu cầu sáng. Mặt đất đi theo tay, đồi xa đi chậm hơn. Cả hai cảnh dùng chung một bầu trời: mặt trời hoặc trăng và mây dời dần tới chỗ mới, số ngày liên tiếp mờ đi khi sang khu vườn. Ở màn hình lướt ngang, mặt trời đứng yên trên trời khi lướt. Chữ mờ dần tại chỗ. Chuông, dấu chấm, sidebar, menu đứng yên. Còn giữ tay hoặc giữ chuột thì cảnh chỉ đi theo tay, dù lướt nhanh cỡ nào. Lướt nhanh rồi thả thì sang hẳn cảnh ở phía đó. Lướt chậm rồi thả, hoặc lướt nhanh nhưng dừng tay rồi mới thả, thì trôi thêm một chút rồi dừng, dừng được ở cả quãng có suối. Bàn di chuột không báo lúc nhấc ngón nên web đoán theo đà nhỏ dần. Dừng sát một đầu thì trôi nốt vào đầu đó. Dấu chấm, phím mũi tên và nút quay lại thì đi hẳn sang cảnh kia. Ở quãng giữa nước suối chảy liên tục, chạm hoặc giữ tay không làm nước chảy lại từ đầu. Chạm vào suối thì nước gợn và một con cá nhảy lên, rê chuột qua thì có gợn nhỏ. Bờ bên khu vườn ngắn hơn bờ bên "Tháng này" để không phải lướt xa. Cây và bụi hoa hai bờ không che nhau. Cầu vồng mờ dần khi rời khu vườn. Dấu chấm và địa chỉ theo cảnh gần hơn. Không được có khung hình nào hiện lẫn chi tiết của cảnh kia. Bật "Giảm chuyển động" thì đổi ngay.
- **Lướt ngang (giai đoạn 9):** màn hình hẹp hơn 1000px và rộng chưa tới 1,15 lần chiều cao (điện thoại, iPad dọc) thì cảnh rộng bằng 1,3 lần chiều cao, bố cục giống hệt laptop, không có bố cục riêng cho điện thoại. Dưới 768px, chiều cao để tính bố cục và cỡ hình là phần nằm trên menu dưới và hai dấu chấm. Nóc nhà kính, khinh khí cầu và con vật không bị tiêu đề và nút che, kể cả trên laptop màn hình thấp (1536x695, 1280x620): cỡ hình thu nhỏ theo chiều cao màn hình. Cảnh nằm trong khung cuộn ngang của trình duyệt. Từ giai đoạn 11, nhà kính và ao sen ngoài khu vườn không có biển chữ: bấm thẳng vào hình để mở, rê chuột thì hình sáng lên một chút, tên vẫn có trong `aria-label`.
  - Tiêu đề, nút, dấu chấm, sidebar và menu dưới đứng yên khi lướt. Có thanh nhỏ cho biết đang ở đoạn nào. Không có dòng chữ nhắc lướt ngang.
  - Từ "Tháng này" vuốt sang trái thì vào mép trái của khu vườn. Trong khu vườn, vuốt ngang là lướt cảnh. Chỉ khi ngón tay đặt xuống lúc cảnh đang ở sát mép trái và vuốt sang phải thì mới về "Tháng này".
  - Vào Ao sen, Nhà kính rồi quay lại thì vẫn ở đoạn đang xem. Giữ chuột kéo nền cũng lướt được, kéo quá 6px thì không tính là bấm. Kéo xích đu thì cảnh không trôi theo.
- Cảnh "Khu vườn" có: tiêu đề "Khu vườn của bạn", tổng số ngày đã viết, thanh "Còn 19 ngày viết nữa sẽ có nhà kính", nút "Nhân vật của tôi" (từ phần B của giai đoạn 9 là "Khu vườn của tôi"), số hạt giống. Từ phần B của giai đoạn 9, số hạt nằm trong nút mở Cửa hàng. Không có câu hỏi và số chuỗi. Chỗ của món sắp có là một vòng nét đứt ghi số ngày. Riêng nhà kính khi chưa đủ 60 ngày là công trường có biển gỗ "60 ngày", để lối đi luôn có đích: dưới 20 ngày đóng cọc và có gạch gỗ, từ 20 ngày dựng khung, từ 40 ngày lắp cửa và một phần kính. Buổi tối chưa sáng đèn, không đặt cảnh vật lên được. Đủ 365 ngày thì bỏ thanh.
- Tổng số ngày giảm do xóa bài thì món đó ẩn đi, đủ lại thì hiện lại. Không lưu gì vào database.
- Mọi nhân vật đang bật đều ở đây, kể cả trên điện thoại. Từ giai đoạn 9 phần B, tối đa 8 con trên mọi máy và có thêm cảnh vật (mục 2.20). Thỏ không nhảy băng qua mặt ao. Chạm vào: bướm, chim bay sang chỗ khác (chim có lúc đậu lên xích đu và đung đưa theo), ong bay sang bụi hoa khác, thỏ nhảy, ốc sên rụt vào vỏ. Không con nào đứng trên mặt ao, trừ trên đá quanh ao. Buổi tối ngủ, chạm thì cựa mình.
- Màu theo 4 cảnh như "Cảnh trang chủ" ở mục 4. Buổi tối nhà kính sáng đèn vàng, có đom đóm.
- **Bầu trời (giai đoạn 11):** mặt trời, mặt trăng, mây, sao phản ứng khi chạm và kéo y như trang chủ (bảng "Nền tương tác" ở mục 4).
- **Xích đu:** hai đầu dây trên cành đứng yên, mỗi dây quay quanh điểm buộc của nó, ghế gần như luôn nằm ngang.
- **Bụi cỏ:** chạm vào thì bụi lắc và một con côn trùng ngẫu nhiên nhảy hoặc bay ra rồi biến mất sau khoảng 3 giây: dế, châu chấu, chuồn chuồn, ếch nhỏ, bọ rùa. Buổi tối chỉ có dế và ếch nhỏ. Mỗi bụi nghỉ 5 giây, trong lúc đó chạm thì chỉ lắc. Không ra liên tiếp hai con cùng loại. Bụi hoa giữ như cũ. Bật "Giảm chuyển động" thì không có côn trùng.
- **Táo:** quả táo rơi trên cỏ (cả từ cây lẫn từ giỏ) nằm 20 giây mà chưa con nào ăn thì mờ dần rồi biến mất. Con thỏ đang tới ăn thì chưa xóa; thỏ đang bận khi táo rụng thì khi rảnh sẽ tới ăn. Cách đếm số táo rụng giữ nguyên.
- **Chạm đồ vật (27/12/2026):** chạm xích đu, cây lớn, bụi hoa (chỉ bướm/ong ở đúng bụi đó), bụi cỏ, hoặc bắt đầu kéo cảnh vật đang có con vật ở trên thì con đó bay hoặc chạy sang chỗ trống khác không thuộc đồ vật ấy. Buổi tối con vật sang chỗ khác rồi ngủ tiếp; chạm thẳng vào con đang ngủ thì vẫn chỉ cựa mình. Xích đu đang giữ hoặc còn đu mạnh thì không chim nào đáp xuống.
- **Không đậu chồng nhau và chỉ đậu đồ vật đang có:** chưa có bụi hoa (dưới 14 ngày) thì bướm và ong đậu lên hoa dại, nấm và bụi cỏ đang vẽ. Nhà kính đang xây không phải chỗ đậu. Hết chỗ trống thì con vật ở yên chỗ cũ, không chọn đè lên chỗ của con khác.
- Chạm chuột phản ứng trong 0,1 giây. Chỉ cảnh đang xem được chạy chuyển động, tab bị ẩn thì dừng. Bật "Giảm chuyển động" thì mọi thứ đứng yên, vẫn vào được Nhà kính.
- Ao, nhà kính, nút và dấu chấm dùng được bằng bàn phím và có tên cho trình đọc màn hình. Các hình khác là trang trí, phím Tab bỏ qua.

### 2.16 Nhà kính

- Trang riêng `/nha-kinh`, không có sidebar, có nút về Khu vườn. Mở khi tổng ngày đã viết từ 60. Vào thẳng địa chỉ khi chưa đủ thì hiện "Nhà kính mở khi bạn viết đủ 60 ngày, còn 12 ngày nữa." và nút về trang chủ. Bó hoa vẫn xem được ở Lịch viết như cũ, không cần đủ 60 ngày.
- Bên trong: tường kính, 12 chỗ trên kệ cho 12 tháng của năm đang xem (laptop: hai bên bàn, mỗi bên 2 kệ, mỗi kệ 3 chỗ; điện thoại: 4 kệ, mỗi kệ 3 chỗ), bàn gỗ ở giữa. Có nút chuyển năm, chỉ hiện năm có bài.

| Tháng | Hiện |
|---|---|
| Đã hết, có viết | Bó hoa đúng màu và loài hoa của tháng đó, tối đa 14 cành rải đều trong tháng, không vẽ mặt. Chạm vào mở hộp bó hoa đầy đủ như mục 2.11 |
| Đã hết, không viết ngày nào | Chậu đất trống |
| Tháng này | Bó hoa một màu xám, không lộ cảm xúc. Chạm vào mở hộp "Bó hoa đang được gom" |
| Chưa tới, hoặc trước tháng có bài đầu tiên | Kệ trống |

- **Đặt lên bàn:** trong hộp bó hoa mở từ nhà kính có nút "Đặt lên bàn". Bó đó nằm trong bình trên bàn, thẻ tên tháng trên kệ đổi màu vàng. Lưu vào `profiles.table_bouquet` nên giống nhau ở mọi thiết bị. Chưa chọn thì bàn để bó của tháng gần nhất đã hết. Tháng đã chọn không còn bài nào thì coi như chưa chọn.
- Chạm đèn để bật tắt, nhớ trên máy đang dùng. Tắt đèn thì nhà kính ở khu vườn lớn cũng tắt: bóng đèn xám, buổi tối kính tối và không có quầng sáng. Chạm bình tưới thì bình nghiêng và nước rơi. Bướm đang bật thì bay trong nhà kính, trừ khi "Giảm chuyển động".
- Mỗi tháng tải riêng, chỉ tải tháng có viết. Tháng nào lỗi thì chỗ đó có nút "Thử lại", không hiện thành chậu trống. Bó hoa trên bàn tải lỗi (kể cả khi thuộc năm khác) thì trên bàn cũng có nút "Thử lại".

### 2.17 Hạt giống

| Việc | Hạt |
|---|---|
| Có bài nhật ký hoàn thành đúng ngày, tính một lần cho mỗi ngày | 5 |
| Trả lời câu hỏi đúng ngày | 3 |
| Ngày chỉ có bài viết bù, viết trong 3 ngày (đến hết ngày D+3) | 2 |
| Trả lời câu hỏi bù | 1 |
| Có con vật mới (5 loài theo mốc) hoặc cảnh vật mới (8 món ở mục 2.20) | 10 |

- Mỗi ngày tối đa một lần cho bài và một lần cho câu trả lời. Bài thứ hai trong ngày không có hạt. Xóa bài không trừ hạt, viết lại không cộng nữa. Viết bù quá 3 ngày không có hạt. Bài không chọn cảm xúc vẫn có hạt.
- Tính cả bài, câu trả lời và nhân vật có từ trước khi có tính năng này, cùng quy tắc trên, cộng một lần ở lần mở web đầu tiên.
- Số hạt là tổng các dòng trong sổ `seed_log`, không lưu riêng ở chỗ khác. Không bao giờ âm.
- Web gọi hàm `collect_seeds` sau khi hoàn thành bài, trả lời câu hỏi, có nhân vật mới, và khi mở trang chủ, Ao sen, Cửa hàng. Hàm tự tìm ngày nào chưa được cộng thì cộng. Mất mạng thì lần sau được bù. **Không gắn trigger cộng hạt vào `entries` và `answers`**, để việc lưu nhật ký không bao giờ hỏng vì hạt giống.
- **Báo cộng hạt:** hộp "hoa vừa nở", "vừa mọc cây lá" có khung vàng: hình hạt, "+5", lý do ("Bài nhật ký đầu tiên hôm nay", "Trả lời câu hỏi hôm nay", "Viết bù trong 3 ngày", "Trả lời bù", "Con vật mới", "Cảnh vật mới"), "Bạn có 105 hạt giống". Nhiều khoản thì cộng chung số, mỗi lý do một dòng. Không được cộng thì không có khung này. Trả lời câu hỏi mà không có hộp (ngày đó đã có bài) thì dòng báo đã lưu có thêm "+3 hạt giống".
- Lần cộng cho bài cũ chỉ báo một dòng ngắn: "Bạn được 26 hạt giống cho những ngày đã viết."
- Chưa tải được số hạt thì hiện "–", không hiện 0. Lỗi về hạt không được chặn hộp báo, khu vườn và việc viết.

### 2.18 Ao sen

Trang riêng `/ao-sen`, không có sidebar, có nút về Khu vườn. Mở khi tổng ngày đã viết từ 30. Vào thẳng khi chưa đủ thì hiện "Ao sen mở khi bạn viết đủ 30 ngày, còn 12 ngày nữa." và nút về trang chủ. Tổng ngày tụt xuống dưới 30 do xóa bài thì đồ trong ao vẫn còn, đủ lại thì vào được.

| Con vật | Mở khi viết đủ | Giá | Bán lại |
|---|---|---|---|
| Cá vàng | 30 ngày | 5 | 2 |
| Nòng nọc | 40 ngày | 5 | 2 |
| Vịt con | 50 ngày | 10 | 5 |
| Cua nhỏ | 70 ngày | 8 | 4 |
| Rùa | 90 ngày | 15 | 7 |
| Cá chép | 200 ngày | 20 | 10 |

| Phụ kiện (từ 30 ngày) | Giá | Bán lại |
|---|---|---|
| Rong nước | 3 | 1 |
| Sỏi màu | 3 | 1 |
| Hoa súng | 4 | 2 |
| Đèn hoa sen | 6 | 3 |
| Rương nhỏ | 8 | 4 |
| Lâu đài nhỏ | 10 | 5 |

- Lần đầu vào ao được tặng 1 cá vàng. Con được tặng không bán được, cất vào kho được.
- Trong ao cùng lúc tối đa 14 con vật và 12 phụ kiện. Đủ chỗ mà mua thêm thì món mới nằm trong kho. Kho không giới hạn.
- **Bảng "Đồ của ao"** (laptop: cột bên phải, điện thoại: nửa dưới màn hình, không che hết ao) có hai tab:
  - "Mua": hình, tên, số đang có, nút giá. Món chưa mở chỉ có hình xám, "???", "Viết đủ 200 ngày". Không đủ hạt thì khóa nút và ghi "Thiếu 12 hạt".
  - "Của tôi": số trong kho, nút − / + để cất và thả, nút "Bán 1, +5 hạt". Bán phải hỏi lại, ghi số hạt nhận được và giá mua lại. Bán thì ưu tiên món trong kho.
- **Chuyển động theo bản thử:** cá, nòng nọc, rùa bơi; vịt nổi theo sóng; cua bò trên cát. Chạm nước thì thả thức ăn, cá bơi tới ăn rồi hiện trái tim. Thức ăn nằm trên cát 15 giây mà chưa con nào ăn thì mờ dần rồi biến mất, để luôn thả thêm được. Vuốt mặt nước có sóng, vuốt cát thì cát bay. Chạm con vật thì phản ứng, rùa rụt vào mai.
- **Kéo phụ kiện:** cát bay, nước gợn sóng, đồ nhấp nhô, thả ra thì rơi xuống cát. Chỗ đặt lưu trên Supabase theo tỉ lệ chiều ngang nên giống nhau ở mọi thiết bị, lưu sau khi thả tay. Dùng bàn phím thì Tab tới phụ kiện, mũi tên trái phải để dời. Lưu lỗi thì báo và trả về chỗ cũ. Vị trí con vật không lưu.
- Buổi tối dùng màu tối. Bật "Giảm chuyển động": mọi thứ đứng yên, không có hạt cát, sóng, thức ăn, vẫn mua, cất và dời phụ kiện được.
- Rời trang hoặc ẩn tab thì dừng mọi vòng lặp.

### 2.19 Cửa hàng, kho và bán lại

- Trang `/cua-hang`. Từ 768px có mục "Cửa hàng" ở sidebar kèm số hạt. Điện thoại mở từ menu tài khoản và nút ở khu vườn lớn.
- Bán 5 nhân vật theo mốc: bướm 20, ong 30, ốc sên 40, chim nhỏ 60, thỏ 90. Chỉ mua được loại đã mở khóa. Mỗi loại có tối đa 3 con, tính cả con được tặng. Loại chưa mở chỉ có hình xám và "Mở khi có chuỗi 60 ngày".
- **Giao diện (giai đoạn 11):** sạp gỗ có mái hiên sọc và biển "Cửa hàng". Mỗi con vật đứng trong một ô vòm màu riêng, ba chấm trên ô là số con đang có, bảng giá treo dưới kệ là nút mua. Điện thoại xếp 2 cột. Nền có đồi, có bản tối. Ở 1536x695 không phải cuộn.
- Không có nút "Về khu vườn" ở trang này. Biển "Cửa hàng, Rủ thêm bạn về vườn" nằm chính giữa mái hiên ở mọi cỡ màn hình.
- Dưới kệ có bảng phấn "Cách có hạt giống", hũ đựng hạt ghi số đang có, nút "Khu vườn của tôi" và nút "Đồ cho ao sen". Chưa đủ 30 ngày viết thì nút này bị khóa, hình xám, ghi "Ao sen mở khi đủ 30 ngày".
- **Mua:** bấm là mua ngay, không hỏi lại. Khóa nút trong lúc chờ. Mất mạng thì báo "Chưa mua được, bấm lại để thử." và gửi lại cùng mã khi bấm lần nữa, nên không bị trừ hạt hai lần.
- **Hộp "Khu vườn của tôi"** có hai tab, mỗi tab ghi số lượng ("Con vật 5/8", "Cảnh vật 3/8"):
  - **Con vật:** 5 loài, mỗi loài có nút − / + để chọn số con hiện, ghi "2/3". Tối đa 8 con cùng hiện, đủ 8 mà bấm + thì báo cất bớt một con. Con không hiện nằm trong kho. Con mua thêm có nút bán nửa giá, phải hỏi lại. Con được tặng không bán được. Vườn đã đủ 8 con thì con mới mua nằm trong kho. Ai đang có nhiều hơn 8 con hiện thì chỉ hiện 8 con, mỗi loài một con trước.
  - **Cảnh vật:** 8 món ở mục 2.20, mỗi món một công tắc.
- Công tắc chung "Hiện nhân vật" giữ như mục 2.14, chỉ áp dụng cho con vật.

### 2.20 Cảnh vật mở bằng điều kiện

Khu vườn chỉ có 5 loài vật để không rối mắt. Các điều kiện đặc biệt mở ra cảnh vật, mỗi món có một chỗ mặc định ở khu vườn lớn và kéo đi chỗ khác được.

| Cảnh vật | `kind` | Điều kiện | Kiểu | Chạm vào |
|---|---|---|---|---|
| Chum nước cạnh bụi hoa bên trái | `jar` | Tưới cây được 2 ngày (tính mọi tháng) | Hiện rõ | Nước bắn lên |
| Hòm thư cạnh lối đi | `mailbox` | Mở lá thư tương lai đầu tiên | Hiện rõ | Mở trang Thư |
| Cầu vồng sau đồi, chỉ có ban ngày | `rainbow` | Có 5 cảm xúc khác nhau trong các bài của cùng một tháng | Hiện rõ | Đậm lên và lấp lánh |
| Ghế gỗ cạnh gốc cây | `bench` | Trả lời 30 câu hỏi | Hiện rõ | Một con thỏ tới ngồi một lúc |
| Chong chóng cạnh bụi hoa bên phải | `pinwheel` | Chạm hoa 50 lần, hoa ở trang nào cũng tính | Ẩn | Quay nhanh, cánh hoa bay |
| Giỏ táo cạnh gốc cây | `basket` | Làm rụng 10 quả táo ở cây lớn | Ẩn | Lăn ra một quả, thỏ tới ăn |
| 4 đèn lồng dọc lối đi | `lantern` | Viết xong bài từ 22:00 đến 4:59 trong 3 đêm khác nhau | Ẩn | Bật, tắt. Buổi tối tự sáng |
| Khinh khí cầu trên trời | `balloon` | Viết xong bài từ 5:00 đến 6:59 trong 3 ngày khác nhau | Ẩn | Bay lên một đoạn rồi về |

- Mỗi món được 10 hạt khi mở, không mua và không bán được, có công tắc bật tắt. Mở rồi thì giữ luôn, kể cả khi xóa bài. Lưu trong bảng `characters` như 5 loài vật.
- Ghế gỗ và giỏ táo vẫn hiện khi chưa có cây lớn. Không có thỏ đang hiện hoặc thỏ đang ngủ thì ghế và quả táo chỉ rung nhẹ. Chạm ghế trống gọi con thỏ rảnh gần ghế nhất tới ngồi khoảng 8 giây rồi tự nhảy xuống chỗ trống; chạm ghế khi đang có thỏ thì thỏ xuống ngay. Ghế đang hiện thì thỏ khác không chọn điểm đứng sát ghế, kể cả sau khi ghế đã được kéo đi chỗ khác.
- Tính cả những gì đã làm trước đây, trừ chạm hoa và táo rụng chỉ đếm từ khi có tính năng. Đủ điều kiện từ trước thì mở ngay lần đầu vào web.
- Giờ viết lấy theo `published_at`, giờ Hà Nội. Từ 0:00 đến 4:59 tính vào đêm của ngày hôm trước. Bài viết bù cũng tính, vì chỉ xét lúc viết.
- Hoa được đếm: hoa của từng ngày, hoa trang trí, bông hoa hỏi chuyện, bụi hoa, hoa trong bó hoa, hoa súng. Nụ, cây lá, mầm không đếm. Kéo hoa không đếm. Bật "Giảm chuyển động" thì vẫn đếm.
- Số lần chạm gom trên máy, gửi lên Supabase mỗi 5 giây khi có thay đổi và khi rời trang. Mất vài lần chạm khi mất mạng thì chấp nhận.
- **Chưa mở:** hình xám, tên "???". Món hiện rõ có điều kiện và thanh tiến độ ("1/2"). Món ẩn chỉ có "Điều kiện bí mật", không lộ tên, điều kiện, tiến độ trong nội dung và thuộc tính của trang (hình xám thì được thấy).
- **Vừa mở:** hộp "Khu vườn có thêm chong chóng" có khung vàng "+10". Món ẩn có thêm dòng "Bạn vừa tìm ra một điều kiện bí mật: chạm hoa 50 lần." Đang viết bài thì đợi viết xong mới báo. Mỗi món báo đúng một lần, nhiều món mở cùng lúc thì ghi chung một hộp.
- Hòm thư dùng được bằng bàn phím và có tên cho trình đọc màn hình. Các món khác là trang trí, phím Tab bỏ qua. Bật "Giảm chuyển động": mọi món đứng yên, hòm thư vẫn mở trang Thư, đèn lồng vẫn bật tắt.
- **Đã mở:** thẻ trong tab Cảnh vật ghi việc đã làm để mở. Món ẩn có thêm dòng "Bí mật đã tìm ra". Hộp báo món mới có nút mở thẳng tab này.
- **Kéo (giai đoạn 11):** chuột nhấn rồi kéo quá 6px, ngón tay giữ yên 0,3 giây rồi kéo, vuốt ngay thì vẫn là lướt cảnh. Kéo tới mép màn hình điện thoại thì cảnh tự trôi. Bốn đèn lồng kéo riêng. Khinh khí cầu chỉ ở trên trời và không che nhà kính, cầu vồng chỉ dời ngang, các món khác ở trên cỏ. Thả vào ao, cầu gỗ, nhà kính, gốc cây hoặc đè lên món khác thì dịch sang chỗ trống gần nhất.
- Chỗ đặt lưu trên Supabase theo tỉ lệ nên giống nhau ở mọi thiết bị. Ở cỡ màn hình khác mà rơi vào chỗ không hợp lệ thì chỉ dịch khi vẽ, không lưu lại. Tab Cảnh vật có nút "Đưa mọi cảnh vật về chỗ cũ". Bật "Giảm chuyển động" vẫn kéo được.
- Vị trí mặc định và hình lấy trong bản thử. Không món nào che nhà kính, bụi hoa và mặt ao.

### 2.21 Cảnh cặp (giai đoạn 10)

| Cặp | Cảnh |
|---|---|
| Bướm và ong | Bay vòng quanh nhau khoảng 5 giây |
| Hai con thỏ | Một quả táo rụng, hai con tới hai bên cùng ăn |
| Bướm và ốc sên | Bướm đậu trên vỏ, ốc sên bò đi khoảng 7 giây |
| Chim nhỏ và thỏ | Chim đậu trên lưng thỏ, thỏ nhảy một đoạn |

- Chỉ ở khu vườn lớn, ban ngày, khi đủ hai con đang hiện. Cảnh tự diễn đầu tiên sau mỗi lần vào khu vườn lớn đợi 10 đến 20 giây; các cảnh sau cách nhau 60 đến 120 giây, mỗi lần một cảnh, không lặp lại cảnh vừa diễn nếu còn cảnh khác. Có nhiều con cùng loài thì chọn ngẫu nhiên. Chưa có cây lớn (dưới 120 ngày) thì cảnh hai con thỏ không có táo rơi mà chạm mũi, hiện trái tim; các cảnh khác diễn ở bãi cỏ trống. Xong thì hiện trái tim.
- **Kéo con vật lại gần nhau (27/12/2026):** dùng được ở **cả hai cảnh** ("Tháng này" và Khu vườn lớn), chỉ ban ngày và khi không bật "Giảm chuyển động". Chuột nhấn kéo quá 6px, ngón tay giữ yên 0,3 giây (rung tối đa 10px) rồi kéo (vuốt ngay vẫn quay cảnh hoặc lướt cảnh). Ở "Tháng này", ngón tay giữ gần tâm con vật trong 24px (không bị nút/ô chữ/hộp thoại che) thì kéo con gần nhất. Ở Khu vườn lớn, kéo tới mép màn hình điện thoại thì cảnh tự trôi. Đang kéo con vật đi theo tay, bướm/ong/chim vỗ cánh; con rảnh ở gần trong khoảng gấp đôi bán kính ghép sẽ đứng đợi không tự bay/nhảy/bò đi (kéo ra xa hoặc thả thì sinh hoạt lại), và khi vào trong bán kính ghép thì quay mặt về phía nó, nhún nhẹ. Thả gần một con đang rảnh (bán kính `70 * k`, ở "Tháng này" thu nhỏ theo cỡ con vật trên điện thoại) thì diễn cảnh ngay: bướm/ong (cả cùng loài) bay vòng 5 giây; bướm+ốc sên đậu vỏ bò đi; chim+thỏ đậu lưng nhảy (ở "Tháng này" nếu không có khoảng trống nào thì nhún tại chỗ); thỏ+thỏ chạm mũi hiện tim; cặp khác đứng cạnh nhau quay mặt nhún hiện tim. Cảnh tự diễn chỉ có ở Khu vườn lớn. Thả chỗ trống thì con vật về chỗ đậu trống hợp lệ gần nhất. Không lưu vị trí con vật.
- Con khác đang đứng ở chỗ diễn thì tránh ra trước. Chạm vào con đang diễn thì cảnh dừng, con đó phản ứng như bình thường, con kia trở lại bình thường (bướm/ong bay về chỗ đậu ngay). Rời cảnh, ẩn tab hoặc sang buổi tối thì dừng hẳn, đặt thẳng về chỗ đậu.
- Quả táo của cảnh hai con thỏ không tính vào số táo rụng. Bật "Giảm chuyển động" thì không kéo được con vật và không có cảnh cặp.

### 2.22 Màu hiếm (giai đoạn 10)

| Chuỗi dài nhất | Loài | Màu hiếm |
|---|---|---|
| 90 ngày | Bướm | Xanh biển |
| 120 ngày | Ong | Hồng đào |
| 150 ngày | Ốc sên | Xanh ngọc |
| 180 ngày | Chim nhỏ | Đỏ hồng |
| 210 ngày | Thỏ | Tím khói |

- Tính cả ngày được tưới. Mở rồi thì giữ luôn. Không tốn hạt và không cộng hạt.
- Chọn ở hộp "Khu vườn của tôi": hai ô màu dưới hình của loài. Chưa mở thì ghi "Màu hiếm: chuỗi 90 ngày". Áp dụng cho mọi con cùng loài, ở mọi trang, giống nhau ở mọi thiết bị.
- Vừa mở thì hộp báo sau khi viết có dòng "Bướm có thêm màu xanh biển." Báo đúng một lần. Mã màu lấy trong bản thử.

### 2.23 Nhìn lại ngày này (giai đoạn 10)

- Từ giai đoạn 11 phần này nằm trong trang Kỷ niệm (mục 2.24), trang chủ không có nữa. Có bài đã hoàn thành của đúng ngày này năm trước hoặc tháng trước thì mỗi bài là một thẻ, có cả hai thì hiện hai thẻ. Có nhiều bài trong ngày đó thì lấy bài hoàn thành sau cùng.
- Thẻ gồm hoa của cảm xúc (không có cảm xúc thì cây lá), "Năm trước" hoặc "Tháng trước" và tiêu đề. Bấm vào thì mở tờ giấy như khi rút trong hũ.
- Hôm nào có thẻ mà chưa mở trang Kỷ niệm trong ngày thì mục Kỷ niệm ở sidebar và menu dưới có chấm đỏ. Mở trang rồi thì hết, nhớ trên máy đang dùng.
- Nhắc cả bài có cảm xúc buồn hoặc lo. Không có nút ẩn.
- Tháng trước hoặc năm trước không có ngày đó (như ngày 31, ngày 29/2) thì bỏ qua, không lấy ngày gần đó. Bỏ qua bài nháp và bài đã xóa.
- Không có bài nào hoặc tải lỗi thì không hiện phần "Ngày này".

### 2.24 Kỷ niệm (giai đoạn 11)

Trang `/ky-niem`. Mở khi tổng số ngày đã viết từ 30, không cần liên tiếp.

- **Chưa đủ 30 ngày:** sidebar và menu dưới vẫn có mục Kỷ niệm kèm "12/30". Trang hiện hũ đóng nắp có vài tờ giấy, "Viết thêm 18 ngày nữa để mở hũ", thanh tiến độ, "12/30 ngày, không cần liên tiếp". Tổng ngày tụt xuống dưới 30 do xóa bài thì đóng lại, đủ thì mở.
- **Hũ thủy tinh** đứng trên bàn gỗ, đựng giấy gấp nhiều màu, thêm bài thì hũ đầy dần. Dòng dưới tiêu đề: "Trong hũ có 86 bài viết và câu trả lời. Chạm vào hũ để rút một tờ." Không có nút riêng để rút.
- **Rút:** chạm vào hũ thì hũ lắc, nắp hé, một tờ giấy bay ra và mở thành trang giấy kẻ dòng. Trong hũ có mọi bài nhật ký đã hoàn thành và câu trả lời của các ngày trước hôm nay. Bỏ qua bài nháp, bài đã xóa. Thư tương lai không nằm trong hũ.
- Không rút lại tờ vừa xem, rút hết một lượt mới lặp lại.
- **Tờ giấy:** hoa của cảm xúc (không có cảm xúc và câu trả lời thì cây lá), "Nhật ký ngày 12/05/2026, 7 tháng trước" hoặc "Câu hỏi ngày ...", tiêu đề hoặc câu hỏi, vài dòng đầu. Nút "Đọc cả bài" (mở trang đọc), "Rút tờ khác", "Ghim lại" hoặc "Bỏ ghim", và × để đóng. Câu trả lời thì hiện đủ, cuộn được, không có nút "Đọc cả bài".
- **Rút theo cảm xúc:** "Tất cả" và các cảm xúc của người dùng, chỉ hiện cảm xúc có ít nhất một bài, kể cả cảm xúc đã ẩn. Chọn một cảm xúc thì chỉ rút nhật ký có cảm xúc đó. Điện thoại vuốt ngang để xem hết.
- **Ngày này:** xem mục 2.23.
- **Đã ghim:** các tờ đã ghim nằm trên bàn, ghim mới nhất đứng đầu, bấm để mở. Tối đa 12, đủ rồi thì báo bỏ bớt. Bài đã xóa thì không hiện, khôi phục thì hiện lại. Chưa ghim gì thì có một dòng gợi ý.
- Tải lỗi thì báo lỗi và có nút "Thử lại", không báo hũ trống. Nút, hũ và thẻ dùng được bằng bàn phím. Bật "Giảm chuyển động": tờ giấy mở ngay.
- Nền ngày `#A5D6CB`, bàn `#B57B4B`. Nền tối `#173A40`, bàn `#4D3937`. Điện thoại mở từ menu dưới.

### 2.25 Chỉ dẫn trong web (giai đoạn 12)

Chỉ dẫn ngắn, chiếu sáng một chỗ và làm tối xung quanh. Người dùng làm đúng thao tác thì cả màn hình sáng lại, rồi mới tới bước sau.

**Cách hiện**

- Chỗ cần chạm có khung sáng vàng, bấm và kéo được thật. Xung quanh tối, không nhận chạm. Chạm vào chỗ tối thì khung sáng nhún nhẹ.
- Thẻ chỉ dẫn có bông hoa, một tiêu đề, một câu, dấu chấm cho biết đang ở bước mấy, nút "Để sau" (hoặc "Đã hiểu", "Tiếp"). Phần có nhiều bước thêm "Bỏ qua hết". Chức năng vừa mở có nhãn "Mới mở".
- Đang gõ chữ, hoặc con trỏ đang ở trong ô chữ, thì không bao giờ làm tối. Đang có hộp thoại thì đợi đóng hộp.
- Phím Esc là bỏ qua. Bật "Giảm chuyển động" thì khung sáng đứng yên, các bước vẫn chạy.

**Người mới** (đăng nhập lần đầu sau khi đăng ký): hộp "Chào ..., đây là khu vườn của bạn", nút "Để sau", "Bắt đầu".

| Bước | Chỗ sáng | Câu |
|---|---|---|
| 1 | Mầm của hôm nay | Mỗi ngày là một cái cây. Chạm vào mầm của hôm nay để viết. |
| 2 | Hàng cảm xúc ở trang viết | Hôm nay bạn thấy thế nào? Mỗi cảm xúc nở ra một loài hoa. Chạm chọn một bông. |
| 3 | Tờ giấy, sau đó nút Hoàn thành (chỉ sáng viền, không làm tối) | Viết vài dòng thôi cũng được. Chữ được tự lưu, lỡ tắt trang cũng không mất. / Viết xong thì bấm Hoàn thành. |
| 4 | Câu hỏi ở trang chủ | Hôm nào chưa biết viết gì. Mỗi ngày có một câu hỏi. Trả lời cũng tính là đã viết. |
| 5 | Hai dấu chấm | Bên kia đồi còn một khu vườn. Lướt ngang, hoặc chạm vào dấu chấm này. |

Sau bước 3 hộp "hoa vừa nở" hiện như thường, đóng hộp thì về trang chủ để thấy hoa. Cuối cùng có hộp "Vậy là đủ để bắt đầu rồi".

- Thêm chỉ dẫn `feat_animal_drag` (hiện khi khu vườn lớn có từ 2 con vật đang hiện vào ban ngày, xếp sau `feat_animal`, chỗ sáng là một con vật: "Kéo con này lại gần con khác để chúng chơi với nhau.", kéo được một lần là xong bước).
- Mỗi lần mở web vẫn chỉ hiện một chỉ dẫn mới.

**Tài khoản đang dùng** (có từ trước giai đoạn 12): không có phần chào. Lần mở web đầu tiên có hộp "Có vài chỗ có thể bạn chưa để ý", nút "Không cần", "Xem nhanh", chỉ hiện một lần. 3 chỗ: câu hỏi, mục Thư ở menu, hai dấu chấm. Đã từng trả lời hoặc đã từng gửi thư thì bỏ chỗ đó. Chức năng đã mở từ trước thì không chỉ lại là "Mới mở".

**Trong từng trang, lần đầu mở**

- Câu hỏi mỗi ngày, 2 bước: ngày còn "Trả lời bù" (không có thì bỏ bước này), ô trả lời. Đã từng trả lời thì không có.
- Thư tương lai, 3 bước: nút "Viết thư", khung "Ngày mở thư", nút "Niêm phong" (chỉ sáng viền) với câu "Trước ngày mở, bạn không đọc và không sửa lại được." Đã từng gửi thư thì không có.

**Chức năng mới mở**, mỗi thứ một lần, xếp theo thứ tự ưu tiên:

| Chức năng | Hiện khi | Ở đâu |
|---|---|---|
| Tưới cây | Lần đầu có ngày bị lỡ còn tưới được | Trang chủ |
| Thư đến ngày mở | Lá thư đầu tiên đến hạn | Trang chủ |
| Bó hoa của tháng | Có thẻ bó hoa (ngày 1 đến 3) | Trang chủ |
| Kỷ niệm | Đủ 30 ngày viết. Vào trang thì chỉ thêm cái hũ | Menu |
| Thư tương lai | Người mới, từ ngày viết thứ hai, chưa gửi thư nào | Menu |
| Ao sen | Đủ 30 ngày viết | Khu vườn lớn |
| Nhà kính | Đủ 60 ngày viết | Khu vườn lớn |
| Cây lớn có xích đu | Đủ 120 ngày viết | Khu vườn lớn |
| Con vật đầu tiên | Có con vật đầu tiên đang hiện | Khu vườn lớn |
| Kéo cảnh vật | Có cảnh vật đầu tiên đang hiện | Khu vườn lớn |
| Màu hiếm | Có màu hiếm đầu tiên | Khu vườn lớn |
| Cửa hàng | Đủ hạt mua con vật rẻ nhất đã mở, chưa mua lần nào | Menu, điện thoại thì ở khu vườn lớn |

Thêm ở phiên bản 30:

| Mã | Hiện khi | Chỗ sáng | Câu |
|---|---|---|---|
| `feat_reminder` | Đã viết đủ 5 ngày | Mục Cây nhắc nhở ở sidebar, điện thoại là ảnh đại diện | "Cây nhắc nhở đã lớn. Chạm vào đây để treo lời nhắc đầu tiên." Điện thoại: "Chạm ảnh của bạn, rồi chọn Cây nhắc nhở." |
| `feat_flower_drag` | "Tháng này" có ngày từ 2 bông | Một khóm hoa | "Kéo được từng bông. Kéo thử một bông xem. Đừng kéo xa quá, bạn ấy dỗi đấy." Kéo một lần là xong |
| `page_reminder` | Lần đầu mở trang Cây nhắc nhở đã mở khóa | 1. Nút "Viết lời nhắc" (chỉ sáng viền). 2. Một tờ giấy trên cây (chưa có thì bỏ). 3. Biển gỗ | 1. "Treo một lời lên cây. Lời động viên, lời cảm ơn, điều cần nhớ, gì cũng được." 2. "Giấy không ghi chữ. Chạm vào để đọc." 3. "Mọi thứ nằm dưới lòng đất. Chạm tấm biển để xuống xem danh sách." |
| `feat_apple_basket` | Ở trang Cây nhắc nhở, rổ đã mở, đã xem `page_reminder` | Rổ táo | "Rổ táo đã mở. Mỗi quả là một điều bạn tự hào. Chạm để vào trong." |
| `feat_daily_note` | Ở trang Cây nhắc nhở, vừa mở khóa Lời nhắc mỗi ngày | Nút bật tắt (chỉ sáng viền) | "Mỗi ngày một lời nhắc. Lần đầu mở web trong ngày, một lời sẽ hiện ra. Tắt hoặc bật ở đây." |
| `page_trash` | Lần đầu mở Đã xóa gần đây mà có ít nhất một tờ | 1. Tờ đầu tiên. 2. Nút "Còn … bên dưới" (chưa có thì bỏ). 3. Giỏ | 1. "Chạm một tờ để mở to. Khôi phục hoặc xóa hẳn nằm trong đó." 2. "Lướt lên xuống, hoặc bấm đây, để xem các tờ khác." 3. "Kéo giỏ ra hứng lá. Đầy rồi thì chạm thử." |
| `feat_day_group` | Ở Nhật ký của tôi có ngày từ 2 bài | Khối của ngày đó (chỉ sáng viền) | "Các bài cùng ngày nằm chung một khối." |

- Các mã mới hiện cho cả tài khoản đang dùng. Tài khoản có `seen_guides` trống không được tự đánh dấu đã xem các mã này.
- `feat_reminder`, `feat_flower_drag` theo luật một chỉ dẫn mỗi lần mở web. Các mã còn lại hiện khi vào trang, mỗi lần vào trang tối đa một phần.
- "Xem lại chỉ dẫn" hiện lại cả `page_reminder` và `page_trash` ở lần mở tới.
- Mỗi lần mở web chỉ hiện một chỉ dẫn chức năng mới. Lần nào đã có phần người mới hoặc phần bổ sung thì không hiện thêm.
- Bấm "Để sau" cũng tính là đã xem.
- Chức năng làm thêm sau này chỉ cần thêm một mục vào danh sách chỉ dẫn.
- **Xem lại:** Cài đặt có dòng "Xem lại chỉ dẫn". Bấm thì về trang chủ, đi lại 3 chỗ của phần bổ sung, và chỉ dẫn của trang Câu hỏi, trang Thư hiện lại ở lần mở tới.
- Đã xem thì nhớ trên Supabase, máy khác không hiện lại. Chưa tải được hồ sơ thì không hiện chỉ dẫn nào. Lỗi của phần chỉ dẫn không được chặn việc viết, lưu và mở trang.

### 2.26 Bình tưới hòa hôi (27/12/2026)

Món dùng một lần ở Cửa hàng, cứu một ngày bị lỡ để nối lại chuỗi. Khác với tưới cây miễn phí (mục 2.13).

- Giá 20 hạt. Mua và dùng không giới hạn, không có trong kho "Khu vườn của tôi", không bán lại được, không cần mở khóa.
- Mỗi bình cứu một ngày, không cần viết bù. Ngày được cứu cộng vào chuỗi hiện tại và chuỗi dài nhất, nên có tính để mở con vật và màu hiếm.
- Cứu được ngày trong 30 ngày trước hôm nay (giờ Hà Nội), nằm sau ngày đúng ngày đầu tiên và chưa được tính vào chuỗi. Gồm cả ngày đã viết bù mà không được tưới. Không cứu được hôm nay. Đã dùng thì không hoàn lại.
- Đất trống nằm trước ngày đúng ngày đầu tiên: hộp của ngày không có khung bình, mà ghi "Bạn bắt đầu viết từ ngày 25/12 nên ngày này không phải ngày bị lỡ. Bình tưới chỉ cứu được các ngày sau đó." Chưa có ngày đúng ngày nào thì không có câu này.
- Ngày được cứu mà không viết gì thì không tính là đã viết: không có dấu tick, không cộng vào số ngày đã viết, không có trong bó hoa. Hình là chậu nhỏ có mầm. Sau đó vẫn viết bù được, viết xong thì mọc nụ hoặc cây lá như thường.
- Ngày được cứu không tính vào điều kiện mở Chum nước và không chiếm lượt tưới miễn phí của tháng, kể cả khi viết bù sau đó.
- Cửa hàng: ô vòm thứ 6 màu `#bfe3ea`, bình đất nung có mặt cười, nhãn "Có 2 bình", bảng giá 20, dòng "Cứu một ngày bị lỡ". Từ 1024px là 6 ô một hàng, 768–1023px là 2 hàng 3 ô, điện thoại 2 cột. Ở 1536x695 không phải cuộn.
- Hộp của ngày: khung "Bình tưới hòa hôi". Ngày còn tưới miễn phí được thì khung tưới miễn phí đứng trước. Cứu xong nối tới hôm nay thì ghi chuỗi sẽ thành bao nhiêu ngày, còn ngày lỡ khác ở phía sau thì ghi còn mấy ngày. Nút: "Dùng 1 bình" khi có bình, "Mua và dùng, 20 hạt" khi chưa có, thiếu hạt thì khóa nút và ghi thiếu bao nhiêu. Bấm là dùng ngay.
- Dùng xong: bình nghiêng rót nước, chậu mầm mọc lên, báo số ngày liên tiếp mới, con vật và màu hiếm vừa mở nếu có. Bật "Giảm chuyển động" thì hiện ngay kết quả.
- Mất mạng thì báo lỗi, bấm lại không bị trừ hai lần.

### 2.27 Khóm hoa, cảm xúc của thư, hòm thư, Đã xóa gần đây (27/12/2026)

**Khóm hoa** (khu vườn "Tháng này", Lịch viết, hình trong hộp của ngày)

- Mỗi bài hoàn thành có chọn cảm xúc là một bông: đúng ngày thì hoa, viết bù thì nụ. Tối đa 3 bông.
- Thứ tự: bài đúng ngày trước bài viết bù, rồi bài dài hơn trước, bằng nhau thì bài hoàn thành sau đứng trước. Nhiều hơn 3 bài thì lấy 3 bài đầu. Bài đầu là **bông chính**, đứng giữa và to nhất.
- Độ dài là số ký tự của nội dung (`content_text`), không tính tiêu đề. Sửa hoặc xóa bài thì tính lại.
- Ngày đã có hoa hoặc nụ thì bài không chọn cảm xúc và câu trả lời không mọc thêm cây. Không bài nào có cảm xúc thì vẫn là một cây lá.
- Bó hoa của tháng, nhà kính, thống kê cảm xúc trong tháng chỉ dùng bông chính, mỗi ngày một bông. Bó hoa các tháng cũ có thể đổi màu theo quy tắc mới.
- Chạm thì cả khóm lắc, đếm một lần chạm hoa. Kéo thì chỉ bông được chạm đi theo tay (mục 2.28). Khách đậu ở bông chính. Hộp của ngày, chuỗi ngày, hạt giống không đổi.

**Cảm xúc của thư**

- Khi viết thư chọn một cảm xúc, khi trả lời chọn một cảm xúc khác, đều không bắt buộc, lấy từ danh sách cảm xúc của người dùng. Lưu cùng nháp.
- Niêm phong rồi thì không đổi được cảm xúc lúc viết. Cảm xúc lúc trả lời sửa lại được, kể cả khi không đổi chữ.
- Tem trên phong bì vẽ hoa của cảm xúc. Chưa trả lời: một tem, lúc viết. Đã trả lời: hai tem, bên trái lúc viết, bên phải lúc trả lời. Không chọn, và thư có từ trước, thì tem là cây lá. Có ở thư trên dây, danh sách "Đã mở", phong bì lúc bóc, trang "Đã xóa gần đây".
- Sửa một cảm xúc thì tem đổi theo. Cảm xúc của thư không làm hoa mọc, không vào thống kê tháng, không tính cho Cầu vồng.

**Hòm thư:** chỉ đếm thư chưa xóa, chưa mở và chưa tới ngày mở. Nhãn "3 thư đang chờ", không có thì "Không có thư đang chờ". Vẽ tối đa 5 lá.

**Đã xóa gần đây:** góc vườn mùa thu, có cây lá vàng mặt cười, lá rơi, giỏ mây. Nền ngày `#F3BF80`, đồi `#DD9A55` `#C07A40` `#8F5230`. Nền tối `#33263A`, đồi `#4A3346` `#3A2838` `#271B28`. Danh sách và tương tác theo mục 2.28.

### 2.28 Hoa, nhật ký gom ngày, thông báo, Đã xóa gần đây (phiên bản 30)

**Hoa** (khu vườn "Tháng này", Lịch viết, bông hoa hỏi chuyện ở trang Câu hỏi)

- Ngày có nhiều bông: chạm vào bông nào thì kéo đúng bông đó, các bông khác đứng yên. Chạm vào khoảng giữa các bông thì lấy bông gần nhất.
- Kéo xa hơn 190px (điện thoại 120px) rồi thả: bông bay về chỗ cũ và **dỗi** khoảng 4 giây: mày cau, mắt liếc, má phồng, miệng mím, quay đi, có hai nét phụng phịu. Chạm vào lúc đang dỗi thì hết dỗi và cười, không mở hộp của ngày. Nụ, cây lá, mầm không có mặt nên chỉ quay đi.
- Rê chuột lên bông nào thì bông đó lắc lư nhẹ liên tục, rời chuột thì thôi. Màn hình cảm ứng: giữ yên 0,3 giây thì bông lắc lư trong tay, di tay thì kéo đi. Giữ quá 0,6 giây rồi thả mà không kéo thì không mở hộp của ngày. Chạm nhanh vẫn mở như cũ.
- Bật "Giảm chuyển động" thì không lắc, không kéo, không dỗi.

**Nhật ký của tôi:** các bài cùng ngày nằm chung một khối nền `#F6F0DD` (tối `#2E4059`), ngày chỉ ghi một lần, có nhãn "3 bài". Ngày, tiêu đề, loại, bông hoa của khối thẳng hàng với ngày chỉ có một bài. Ngày có một bài giữ như cũ. Lọc, tìm, "Xem thêm" chạy như cũ: đang lọc thì chỉ gom các bài tìm thấy.

**Hộp báo sau khi hoàn thành bài** (theo các bài đã hoàn thành của ngày đó)

| Trường hợp | Tiêu đề | Hình |
|---|---|---|
| Bông đầu tiên của ngày | Giữ câu cũ ("Bông hoa ngày 27/12 đã nở", "Ngày 27/12 có thêm một nụ hoa") | Một cây |
| Bông thứ hai, thứ ba | "Ngày 27/12 có thêm một bông hoa nữa" (viết bù: "một nụ hoa nữa"), dòng dưới "Khóm hoa ngày này giờ có 2 bông." | Cả khóm |
| Từ bài có cảm xúc thứ tư | "Đã lưu thêm một bài cho ngày 27/12", "Khóm hoa đã đủ 3 bông, nên giữ 3 bài dài nhất trong ngày." | Cả khóm |
| Bài không có cảm xúc, ngày đã có hoa hoặc nụ | "Đã lưu thêm một bài cho ngày 27/12", "Bài không chọn cảm xúc nên không mọc thêm hoa." | Cả khóm |
| Bài không có cảm xúc, ngày đã có cây lá | "Đã lưu thêm một bài cho ngày 27/12" | Cây lá |

Không đếm được số bông (lỗi mạng) thì dùng câu cũ.

**Hũ:** hũ Kỷ niệm và hũ hạt giống ở Cửa hàng vẽ theo số thật. Kỷ niệm: tới 15 tờ thì vẽ đúng số, sau đó tăng dần, đầy 52 tờ khi có 365 tờ. Hũ chưa mở thì tính theo số ngày đã viết. Hạt giống: tới 10 hạt thì vẽ đúng số, đầy 34 hạt khi có 300. Bằng 0 thì hũ trống. Chưa tải được thì không vẽ, không báo sai là 0.

**Đã xóa gần đây**

- Mặc định Nhật ký bên trái, Thư bên phải. Đổi mục thì cả hàng trượt ngang (Nhật ký sang Thư: giấy đi sang trái, thư vào từ bên phải; ngược lại thì ngược lại), không mờ, không ngắt quãng, bấm liên tục vẫn mượt. Giấy và thư dưới đất trượt cùng lúc. Tải cả hai danh sách từ đầu nên đổi mục không hiện "Đang tải…".
- Nhật ký là tờ giấy vở có hoa héo dần, thư là phong bì có tem, dấu niêm phong, lá phủ dần. Bản thu nhỏ chỉ có tiêu đề và "Còn 12 ngày" (từ 3 ngày trở xuống màu đỏ).
- Mỗi lần hiện đúng một trang 2 hàng, không có tờ nào lộ nửa chừng hay mờ. Dưới danh sách: "Còn 5 tờ bên dưới", "Còn 10 tờ bên trên" (thư thì ghi "thư"), từ trang thứ ba có thêm "Lên đầu". Lăn chuột, vuốt dọc, phím mũi tên lên xuống sang đúng một trang, giống hệt bấm nút.
- Chạm một tờ thì nó phóng to từ đúng chỗ đó: tiêu đề, ngày, nội dung đầy đủ (chỉ nhật ký, cuộn được), số ngày còn lại, nút Khôi phục, Xóa hẳn và nút đóng. Thư không hiện nội dung, ghi "Thư còn niêm phong nên không xem được nội dung. Khôi phục thì thư trở lại như trước khi xóa." hoặc với thư đã mở "Khôi phục để đọc lại thư." Xóa hẳn vẫn hỏi lại.
- Không còn dòng "Đã khôi phục …" trên màn hình, chỉ giữ cho trình đọc màn hình. Không có bài hoặc thư thì để trống, không có thẻ giải thích.
- **Mặt đất:** số tờ giấy (mục Nhật ký) hoặc lá thư (mục Thư) nằm dưới đất bằng số đã xóa, tối đa 10. Giỏ không chứa sẵn lá hay thư.
- **Giỏ:** kéo được trong khung cảnh để hứng lá rơi, tối đa 12 lá. Chưa đầy mà chạm thì giỏ lắc. Đầy thì giỏ nhún, chạm vào thì lá bay tứ tung và con sóc nhỏ ló ra giữa tán cây, hoảng hốt khoảng 2,7 giây rồi thụt vào. Chùm lá che trước mặt sóc chỉ hiện lúc có sóc.
- **Gió:** giữ chuột hoặc ngón tay rồi lướt sát mặt đất thì lá, giấy, thư gần tay bay nhẹ lên rồi rơi lại, không văng khỏi màn hình. **Cây:** chạm thì rung và rụng thêm vài lá.
- Cảnh nằm phía sau, không chặn nút và danh sách. Chỉ chạy khi trang đang mở, ẩn tab thì dừng. Số lá trên đất có giới hạn. Bật "Giảm chuyển động": không có lá rơi, gió, sóc; đổi mục, đổi trang và mở tờ thì đổi ngay.
- Điện thoại: tiêu đề, danh sách và mặt đất nằm trong một màn hình, giỏ nằm hẳn trên menu dưới, tính cả safe-area.

### 2.29 Cây nhắc nhở (phiên bản 30)

Trang `/nhac-nho`, có sidebar và menu dưới. Nơi treo lời nhắc cho mình và cất điều mình tự hào. Hai loại đều do người dùng tự viết, web không tự thêm.

**Mở khóa**

| Phần | Điều kiện | Khi chưa đủ |
|---|---|---|
| Trang Cây nhắc nhở | Đã viết đủ 5 ngày, không cần liên tiếp | Mục ở menu kèm "3/5", trang là cây non có biển "3/5 ngày" và "Viết thêm 2 ngày nữa để cây lớn" |
| Rổ táo thành tựu | Chuỗi dài nhất từ 7 ngày | Rổ đậy, ghi "5/7 ngày" (chuỗi hiện tại), nút "Ghi thành tựu" bị khóa. Chạm rổ thì có hộp giải thích |
| Lời nhắc mỗi ngày | Từng có đủ 5 lời nhắc | "Viết đủ 5 lời nhắc để mở khóa. Bạn có 3/5." |

- Mở rồi thì giữ mãi: đã có lời nhắc hoặc thành tựu nào thì trang và rổ vẫn mở dù số ngày hay chuỗi tụt xuống; "Lời nhắc mỗi ngày" lưu cờ riêng, xóa bớt còn dưới 5 vẫn mở.
- Sidebar: nằm dưới Kỷ niệm. Điện thoại: trong menu tài khoản, dưới Cửa hàng.

**Trên cây**

- Tối đa 12 tờ giấy treo, không có chữ, màu theo loại, xếp từ trên xuống dưới: mới nhất ở trên. Lấy 12 lời mới nhất, nhưng loại nào có lời nhắc cũng có ít nhất một tờ.
- Chạm một tờ thì mở hộp đọc, có Sửa và Xóa (hỏi lại một lần, xóa hẳn, không vào Đã xóa gần đây). Khi có hơn 12 lời: chạm lại đúng tờ đó thì ra ngẫu nhiên một lời khác cùng loại, không lặp lại lời vừa xem.
- Giấy đung đưa nhẹ, trỏ chuột vào thì gần đứng yên, kéo được rồi thả thì đung đưa tắt dần. Chạm gần tờ nào nhất (trong 26px) thì nhận tờ đó.
- Hình phẳng như các trang khác: không đổ bóng, không chuyển màu, không giả 3D. Tán cây là các hình tròn. Cảnh có đồi, hàng rào, ghế gỗ, nấm, hoa, cỏ. Tỉ lệ ghế, biển, rổ so với cây theo bản mẫu. Có bản tối.
- Điện thoại: cây lùi ra xa để giữ dáng rộng, giấy, biển, rổ nhỏ theo.
- Loại lời nhắc: có sẵn "Nhắc mình", "Động viên", "Biết ơn". Thêm, đổi tên (tối đa 20 ký tự), chọn 1 trong 8 màu (`#FFE09A` `#F3B8C6` `#C9DDF5` `#DDE3B5` `#E3DAFF` `#F7C3A8` `#BFE3DA` `#FFFDF6`), xóa. Tối đa 12 loại, phải còn ít nhất một. Xóa loại thì lời nhắc của nó chuyển sang loại đầu tiên. Lời nhắc tối đa 200 ký tự.
- Nút "Viết lời nhắc" màu vàng, "Ghi thành tựu" màu `#F0957F`.

**Lòng đất** (`/nhac-nho?xem=duoi-dat`)

- Biển gỗ có mái và hai tấm mũi tên: "Lời nhắc" (vàng), "Thành tựu" (cam). Chạm tấm nào thì cảnh trượt dọc xuống lòng đất trong khoảng 1,1 giây và mở đúng phần đó. Nút "Lên mặt đất" trượt ngược lại. Không xuống bằng vuốt dọc, để không lẫn với cuộn danh sách.
- Có rễ cây, các lớp đất, sỏi, giun, kiến, bọ rùa, chuột chũi, củ mầm. Bảng ở giữa có hai phần Lời nhắc và Thành tựu, danh sách cuộn bên trong. Lời nhắc lọc theo loại, chọn được nhiều loại cùng lúc, có số lượng, "Bỏ lọc" và "Sửa các loại".

**Bên trong rổ táo** (`/nhac-nho?xem=ro-tao`)

- Chạm rổ thì cả cảnh phóng lại gần, mấy quả trên miệng chìm vào sau vành rổ, vách trước hạ xuống để lộ táo. "Về cây" thì chạy ngược lại. Táo không bao giờ lọt ra ngoài rổ. Ẩn sidebar và menu dưới khi đang ở trong rổ. Xung quanh rổ vẫn thấy trời, đồi, hàng rào, cỏ.
- Mỗi thành tựu là một quả táo vàng có sao, chạm để đọc: tên (tối đa 100 ký tự), ngày (không chọn ngày tương lai), kể thêm (tối đa 500 ký tự, không bắt buộc), có Sửa và Xóa. Mới nhất nằm trên cùng, quả mới rơi từ trên xuống.
- Nhiều táo thì quả nhỏ lại, nhỏ nhất 78px (điện thoại 54px), hết chỗ thì chia lớp: "Còn 9 quả bên dưới". Không có tiêu đề và khăn lót. Nút "Về cây" màu thẻ, không trùng màu rổ.

**Lời nhắc mỗi ngày**

- Lần đầu mở web trong ngày (giờ Hà Nội), khi tới trang chủ: xung quanh tối lại, tờ giấy thả dây xuống giữa màn hình với một lời nhắc ngẫu nhiên, nút "Ok". Bấm Ok thì về như thường. Cả ngày hôm đó không hiện lại, trên mọi máy.
- Có nút bật tắt "Lời nhắc mỗi ngày" ở góc trên trang Cây nhắc nhở, chỉ thấy sau khi mở khóa. Mặc định bật.
- Thứ tự khi trùng: lời nhắc mỗi ngày, hộp chào tháng mới, rồi mới tới chỉ dẫn. Đang gõ chữ hoặc đang có hộp khác thì đợi. Tải lỗi thì không hiện và không tính là đã xem.

Bật "Giảm chuyển động": giấy đứng yên, đổi cảnh ngay, tờ lời nhắc hiện ngay. Mọi phần dùng được bằng bàn phím.

### 2.30 Khóa nhật ký (mã hóa đầu cuối, giai đoạn 14)

Mẫu giao diện: https://claude.ai/artifact/MCfa1FxsP2NmfoKSPoy6Fn (`docs/mau-giao-dien/ma-hoa/index.html`).

- Dùng Web Crypto API của trình duyệt (không thêm thư viện mã hóa): mỗi tài khoản có một chìa dữ liệu AES-GCM 256-bit ngẫu nhiên, mỗi lần khóa dùng IV 12 byte ngẫu nhiên mới, định dạng `enc1:<key_id>:<base64(IV + dữ liệu)>`. Chuỗi rỗng và null giữ nguyên. Không gắn `user_id` vào dữ liệu khóa để khôi phục sao lưu (đổi `user_id`) vẫn mở được.
- Khóa chìa dữ liệu bằng mật khẩu (PBKDF2-SHA-256, 600.000 vòng, salt 16 byte, normalize NFC) và bằng mã khôi phục 24 ký tự Crockford Base32 (120 bit, HKDF-SHA-256 có salt; khi nhập bỏ dấu cách/gạch, không phân biệt hoa thường, `O→0`, `I/L→1`).
- Các cột được khóa: `entries`/`entry_versions` (`title`, `content` dạng `{"draftKey", "enc"}`, `content_text`), `answers` (`content`), `letters` (`title`, `reply`), `letter_contents` (`content`), `drafts` (`title`, `content`), `notes` (`content`), `achievements` (`title`, `detail`), `categories`/`moods`/`note_kinds` (`name`). Không khóa ngày giờ, trạng thái, màu, hoa, mặt, thứ tự, tên hiển thị, email.
- `KeyGate` bọc ngoài mọi Provider đọc dữ liệu: máy đã mở giữ chìa trong IndexedDB theo `user_id` và `key_id` (bị chặn thì giữ trong RAM). Mở khóa theo thứ tự: chìa trên máy -> mật khẩu vừa đăng nhập (thử cả bản đang chờ) -> hỏi mật khẩu hoặc mã.
- Khóa bài cũ an toàn: đọc từng dòng -> khóa -> mở thử và so khớp từng chữ với bản gốc -> gọi `reencrypt_row` (kiểm tra khớp bản gốc, không đổi timestamp, không sinh bản cũ) -> so lại bản trả về. Thư niêm phong chỉ lấy qua `get_sealed_letter_for_lock` khi chưa khóa xong hoặc đang mở lại chìa cũ. `finish_lock` chỉ ghi `locked_at` khi database đếm 0 dòng chữ thường còn lại.
- Nhắc kiểm tra mã khôi phục sau 90 ngày ở trang chủ (xếp sau lời nhắc mỗi ngày và hộp chào tháng mới, trước chỉ dẫn); bấm "Để sau" thì 7 ngày sau nhắc lại.
- Mất hết mật khẩu cũ, mã cũ và máy cũ: chọn "Bắt đầu nhật ký mới" chuyển chìa cũ thành `archived` và tạo chìa `active` mới; hoa, chuỗi ngày, hạt giống, con vật giữ nguyên; bài cũ giữ nguyên ở dạng đã khóa, trang Nhật ký hiện khung "X bài cũ đang khóa" + nút "Nhập mã cũ" để mở và khóa lại bằng chìa mới khi tìm thấy.
- Bài bị hỏng dữ liệu không mở khóa được: danh sách hiện "Không mở khóa được bài này", bài khác vẫn đọc được; trang sửa chặn tự lưu tuyệt đối không ghi đè.

- **Bảo vệ dòng đang khóa hoặc bị hỏng:** dòng có `_locked` hoặc `_corrupted` không bao giờ bị coi là dòng trống, không tự xóa hay ghi đè ở giao diện lẫn ở database (`zz_protect_archived` chặn UPDATE trực tiếp đổi cột chữ đang khóa bằng chìa `archived`, trừ `reencrypt_row`; riêng cột `name` của loại/cảm xúc được đổi khi người dùng đặt tên mới, còn chỉ đổi màu/hoa thì không gửi `name`). Bảng `drafts` thêm cột `archived_key_id` với partial unique index (`archived_key_id is null`) để người dùng viết được nháp mới bên cạnh nháp cũ đang khóa; khi mở lại bằng mã cũ mà ô đó đã có nháp mới thì nháp cũ tự chuyển sang bài nháp nhật ký có ngày của nháp cũ, giữ đủ cả hai bản. Nếu mất mạng giữa lúc khóa lại nháp cũ và chuyển sang bài nháp nhật ký, `promoteReencryptedArchivedDrafts` tự chuyển nốt ở lần mở lại hoặc lần đăng nhập sau (dùng `draftKey` theo `id` nháp để không tạo trùng, kiểm tra khớp chữ trước khi xóa dòng `drafts`, không chạm vào nháp còn khóa bằng chìa `archived`).
- **Hai máy bật khóa cùng lúc & mất mạng khi đổi mã / đổi mật khẩu:** nếu máy khác đã tạo chìa với `key_id` khác, máy sau hiện cảnh báo bỏ mã vừa cất (2 nút "Tôi có mã trên máy kia", "Tạo mã mới"); nếu cùng `key_id` (mất trả lời mạng) thì đi tiếp. Tạo mã mới mất mạng tự kiểm tra lại `user_keys`, không rõ kết quả thì dặn giữ CẢ mã cũ và mã mới kèm nút "Kiểm tra lại". Đổi mật khẩu mất mạng giữ bản `pw_pending_*` và báo chưa biết kết quả; lần đăng nhập sau bản nào mở được thì tự dùng làm bản chính.
- **Không bị kẹt ở KeyGate:** mọi màn của `KeyGate` đều có nút "Đăng xuất" (còn bản tạm chưa lưu thì vẫn cảnh báo); màn mở khóa có nút "Tôi không mở được" (xác nhận mật khẩu hiện tại rồi mở luồng nhập mật khẩu cũ / mã / "Tôi không còn cả hai"). `TextDecoder('utf-8', { ignoreBOM: true })` giữ nguyên `U+FEFF` ở đầu chuỗi; chuẩn hóa lone surrogate khi mã hóa chữ mới (Postgres UTF-8 không lưu được lone surrogate nên dữ liệu cũ không có loại ký tự này).

## 3. Các màn hình

| Màn hình | Đường dẫn | Nội dung chính |
|---|---|---|
| Đăng nhập | `/dang-nhap` | Email, mật khẩu, link đăng ký |
| Đăng ký | `/dang-ky` | Tên, email, mật khẩu, nhập lại mật khẩu |
| Trang chủ | `/` | Cảnh theo giờ, câu hỏi chính của hôm nay, khu vườn tháng này, chuỗi ngày, thư đến hạn, thanh mốc, khách ghé vườn, thẻ bó hoa và hộp chào tháng mới (ngày 1 đến 3), lời nhắc mỗi ngày. Cảnh thứ hai: khu vườn lớn (`/?xem=vuon`) |
| Nhà kính | `/nha-kinh` | Không có sidebar. Bó hoa của 12 tháng, chuyển năm, bó đặt trên bàn |
| Ao sen | `/ao-sen` | Không có sidebar. Cảnh dưới nước, bảng "Đồ của ao" (mục 2.18) |
| Cửa hàng | `/cua-hang` | Kệ 5 nhân vật, cách có hạt giống (mục 2.19) |
| Kỷ niệm | `/ky-niem` | Hũ giấy, rút ngẫu nhiên, ngày này, đã ghim (mục 2.24) |
| Cây nhắc nhở | `/nhac-nho` | Lời nhắc treo trên cây, rổ táo thành tựu (`?xem=ro-tao`), danh sách dưới lòng đất (`?xem=duoi-dat`) (mục 2.29) |
| Danh sách nhật ký | `/nhat-ky` | Tìm, lọc, danh sách theo tháng, bài cùng ngày nằm chung một khối |
| Đã xóa gần đây | `/da-xoa` | Mở từ menu tài khoản, danh sách nhật ký và danh sách thư. Hai phần Nhật ký và Thư, tờ thu nhỏ, chạm để mở to (mục 2.28). Thư không hiện nội dung. Đường dẫn cũ `/nhat-ky/da-xoa` chuyển sang trang này |
| Bản cũ | `/nhat-ky/:id/ban-cu` | Mở từ trang đọc và trang viết. Danh sách theo giờ, xem trước, khôi phục |
| Viết, sửa bài | `/nhat-ky/viet`, `/nhat-ky/:id/sua` | Không có sidebar. Thanh định dạng, ngày, loại, cảm xúc, tự lưu. Nền theo cảm xúc đang chọn |
| Đọc bài | `/nhat-ky/:id` | Nội dung trên tờ giấy, nền theo cảm xúc của bài, nút bản cũ, sửa và xóa, bài trước, bài sau |
| Câu hỏi mỗi ngày | `/cau-hoi` | 4 ngày gần nhất, ô trả lời, các câu đã trả lời |
| Danh sách thư | `/thu` | Đến ngày mở, đang niêm phong, đã mở |
| Viết thư | `/thu/viet` | Tiêu đề, nội dung, ngày mở |
| Mở thư | `/thu/:id` | Lần đầu: chạm dấu niêm phong để bóc. Sau đó: thư và ô phản hồi |
| Lịch viết | `/lich` | Khu vườn dạng lịch tháng, chuyển tháng, chuỗi ngày, cảm xúc. Tháng đang xem nằm trên địa chỉ (`?thang=2026-12`). Nút mở bó hoa của tháng, 5 mốc nhân vật |
| Cảm xúc của tôi | `/cam-xuc` | Danh sách cảm xúc, tạo và sửa hoa, xem trước, bật lại cảm xúc đã ẩn |
| Thông báo | `/thong-bao` | 3 loại ở mục 2.6 |
| Tài khoản | `/tai-khoan` | Ảnh đại diện, tên, email (chỉ xem), đổi mật khẩu |
| Cài đặt | `/cai-dat` | Dòng mở trang Tài khoản, loại nhật ký, cảm xúc, nhân vật của tôi, xem lại chỉ dẫn, sao lưu, đăng xuất. Đăng xuất luôn nằm cuối |

Menu tài khoản: ở cuối sidebar chỉ hiện ảnh đại diện và tên, không có chữ "cài đặt" (khác ảnh mẫu). Bấm vào ảnh hoặc tên thì mở menu ngay phía trên, gồm Tài khoản, Cảm xúc của tôi, Đã xóa gần đây, Cài đặt, Đăng xuất. Dưới 768px có thêm Lịch viết, Cửa hàng và Cây nhắc nhở ở đầu. Trên điện thoại, bấm ảnh đại diện ở góc phải trang chủ thì mở cùng menu này, xổ xuống dưới. Các mục khai báo trong một danh sách để sau này thêm mục mới dễ dàng.

Hộp thoại: thêm loại, xóa bài, xóa hẳn bài, xem trước bản cũ, xóa thư, xóa hẳn thư, bỏ nháp thư, xóa loại, ẩn cảm xúc, khôi phục nháp (Viết tiếp, Viết bài mới, Bỏ bản nháp), xác nhận niêm phong, thư chưa đến ngày, hoa vừa nở, vừa mọc cây lá (hai hộp này có chuỗi ngày và nút "Xem khu vườn"), hộp của ngày, lịch chọn ngày, xem câu trả lời cũ, bó hoa của tháng, khu vườn của tôi, cảnh vật vừa mở, bán lại, đủ số tài khoản. Mất mạng khi đang viết không dùng hộp thoại che trang, chỉ dùng dải thông báo nhỏ có nút "Thử lưu lại" (khác ảnh mẫu).

## 4. Giao diện

- Font: Plus Jakarta Sans (có tiếng Việt). Chữ thường 15px, nội dung bài 17–19px, tiêu đề trang 28px. Trang chủ từ 768px: lời chào 19px, câu hỏi 42px; điện thoại: 16px và 28px. Câu dài trên 80 ký tự thì chữ nhỏ hơn.
- Bo góc: thẻ và sidebar 28px, nút bo tròn hoàn toàn, ô nhập 16px. Sidebar nổi, cách mép 16px.
- Nút và vùng bấm cao tối thiểu 44px. Icon nét mảnh dạng SVG, không dùng emoji.
- Danh sách chọn (lọc tháng, lọc cảm xúc, chọn loại) là danh sách tự vẽ, cùng kiểu với menu tài khoản, không dùng `<select>` của trình duyệt.
- Chọn ngày của bài và ngày mở thư dùng lịch tự vẽ, không dùng `<input type="date">`. Ngày không hợp lệ bị khóa. Có nút chuyển tháng và chuyển năm. Dùng được bằng phím mũi tên. Lịch của bài nhật ký có chấm nhỏ ở ngày đã viết.
- Đồi, mặt trời, hoa đều vẽ bằng SVG trong code, không dùng file ảnh. Hoa ở hàng trước đung đưa nhẹ. Tắt chuyển động khi thiết bị bật "Giảm chuyển động".

**Màu chung**

| Vai trò | Sáng | Tối |
|---|---|---|
| Nền trang | `#F1F0EB` | `#1D2A40` |
| Thẻ, sidebar, nền trang viết | `#FFFDF6` | `#26364D` (nền trang viết khi đang tải: `#1D2A40`) |
| Ô nhập, thanh công cụ | `#F6F0DD` | `#26364D` |
| Chữ chính / phụ | `#23211D` / `#6B675F` | `#F8F2E2` / `#B9C2CF` |
| Mục đang chọn | `#F1EDDD` | `#3A4D68` |
| Viền | `#DAD7CD` | `#4B5E7A` |
| Nút chính (chữ `#23211D`) | `#FDBB2E` | `#FDBB2E` |
| Thẻ nổi bật (chữ `#23211D`) | `#FFD069` | `#FFD069` |
| Dấu niêm phong, số báo | `#74443A` | `#74443A` |
| Nút xóa | `#A5301F` | `#A5301F` |

**Hiệu ứng nút** (màu chuyển trong 150ms, con trỏ thành hình bàn tay)

| Kiểu nút | Di chuột | Nhấn |
|---|---|---|
| Nút vàng (chữ `#23211D`) | `#F0A81A` | `#E0980C` |
| Nút viền | nền "Mục đang chọn", viền màu chữ phụ | nền "Mục đang chọn", viền màu chữ chính |
| Nút xóa màu đỏ | `#8A2618` | `#741E12` |
| Nút chỉ có icon, ảnh và tên ở sidebar, mục trong menu | nền "Mục đang chọn" | nền "Mục đang chọn" |

- Nút có nền cũ quá giống màu "Mục đang chọn" thì dùng màu đậm hơn: `#E2D9BA` ở nền sáng, `#4B5E7A` ở nền tối.
- Nút đang bị khóa không đổi màu và không hiện bàn tay. Màn hình cảm ứng chỉ đổi màu khi nhấn, thả tay thì trở về màu cũ.

**Cảnh trang chủ**

| Cảnh | Trời | Mặt trời/trăng | Đồi, từ xa đến gần |
|---|---|---|---|
| Sáng | `#CBE4E6` | `#FDBB2E` | `#CFE09A` `#9FBE5A` `#5F8A35` `#3F6826` |
| Trưa | `#FFD069` | `#F58A1F` | `#D2D480` `#A9B84A` `#6E8430` `#4C6122` |
| Hoàng hôn | `#F6A868` | `#FFE3A3` | `#D98A5B` `#A9643F` `#6E4634` `#472F2A` |
| Tối | `#1D2A40` | `#FBEFC9` | `#35506A` `#2A4256` `#1F3342` `#15242F` |

**Màu chữ ở trang chủ.** Lời chào nằm trên nhãn cây màu `#FFF1CF` có dây treo, chữ nét vừa (600), chỉ có "Chào buổi …, tên", không có thứ và ngày tháng

| Cảnh | Câu hỏi chính | Lời chào |
|---|---|---|
| Sáng | `#2F5219` | `#4A6B24` |
| Trưa | `#2C4A12` | `#A34A0A` |
| Hoàng hôn | `#4A2413` | `#8C3422` |
| Tối | `#FDBB2E` | `#3D4C8C` |

**Phụ kiện cây cỏ** (hình trong `giai-doan-7/hinh-ve.html`)

| Phụ kiện | Chỗ đặt | Quy tắc |
|---|---|---|
| Bụi cỏ, nấm, sỏi, hoa dại | Khoảng trống giữa hai ngày ở khu vườn trang chủ | Vị trí cố định, nhỏ hơn cây, không có mặt cười. Từ 768px khoảng 12 món, điện thoại 4 món |
| Chậu cây mặt cười | Không dùng nữa | Bỏ từ giai đoạn 11 để sidebar gọn. Kỷ niệm nằm dưới Lịch viết, trên Cửa hàng |
| Cành lá | Không dùng nữa | Bỏ từ phiên bản 30, lời chào là nhãn cây |
| Biển gỗ | Thay tiêu đề "Khu vườn tháng ..." ở Lịch viết | Chữ tên tháng là chữ thật, vẫn là tiêu đề của trang. Cột cắm xuống đất **phía sau hàng rào**: hàng rào che cột, chân cột không bao giờ lộ ra lơ lửng. Tấm biển nằm hẳn phía trên ngọn rào. Mũi tên chuyển tháng nằm hai bên biển, thẳng hàng với tấm biển, không chạm hàng rào và mặt trời |

- Phụ kiện là hình trang trí: đứng yên, không nhận chạm, không nhận phím Tab, trình đọc màn hình bỏ qua, không che số ngày, cây, chữ và khách. Có màu cho bản tối.
- Số của ngày hôm nay ở khu vườn trang chủ nằm trên miếng nền vàng `#FDBB2E`, chữ `#23211D`.
- Hoa màu kem `#F6EBCF` trên nền sáng có viền `#CDB67E` để không chìm vào nền. Bản tối không cần viền.

**Nền theo cảm xúc** (trang viết, sửa và đọc nhật ký)

- Màu nền pha từ màu hoa của cảm xúc với `#FFFDF6` (tối: `#1D2A40`) bằng `color-mix`, nên cảm xúc tự tạo cũng có nền riêng. Hoa màu kem thì ban ngày dùng `#D9C48A` để pha.

| Chỗ | Tỉ lệ màu hoa, sáng | Tối |
|---|---|---|
| Nền trang viết | 20% | 9% |
| Thanh công cụ, nút tròn, khung dưới của trang viết | 34% | 20% |
| Đồi ở trang viết | 30% | 14% |
| Thời tiết ở trang viết | 46% | 26% |
| Nền trang đọc | 38% | 16% |
| Thời tiết ở trang đọc | 12% | 30% |

- Thời tiết theo khuôn mặt: `cuoi` mặt trời, `nhe` mây, `thang` lá bay, `buon` mây và mưa nhỏ, `lo` gió.
- Hoa mọc hai bên đúng loài hoa, màu và khuôn mặt của cảm xúc. Chưa chọn cảm xúc: nền kem, cây lá, không có thời tiết.
- Phần chữ luôn nằm trên giấy màu "Thẻ" (`#FFFDF6`, tối `#26364D`), nên 6 màu chữ vẫn đọc rõ. Chữ trên nền pha 34% và 38% dùng màu "Chữ chính", không dùng "Chữ phụ".
- Đổi cảm xúc: màu nền chuyển trong 400ms, không tạo lại ô soạn thảo, không mất chữ và vị trí con trỏ. Bật "Giảm chuyển động" thì đổi ngay.
- Dưới 1024px: chỉ còn màu nền và hai bông hoa nhỏ. Bàn phím ảo mở thì ẩn hoa.
- Trang đọc: tờ giấy rộng tối đa 780px, dài theo nội dung, có miếng băng dính màu hoa; bông hoa lớn đứng trên đồi bên phải; "Bài trước", "Bài sau" là nút ở chân đồi. Điện thoại: hoa nằm giữa tiêu đề và tờ giấy như cũ.
- Hình ở hai trang này là trang trí đứng yên, không thuộc "Nền tương tác".

**Nền riêng của từng trang**

| Trang | Ý tưởng | Nền ngày | Nền tối | Mẫu |
|---|---|---|---|---|
| Danh sách nhật ký | Sổ gáy xoắn, mỗi bài dán hoa ép theo cảm xúc | `#3F6826`, lá `#4D7A31` | `#16291F`, lá `#1F382A` | D1, E1 |
| Câu hỏi mỗi ngày | Bông hoa lớn hỏi chuyện, câu hỏi trong bong bóng thoại | `#C6B5F5`, bong bóng `#D3C6F8` `#BBA8F0` | `#2F2852`, bong bóng `#3A3263` `#272045` | D2, E2 |
| Thư (danh sách, viết, mở, đọc) | Thư kẹp trên dây phơi, hòm thư mặt cười, giấy kẻ dòng | `#9CC3F5`, đồi như cảnh Sáng | `#12333D`, đồi `#28596A` `#1F4754` `#183843` | F1–F3, G1–G3 |
| Lịch viết | Vườn sau hàng rào, chuỗi ngày trong mặt trời | `#F3B8C6`, đồi như cảnh Sáng | `#3A2A4A`, đồi như cảnh Tối | D3, E3 |

- Hình trang trí nằm phía sau, không cuộn theo nội dung (trừ hòm thư). Chạm hoặc di chuột thì phản ứng, xem "Nền tương tác". Chữ luôn nằm trên thẻ, giấy, hoặc chỗ nền đủ tương phản.
- Hoa ép không có khi bài không chọn cảm xúc. Ngày đã trả lời câu hỏi dùng cây lá, không dùng hoa.
- Thư: mỗi dây tối đa 3 thư, hết thì thêm dây bên dưới. Trên điện thoại mỗi hàng một thư, không nghiêng.
- Điện thoại giữ màu nền, bớt hình trang trí. Lịch viết trên điện thoại và iPad dọc: mặt trời nhỏ hơn, ở góc phải trên hàng rào; số liệu và cảm xúc nằm dưới lịch. Dưới lịch không có dòng chú thích hoa, nụ, cây lá, vì hộp của ngày đã giải thích.
- Trang viết và đọc nhật ký có nền theo cảm xúc (bảng ở trên). Đã xóa gần đây có nền vườn mùa thu (mục 2.27). Bản cũ, Cảm xúc, Thông báo, Tài khoản, Cài đặt giữ nền trơn.

**Nền tương tác**

| Hình | Chạm | Giữ và kéo |
|---|---|---|
| Mây | Nhún mềm, 11 cục mây nhỏ như kẹo bông tỏa ra xung quanh, bay lơ lửng khoảng 4 giây rồi tan. Vài cục màu hồng nhạt (bản tối: tím nhạt). Không có gì rơi xuống. Hoa ở phía dưới rung nhẹ | Có vệt gió, mây trôi chậm theo tay, các mây khác nhích nhẹ, hoa ngả theo gió. Thả ra thì trôi thêm một chút rồi từ từ về |
| Mặt trời | 12 tia nắng bung ra và xoay, hai vòng sáng lan ra, hoa nghiêng về phía mặt trời | Dẻo như thạch, nhích tối đa 40px, thả ra thì nảy về |
| Mặt trăng | Bóng mờ lướt qua như trăng khuyết, bụi sao bay ra, hai vòng sáng | Như mặt trời |
| Sao | Nhấp nháy. Cứ 3 lần chạm sao thì có một sao băng | Không |
| Hoa trang trí | Lắc, nhắm mắt cười, rơi vài cánh | Bay theo tay, nghiêng theo tốc độ. Thả ra thì bay về chỗ cũ |
| Bông hoa hỏi chuyện | Gật đầu hai lần, nhắm mắt cười | Như hoa trang trí |
| Hoa của từng ngày (khu vườn, Lịch viết) | Lắc, cười, rơi cánh. Nụ thì phồng, cây lá thì lắc, mầm thì nhún. Sau 0,6 giây mới mở hộp của ngày | Kéo riêng từng bông, kéo xa quá thì dỗi (mục 2.28). Chỉ là hiệu ứng, không đổi ngày của bài, không mở hộp |
| Lá chìm (Nhật ký) | Rụng, chao xuống phía trước trang sổ, chỗ cũ mọc lá mới | Lá ở quanh tay ngả theo hướng kéo |
| Bong bóng chìm (Câu hỏi) | Phồng nhẹ | Không |
| Hòm thư | Cửa mở xuống, thư ló ra, có nhãn số thư. Chạm lại hoặc sau 5 giây thì đóng | Không |
| Thư kẹp trên dây | Mở hộp số ngày còn lại như cũ | Không |

- Di chuột: mây phồng rất nhẹ, sao to hơn, hoa nghiêng, cờ hòm thư nhích, lá ngả theo hướng chuột, thư trên dây đung đưa một lần. Hình kéo được thì con trỏ thành bàn tay nắm.
- Kéo bằng chuột: nhấn rồi di quá 6px. Kéo bằng ngón tay: giữ yên 0,3 giây rồi mới kéo. Vuốt ngay thì vẫn là cuộn trang. Giữ rồi thả mà không kéo thì vẫn tính là chạm, riêng hoa thì giữ quá 0,6 giây không mở hộp của ngày.
- Hòm thư chỉ đếm thư đang chờ tới ngày mở (mục 2.27). Vẽ tối đa 5 lá, nhãn ghi số thật, không có thì ghi "Không có thư đang chờ". Chưa biết số thư (đang tải, mất mạng) thì không mở cửa, để không báo sai là trống.
- Hình vẫn nằm phía sau. Không phủ lớp nào lên nút, ô chữ và nội dung. Có nút hoặc thẻ che ở trên thì hình không phản ứng.
- Vuốt để cuộn không tính là chạm. Chỉ chặn cuộn khi đang thật sự kéo một hình.
- Đang gõ (con trỏ ở trong ô chữ) thì mọi hình đứng yên.
- Hiệu ứng khi chạm kéo dài khoảng 1 đến 4 giây, xong thì trở về như cũ. Kéo xong thì hình tự về chỗ cũ. Không âm thanh, không lưu gì.
- Bật "Giảm chuyển động" thì không có hiệu ứng nào, kể cả đổi nét mặt, và không kéo được. Hộp của ngày mở ngay. Riêng hòm thư vẫn mở cửa, không có chuyển động, vì có thông tin số thư.
- Phím Tab không dừng ở hình trang trí. Ngày trong Lịch viết là dữ liệu nên vẫn dùng được bằng bàn phím.
- Mọi hình dùng chung một cách làm: một file nghe thao tác chạm, một file lo việc kéo, chuyển động khi chạm viết bằng CSS. Không thêm thư viện.

**Cảm xúc mặc định**

| Tên | Loài hoa (`flower`) | Màu | Khuôn mặt (`face`) |
|---|---|---|---|
| Vui | Hoa cúc, 8 cánh tròn (`cuc`) | `#FDBB2E` | cười (`cuoi`) |
| Bình yên | Hoa mai, 5 cánh tròn (`mai`) | `#C6B5F5` | cười nhẹ (`nhe`) |
| Bình thường | Cẩm tú cầu, viền 13 cánh nhỏ (`cam`) | `#F6EBCF` | bình thản (`thang`) |
| Buồn | Hoa sen, 8 cánh nhọn (`sen`) | `#8FB6EA` | buồn (`buon`) |
| Lo lắng | Hoa sao, 12 cánh nhọn mảnh (`sao`) | `#F0957F` | lo (`lo`) |

Ba màu còn lại để chọn: `#C9DB6A` `#F3B8C6` `#7CC4B4`.

**Màu khác**

- Lịch viết: nền vườn `#4C6122`, ô có cây `#6E8430`, đất trống `#7A5140`, hôm nay `#FDBB2E`, cây lá `#C9DB6A`.
- Loại nhật ký: `#F3D3CC` `#E3DAFF` `#DDE3B5` `#C9DDF5` `#FFE09A` `#E9E2D6`.
- Chữ khi viết có 6 màu, lưu theo tên, hiển thị theo nền để luôn đọc được:

| Tên lưu | Nền sáng | Nền tối |
|---|---|---|
| `mac-dinh` | `#23211D` | `#F8F2E2` |
| `do` | `#9A3B26` | `#F0957F` |
| `cam` | `#925400` | `#FDBB2E` |
| `xanh-la` | `#58690F` | `#C9DB6A` |
| `xanh-duong` | `#2A5CA0` | `#9CC3F5` |
| `tim` | `#6A45B5` | `#C6B5F5` |

**Bố cục theo chiều rộng**

- Từ 1024px (iPad ngang, laptop): sidebar trái và nội dung.
- 768–1023px (iPad dọc): vẫn có sidebar, cột phụ xuống dưới nội dung chính.
- Dưới 768px: bỏ sidebar, dùng thanh menu dưới gồm Trang chủ, Nhật ký, nút +, Thư, Kỷ niệm. Lịch viết, Cửa hàng, Cây nhắc nhở, Tài khoản, Cảm xúc và Cài đặt mở từ menu tài khoản (bấm ảnh đại diện), Câu hỏi mở từ trang chủ.
- Thêm web vào màn hình chính: có icon bông hoa, tên "Nhật ký", mở toàn màn hình (`public/manifest.webmanifest` và `apple-touch-icon`).

## 5. Công nghệ

| Phần | Chọn | Lý do |
|---|---|---|
| Giao diện | React + Vite, JavaScript | Phổ biến, ít cấu hình |
| Chuyển trang | React Router | Chuẩn thông dụng |
| CSS | Tailwind CSS | Sửa giao diện ngay trong file |
| Ô soạn thảo | TipTap | Có sẵn đậm, nghiêng, màu, danh sách |
| Đăng nhập, dữ liệu | Supabase gói Free | Có sẵn đăng nhập và Postgres |
| Đưa web lên mạng | Vercel gói Hobby | Link `*.vercel.app` miễn phí |
| Lưu code | GitHub | Vercel tự cập nhật khi có code mới |

Không viết server riêng: giao diện gọi thẳng Supabase, quyền truy cập do database kiểm soát.

Cấu trúc thư mục:

```
src/
  pages/        mỗi màn hình một file
  components/   phần dùng chung: Sidebar, BottomNav, Dialog, Editor, Flower, GardenScene...
  lib/          supabase.js, dates.js (giờ Hà Nội, chuỗi ngày), garden.js (trạng thái từng ngày)
supabase/
  migrations/   tạo bảng, phân quyền, nạp 365 câu hỏi
docs/           bản thiết kế, bộ câu hỏi, ảnh mẫu giao diện
CLAUDE.md       quy tắc cho Claude Code
GEMINI.md       cho Antigravity, đọc lại đúng quy tắc trong CLAUDE.md
process.md      nhật ký tiến độ
```

## 6. Dữ liệu

| Bảng | Cột chính |
|---|---|
| `app_settings` | `id` (=1), `max_users`, `question_start_date` |
| `profiles` | `id` (= id tài khoản), `display_name`, `avatar_kind` (`initial`/`flower`/`photo`), `avatar_flower`, `avatar_color`, `avatar_background`, `avatar_photo` (chuỗi `data:image/jpeg;base64,`, tối đa 100.000 ký tự, có thể trống), `show_characters` (mặc định `true`, trống coi như `true`), `table_bouquet` (tháng `YYYY-MM` của bó hoa trên bàn, có thể trống), `flower_taps`, `apple_drops` (số lần chạm hoa, số táo rụng, trống coi như 0), `pinned_notes` (các tờ đã ghim ở Kỷ niệm, có thể trống), `seen_guides` (các chỉ dẫn đã xem, có thể trống), `daily_note_on` (trống coi như bật), `daily_note_unlocked` (trống coi như chưa mở), `daily_note_day` (ngày gần nhất đã hiện lời nhắc), `month_greeted` (tháng `YYYY-MM` gần nhất đã hiện hộp chào) |
| `characters` | `id`, `user_id`, `kind` (`butterfly`/`bee`/`snail`/`bird`/`rabbit` và 8 cảnh vật ở mục 2.20), `unlocked_at`, `is_shown`, `rare_unlocked_at` (lúc mở màu hiếm, có thể trống), `uses_rare` (đang dùng màu hiếm, trống coi như không), `spot` (chỗ đặt của cảnh vật, trống là chỗ mặc định); mỗi người một dòng cho mỗi `kind` |
| `shop_items` | `kind`, `place` (`garden`/`pond`), `role` (`animal`/`decor`/`tool`), `price`, `min_days`, `position`. Bảng giá chung, migration ghi sẵn |
| `seed_log` | `id`, `user_id`, `reason` (`entry`/`answer`/`character`/`buy`/`sell`), `ref` (ngày, loại nhân vật hoặc mã món đồ), `amount` (cộng là số dương, trừ là số âm), `created_at`; không trùng (`user_id`, `reason`, `ref`) |
| `garden_items` | `id` (do web đặt), `user_id`, `kind`, `is_gift`, `is_shown`, `x` (0 đến 1, chỉ cho phụ kiện của ao), `used_day` (ngày đã cứu bằng Bình tưới hòa hôi, có thể trống), `created_at`. Nhân vật mua thêm, bình tưới hòa hôi và mọi đồ dưới ao. Con được tặng theo mốc vẫn nằm ở `characters` |
| `categories` | `id`, `user_id`, `name`, `color`, `is_default` |
| `moods` | `id`, `user_id`, `name`, `flower`, `color`, `face`, `position`, `is_hidden` |
| `user_keys` | `id`, `user_id`, `key_id`, `status` (`active`/`archived`), `pw_wrapped`, `pw_salt`, `pw_iterations`, `pw_pending_wrapped`, `pw_pending_salt`, `pw_pending_iterations`, `recovery_wrapped`, `recovery_salt`, `recovery_checked_at`, `locked_at`, `created_at`, `updated_at`; mỗi người đúng một chìa `active` |
| `entries` | `id`, `user_id`, `category_id`, `entry_date`, `title`, `content` (jsonb của TipTap hoặc `{"draftKey", "enc"}`), `content_text` (để tìm kiếm), `text_size`, `is_empty`, `text_mark` (HMAC-SHA-256), `mood_id` (có thể trống), `secondary_mood_ids`, `status` (`draft`/`done`), `published_at`, `updated_at`, `deleted_at` (trống nghĩa là chưa xóa) |
| `entry_versions` | `id`, `entry_id`, `user_id`, `title`, `content`, `content_text`, `text_size`, `is_empty`, `text_mark`, `saved_at` (lúc bản này được viết), `created_at` (lúc bị thay) |
| `backup_access` | `id` (=1), `token_hash` (bản băm SHA-256 của mã sao lưu) |
| `questions` | `position` (1–365), `topic`, `level`, `text`, `follow_up` (theo cột `so_thu_tu`, `chu_de`, `muc_do`, `cau_hoi`, `goi_mo` của file CSV) |
| `answers` | `id`, `user_id`, `question_date`, `question_position`, `content`, `answered_at`; mỗi người một dòng cho mỗi `question_date` |
| `letters` | `id`, `user_id`, `title`, `created_at`, `open_date`, `opened_at`, `reply`, `replied_at`, `deleted_at` (trống nghĩa là chưa xóa), `mood_id` (cảm xúc lúc viết), `reply_mood_id` (cảm xúc lúc trả lời), hai cột cảm xúc có thể trống |
| `letter_contents` | `letter_id`, `user_id`, `content` |
| `drafts` | `id` (do web đặt), `user_id`, `kind` (`answer`/`letter`/`reply`), `question_date` (cho `answer`), `letter_id` (cho `reply`), `title`, `content`, `open_date`, `mood_id` (cho `letter` và `reply`, có thể trống), `updated_at`; mỗi người một nháp thư, một nháp cho mỗi câu hỏi, một nháp phản hồi cho mỗi thư |
| `note_kinds` | `id`, `user_id`, `name` (tối đa 20 ký tự), `color` (một trong 8 mã màu ở mục 2.29), `position`. Tài khoản mới có sẵn 3 loại |
| `notes` | `id` (do web đặt), `user_id`, `kind_id`, `content` (1 đến 200 ký tự), `created_at`, `updated_at` |
| `achievements` | `id` (do web đặt), `user_id`, `title` (1 đến 100 ký tự), `happened_on`, `detail` (tối đa 500 ký tự), `created_at`, `updated_at` |

Quy tắc bắt buộc ở database, không chỉ ở giao diện:

1. Bật Row Level Security cho **mọi** bảng. Bảng của người dùng chỉ cho truy cập khi `user_id = auth.uid()` (`profiles` dùng `id = auth.uid()`). `questions` chỉ cho người đã đăng nhập đọc. `app_settings` chỉ cho đọc `question_start_date` qua hàm.
2. Nội dung thư nằm ở bảng riêng `letter_contents`. Quyền đọc chỉ có khi `open_date <= ngày hôm nay (giờ Việt Nam)` và thư chưa bị xóa. Nếu chỉ ẩn trên giao diện, người dùng vẫn xem được bằng công cụ của trình duyệt.
3. Niêm phong thư bằng hàm `seal_letter` (thay cho `create_letter`): ghi hai bảng và xóa nháp cùng lúc, có kiểm tra ngày mở từ ngày mai trở đi. Id của thư do web gửi lên, gọi lại với cùng id thì không tạo thêm thư. Không cho sửa trực tiếp `letters` và `letter_contents`.
4. Mở thư và lưu phản hồi bằng hàm `open_letter`, `save_reply`, có kiểm tra chủ thư, ngày mở và thư chưa bị xóa.
5. `published_at` và `answered_at` do database ghi ở lần hoàn thành đầu tiên. Sửa bài sau đó không đổi giá trị này. Nếu người dùng đổi `entry_date` của bài đã hoàn thành, trạng thái ngày tính theo ngày mới.
6. Trigger khi thêm `answers`: chặn ngày tương lai và ngày cũ hơn 3 ngày.
7. Trigger khi tạo tài khoản: chặn nếu đã đủ `max_users`; nếu không thì tạo `profiles`, loại "Cá nhân" và 5 cảm xúc mặc định. Trang đăng ký gọi hàm `signup_open()` trước để báo đúng lý do.
8. Không cho xóa hẳn dòng trong `moods`, chỉ đổi `is_hidden`. Mỗi tài khoản tối đa 10 cảm xúc đang dùng (`is_hidden = false`), chặn bằng trigger `limit_active_moods` (chống bấm đồng thời bằng khóa dòng `profiles`).
9. Tính là đúng ngày khi `published_at` hoặc `answered_at`, đổi sang giờ Việt Nam, trùng với ngày của bài.
10. Không ai xóa thẳng được `entries`. Xóa, khôi phục, xóa hẳn qua hàm `trash_entry`, `restore_entry`, `purge_entry`; `purge_entry` chỉ nhận bài của mình đang ở "Đã xóa gần đây". Bài có `deleted_at` thì không sửa được.
11. Hai bài của một người không được trùng `draftKey`, kể cả bài đã xóa.
12. `entry_versions` do trigger ghi, người dùng chỉ đọc được bản cũ của mình. Khôi phục qua hàm `restore_version`.
13. `pg_cron` chạy `clean_old_data` lúc 1 giờ sáng giờ Hà Nội, xóa hẳn bài đã xóa, thư đã xóa và bản cũ quá 30 ngày.
14. Hàm `backup_rows` chỉ đọc, phải có đúng mã bí mật. Mã chỉ nằm trong `.env.local` và Apps Script. Thêm bảng mới có dữ liệu người dùng thì phải thêm vào hàm này (bằng migration mới), `Code.gs`, `download.mjs` và `restore.sql`.
15. Không ai xóa thẳng được `letters`. Xóa, khôi phục, xóa hẳn qua hàm `trash_letter`, `restore_letter`, `purge_letter`; `purge_letter` chỉ nhận thư của mình đang ở "Đã xóa gần đây".
16. `updated_at` của `drafts` do database ghi. Web chỉ ghi đè nháp khi `updated_at` vẫn như lần cuối máy đó biết, khác thì hỏi giữ bản nào.
17. Hàm `get_written_days` trả về mọi ngày đã viết và mọi ngày đúng ngày của người đang đăng nhập, gộp trong một giá trị để không bị giới hạn 1.000 dòng. Chỉ đọc, bỏ qua bài nháp và bài đã xóa. Có thêm `late`: các ngày không đúng ngày nhưng được viết hoặc trả lời bù trong 3 ngày, kèm giờ hoàn thành sớm nhất. Chuỗi ngày và ngày được tưới tính từ kết quả này ở `src/lib/garden.js`.
18. `characters`: người dùng đọc, thêm dòng của mình (chỉ gửi `kind`) và đổi `is_shown`, `uses_rare`. Không sửa được `kind`, `unlocked_at`, `rare_unlocked_at`, không xóa được. Web tự thêm dòng khi chuỗi dài nhất chạm mốc hoặc đủ điều kiện ở mục 2.20, thêm lại thì database bỏ qua.
19. `seed_log` và `garden_items`: người dùng chỉ đọc dòng của mình, không thêm, sửa, xóa thẳng được. `shop_items`: người đã đăng nhập đọc được, không ai sửa. Mọi thay đổi đi qua các hàm ở dòng 20 đến 22. Các hàm này khóa dòng `profiles` của người gọi trước khi tính, nên bấm ở hai máy cùng lúc cũng không sai.
20. `collect_seeds()`: tìm trong `entries`, `answers`, `characters` những khoản chưa có trong `seed_log` thì thêm, trả về số hạt và các khoản vừa thêm. Gọi lại bao nhiêu lần cũng không cộng trùng.
21. `buy_item(id, kind, is_shown, x)`: gọi lại cùng `id` thì không mua lần nữa, kể cả khi món đó đã bán. Kiểm tra đủ hạt, đủ ngày viết (đồ dưới ao), đã mở khóa và chưa đủ 3 con (nhân vật), rồi trừ hạt và thêm món trong cùng một lần. Món dưới ao mà ao đã đủ chỗ thì tự vào kho. `sell_item(id)`: cộng nửa giá làm tròn xuống, xóa món, không bán được món tặng, gọi lại không cộng nữa.
22. `open_pond()`: đủ 30 ngày viết thì tặng 1 cá vàng nếu chưa từng tặng, trả về số hạt và đồ dưới ao. `update_item(id, is_shown, x)`: cất, thả, dời đồ, kiểm tra giới hạn 14 con vật và 12 phụ kiện. Giới hạn 8 con cùng hiện chỉ kiểm tra ở giao diện.
23. `get_special_progress()`: trả về các con số của mục 2.20 (trừ số ngày được tưới, tính ở `garden.js`). `add_taps(flowers, apples)`: cộng thêm số lần chạm, mỗi lần gọi nhận từ 0 đến 50.
24. Sao lưu có thêm `seed_log` và `garden_items`. `shop_items` không cần sao lưu vì migration tự ghi. Khôi phục file cũ chưa có hai bảng này vẫn chạy được.
25. `unlock_rare(kinds)`: ghi `rare_unlocked_at` cho các loài của mình chưa có, trả về các loài vừa mở. Chỉ nhận 5 loài vật. Đổi `uses_rare` thành đúng khi chưa mở màu hiếm thì database từ chối. Cột mới tự có trong bản sao lưu, không phải sửa `Code.gs`.

26. `characters.spot`: `{"x": 0.3, "y": 0.8}`, riêng đèn lồng là mảng 4 vị trí. `x` là tỉ lệ theo chiều ngang của cảnh (không tính sidebar), `y` theo chiều cao phần đất. Người dùng chỉ đổi được ở dòng của mình, database giới hạn 400 ký tự.
27. `profiles.pinned_notes`: danh sách dạng `entry:<id>` hoặc `answer:<id>`, mới nhất đứng đầu, database giới hạn 12. Không ghim bằng cách sửa `entries` hay `answers`, để không đụng tới việc tự lưu và bản cũ.

28. `profiles.seen_guides`: danh sách mã chỉ dẫn đã xem. Trống (null) nghĩa là tài khoản có từ trước giai đoạn 12, danh sách rỗng `{}` nghĩa là tài khoản mới. Cột không bắt buộc có giá trị, để khôi phục được file sao lưu cũ. Người dùng chỉ đổi được ở dòng của mình, database giới hạn 60 mục. Cột này tự có trong bản sao lưu, không phải sửa `Code.gs`.
29. `rescue_day(p_day, p_allow_buy)`: hàm `security definer` khóa dòng `profiles` trước khi kiểm tra. Nếu ngày `p_day` đã được cứu rồi thì trả về `already = true`, không trừ gì. Từ chối khi thiếu ngày, ngoài 30 ngày trước hôm nay (giờ Hà Nội), là ngày đúng ngày, hoặc không nằm sau ngày đúng ngày đầu tiên. Có bình chưa dùng thì ghi `used_day` cho bình cũ nhất; hết bình và `p_allow_buy = true` thì lấy giá từ `shop_items`, trừ hạt vào `seed_log` và thêm `garden_items` có sẵn `used_day` trong cùng một lần. Không ai ghi thẳng được `used_day`, không bán lại được món `role = 'tool'`. Unique index `(user_id, used_day)` khi `used_day` khác null.
30. `get_written_days`: giữ `written`, `on_time`, `late`, thêm `saved` là danh sách `used_day` của người đang đăng nhập xếp tăng dần.

31. `letters.mood_id`, `letters.reply_mood_id`, `drafts.mood_id` nối tới `moods` bằng cả `user_id` như `entries`, nên không gắn được cảm xúc của người khác. Chỉ ghi qua `seal_letter` và `save_reply` (thêm tham số `p_mood_id`, mặc định trống). Các cột này tự có trong bản sao lưu, không phải sửa `Code.gs`.
32. Hàm `text_length(entries)` trả về số ký tự của `content_text`, để khu vườn chọn bông chính mà không phải tải nội dung bài. Không thêm cột vào `entries`.
33. `note_kinds`, `notes`, `achievements`: người dùng đọc, thêm, sửa, xóa dòng của mình, không đụng được dòng của người khác. `notes.kind_id` nối tới `note_kinds` bằng cả `user_id`. `happened_on` không được là ngày tương lai (giờ Việt Nam).
34. `delete_note_kind(p_id)`: trong một lần gọi, chuyển lời nhắc của loại đó sang loại đứng đầu còn lại rồi xóa loại. Từ chối khi chỉ còn một loại. Không ai xóa thẳng được `note_kinds`.
35. Hiện lời nhắc mỗi ngày: web gọi `claim_daily_note()`, hàm so `daily_note_day` với ngày hôm nay (giờ Việt Nam), chưa có thì ghi và trả về đúng. Hai máy mở cùng lúc thì chỉ một máy được hiện. `claim_month_greeting()` làm tương tự với `month_greeted`.
36. Ba bảng mới có trong `backup_rows`, `Code.gs`, `download.mjs`, `restore.mjs`, `restore.sql`. Khôi phục file cũ chưa có `note_kinds` thì giữ lại 3 loại mặc định của tài khoản mới.
37. `user_keys`: bật RLS, chỉ đọc dòng của mình, không sửa/xóa trực tiếp; mọi ghi đi qua hàm RPC (`create_user_key` từ chối ghi đè chìa `active`, các hàm đổi bản khóa kiểm tra `key_id` và `updated_at`, không có hàm xóa chìa).
38. Trigger `zz_require_encrypted` trên 11 bảng văn bản: khi tài khoản đã có dòng trong `user_keys`, mọi lần ghi cột văn bản phải là `enc1:` hoặc rỗng (lỗi `"Web vừa có bản mới, hãy tải lại trang"`).
39. `entries` và `entry_versions` có `text_size`, `is_empty`, `text_mark` để `text_length`, `keep_old_version`, `stash_version`, `restore_version`, `trash_entry` hoạt động mà không cần đọc chữ.
40. `get_sealed_letter_for_lock`, `reencrypt_row`, `finish_lock` phục vụ khóa bài cũ và mở lại chìa `archived` an toàn. `backup_rows` và bộ sao lưu/khôi phục có thêm bảng `user_keys` (16 bảng).

Nháp của nhật ký lưu trong `entries`. Nháp của câu trả lời, thư và phản hồi lưu trong `drafts`. Phần chữ chưa gửi được lên Supabase thì giữ tạm trên trình duyệt, đăng xuất khi còn phần này thì phải hỏi lại. Nháp không có bản cũ, bỏ nháp là mất hẳn.

## 7. Giới hạn cần biết

- **Tạm dừng:** Supabase Free tạm dừng dự án nếu gần như không có hoạt động trong 1 tuần. Vào trang quản lý Supabase bấm Resume để bật lại.
- **Gói Free không có sao lưu của Supabase**, nên web tự sao lưu mỗi đêm sang Google Drive (mục 2.9). Mất dự án Supabase thì mất tối đa phần viết từ lần sao lưu gần nhất, khoảng một ngày. Bản cũ của bài không nằm trong file sao lưu.
- **Khôi phục phải đăng ký lại:** file sao lưu không có mật khẩu. Mọi người đăng ký lại bằng đúng email cũ rồi mới khôi phục được.
- **Dung lượng 500 MB.** Ước lượng: 5 KB mỗi bài, 2 bài mỗi ngày thì mỗi người dùng khoảng 4 MB một năm. 10 người dùng được hơn 10 năm, nên dung lượng không phải là điểm nghẽn.
- **Email:** dịch vụ email có sẵn của Supabase chỉ gửi cho thành viên dự án, nên chưa làm được "quên mật khẩu" tự động. Thay vào đó chủ dự án đặt lại bằng lệnh (mục 2.1), chỉ chạy được trên máy đã đăng nhập Supabase CLI. Muốn tự động thì cần nối thêm một dịch vụ gửi email.
- **Đăng xuất sau khi đặt lại mật khẩu không tức thì:** thiết bị đang mở web giữ một khóa dùng được tối đa 1 giờ, Supabase không thu hồi sớm được. Hết hạn thì web tự về trang đăng nhập.
- **Quyền riêng tư (từ giai đoạn 14):** nội dung nhật ký, câu trả lời, thư, nháp, lời nhắc, thành tựu, tên loại và cảm xúc được mã hóa đầu cuối trên máy người viết trước khi gửi lên Supabase; người quản lý database và file sao lưu mới không đọc được phần chữ này. Tuy nhiên:
  - Người quản lý web vẫn thấy **email, tên hiển thị, ngày giờ, số bài, độ dài bài (`text_size`), hoa/màu/mặt cảm xúc, chuỗi ngày, hạt giống, con vật**.
  - **Mật khẩu yếu** có thể bị dò nếu dữ liệu `user_keys` bị lộ (dù đã dùng PBKDF2 600.000 vòng).
  - **Người sửa được code web** về lý thuyết vẫn có thể cài mã lấy chữ khi người dùng mở web.
  - Các file sao lưu **cũ** chụp trước khi người dùng bật khóa vẫn còn chữ thường (xem quy tắc xóa file cũ trong `docs/huong-dan-sao-luu.md`).
  - Mất cả mật khẩu, mã khôi phục và máy còn chìa thì không ai mở lại được nhật ký cũ.
- **Hạt giống và nhân vật:** database tự kiểm tra hạt, giá và số ngày viết. Riêng số lần chạm hoa, táo rụng, việc mở khóa con vật, cảnh vật và màu hiếm do trình duyệt báo lên, nên người rành kỹ thuật có thể tự mở. Web dưới 5 người nên chấp nhận.
- **Khóa bí mật:** chỉ đưa khóa công khai của Supabase (publishable/anon key) vào giao diện. Không bao giờ đưa `service_role` hoặc secret key vào code hay GitHub.

## 8. Các giai đoạn

| # | Việc | Xong khi |
|---|---|---|
| 1 | Tạo dự án, khung giao diện, sidebar, menu dưới, cảnh nền theo giờ Hà Nội, đưa lên Vercel | Mở được link trên iPad và điện thoại, cảnh đổi đúng giờ |
| 2 | Tạo bảng, phân quyền, nạp câu hỏi, đăng ký và đăng nhập | Hai tài khoản thử không đọc được dữ liệu của nhau |
| 3 | Nhật ký: viết, tự lưu, đọc, sửa, xóa, loại, tìm và lọc; trang Cảm xúc của tôi; menu tài khoản; hiệu ứng nút; trang Tài khoản (đổi ảnh đại diện, tên, mật khẩu, chuyển từ giai đoạn 5) | Tắt trang giữa chừng vẫn còn nháp |
| 4 | Câu hỏi mỗi ngày; thư tương lai, cảnh bóc dấu niêm phong; nháp trên Supabase; "Đã xóa gần đây" cho thư và lối vào từ menu tài khoản; số thư đến hạn | Quá 3 ngày thì không trả lời bù được. Thư chưa đến ngày không lấy được nội dung, kể cả gọi thẳng API |
| 5 | Khu vườn ở trang chủ và lịch viết, chuỗi ngày, hộp của ngày; thông báo, tải về máy, bật lại cảm xúc, lịch chọn ngày; nền tương tác; kiểm tra trên các thiết bị; dọn tài khoản thử và `?gio=` | Đạt toàn bộ mục 9 |
| 6 | Khách ghé vườn (mục 2.10), bó hoa của tháng (mục 2.11). Làm trước phần dọn tài khoản thử và `?gio=` của giai đoạn 5 | Đạt các dòng của giai đoạn 6 ở mục 9 |
| 7 | Chỉnh giao diện: trang chủ, Câu hỏi, trang viết và đọc theo cảm xúc, Lịch viết, phụ kiện cây cỏ, Cài đặt, Cảm xúc, icon màn hình chính. Không đổi database | Đạt các dòng của giai đoạn 7 ở mục 9 |
| 8 | Phần A: tưới cây, thanh mốc, nhân vật và bật tắt (mục 2.10, 2.13, 2.14), mọi thay đổi database của giai đoạn này. Phần B: khu vườn lớn, nhà kính (mục 2.15, 2.16) | Đạt các dòng của giai đoạn 8 ở mục 9 |
| 9 | Phần A: mọi thay đổi database của giai đoạn này, hạt giống (mục 2.17), ao sen (mục 2.18), khu vườn lớn lướt ngang (mục 2.15), nút "Thử lại" cho bó hoa trên bàn. Phần B: cửa hàng, kho, bán lại (mục 2.19), cảnh vật (mục 2.20) | Đạt các dòng của giai đoạn 9 ở mục 9 |
| 10 | Cảnh cặp (mục 2.21), màu hiếm (mục 2.22), nhìn lại ngày này (mục 2.23) | Đạt các dòng của giai đoạn 10 ở mục 9 |
| 11 | Sửa lỗi 9B và 10; khu vườn lớn: bầu trời, xích đu, đèn, bụi cỏ, kéo cảnh vật (mục 2.15, 2.16, 2.20); cửa hàng mới (mục 2.19); Kỷ niệm (mục 2.24) | Đạt các dòng của giai đoạn 11 ở mục 9 |
| 12 | Chỉ dẫn trong web: người mới, tài khoản đang dùng, từng trang, chức năng mới mở, xem lại (mục 2.25) | Đạt các dòng của giai đoạn 12 ở mục 9 |
| 13 | Phiên bản 30: sửa phần còn lại của mục 2.27, mục 2.28, Cây nhắc nhở (mục 2.29), chỉ dẫn mới (mục 2.25) | Đạt các dòng của giai đoạn 13 ở mục 9 |
| 14 | Phiên bản 31: sửa lỗi khôi phục sao lưu (9 cảm xúc), mã hóa đầu cuối (mục 2.30), khóa bài cũ an toàn, sao lưu có `user_keys` | Đạt các dòng của giai đoạn 14 ở mục 9, kiểm tra 0 chữ thường trong DB và file sao lưu |

Làm xong và kiểm tra từng giai đoạn rồi mới sang giai đoạn tiếp theo. Tiến độ ghi trong `process.md`.

## 9. Danh sách kiểm tra

- [x] Tài khoản B không đọc, sửa, xóa được bài, câu trả lời, thư của tài khoản A.
- [x] Đủ số tài khoản thì không đăng ký thêm được.
- [x] Bài nháp không làm hoa nở.
- [x] Viết bù hôm qua: ngày đó mọc nụ, chuỗi không tăng. (Giai đoạn 8 đổi: ngày được tưới thì chuỗi có tăng, xem mục 2.13)
- [x] Chỉ trả lời câu hỏi: ngày đó mọc cây lá, chuỗi có tăng. Viết thêm nhật ký và chọn cảm xúc: cây lá thành hoa.
- [x] Ẩn một cảm xúc: không chọn được nữa, hoa cũ vẫn còn.
- [x] Đổi múi giờ của máy: cảnh nền và ngày vẫn theo giờ Hà Nội.
- [x] Đang viết lúc 18:30: nền chuyển tối, chữ không mất và vẫn đọc được.
- [x] Hôm nay chưa viết: chuỗi của hôm qua vẫn còn.
- [x] Viết lúc 23:59 và 00:01 giờ Việt Nam được tính vào hai ngày khác nhau.
- [x] Trả lời câu hỏi của 3 ngày trước được, của 4 ngày trước thì không.
- [x] Thư niêm phong: không xem, không sửa, xóa được.
- [x] Xóa thư rồi khôi phục: thư như cũ, thư chưa đến ngày vẫn không xem được nội dung.
- [x] Mất mạng lúc niêm phong rồi bấm lại: chỉ có một thư, đủ chữ.
- [x] Viết dở câu trả lời hoặc thư ở máy này, mở tiếp được ở máy khác.
- [x] Xóa một loại nhật ký không làm mất bài.
- [x] Xóa bài rồi khôi phục: nội dung, loại, cảm xúc, giờ hoàn thành như cũ. Bài đã xóa không làm hoa nở.
- [x] Xóa gần hết chữ rồi tự lưu: lấy lại được trong "Bản cũ".
- [x] Mất mạng khi đang viết không làm mất chữ.
- [x] Chuỗi dài nhất đúng khi có hơn 1.000 bài và câu trả lời.
- [x] "Viết bù" từ một ngày khi còn bản nháp: vẫn hỏi về nháp, nháp cũ không mất và không bị đổi ngày.
- [x] File tải về đủ mọi bài khi có hơn 1.000 bài, không có nội dung thư chưa mở, không có bài đã xóa.
- [x] Mất mạng khi đang gom dữ liệu tải về: báo lỗi, không ra file thiếu.
- [x] Đang gõ, mở lịch chọn ngày rồi đóng: chữ còn đủ, gõ tiếp được đúng chỗ.
- [x] Ẩn một cảm xúc rồi "Dùng lại": chọn được như trước.
- [x] Chạm hình nền không làm mất chữ, không đóng bàn phím ảo khi đang gõ. Cuộn trang không kích hoạt hình.
- [x] Kéo hoa của một ngày rồi thả: hoa về chỗ cũ, không mở hộp, ngày của bài không đổi.
- [x] Trên iPad: vuốt từ trên một hình thì trang cuộn, giữ yên rồi kéo thì hình đi theo và trang không cuộn.
- [x] Hòm thư hiện đúng số thư (0, 1, 5, hơn 5), không báo trống khi mất mạng.
- [x] Bật "Giảm chuyển động": không hình nào chuyển động.
- [x] Dùng được trên iPad ngang, iPad dọc, laptop, điện thoại.

Giai đoạn 6:

- [x] (Giai đoạn 8 đổi cách tính, xem dòng mới bên dưới) Chuỗi dài nhất 2, 3, 7, 30 ngày: có 0, 1, 2, 3 khách. Đứt chuỗi thì khách vẫn ở lại.
- [x] Dòng "vừa ghé vườn bạn" chỉ hiện đúng một lần cho mỗi mốc, không hiện lại khi viết thêm trong ngày hoặc khi đạt lại mốc cũ.
- [x] Có khách đậu trên hoa: chạm hoa vẫn mở hộp của ngày, chạm khách thì khách bay và không mở hộp.
- [x] Đầu tháng chưa có bông hoa nào: khách vẫn có chỗ đậu, không lỗi.
- [x] Khung tối: khách ngủ, có đom đóm. Bật "Giảm chuyển động": khách và đom đóm đứng yên.
- [x] Bó hoa của tháng chưa hết không lộ màu và cảm xúc. Sang 00:00 ngày 1 giờ Hà Nội thì mở.
- [x] Bó hoa có đủ mọi ngày đã viết, mỗi ngày đúng một cành (thử 1, 10 và 31 ngày).
- [x] Thẻ bó hoa ở trang chủ có vào ngày 1, 2, 3, không có vào ngày 4.

Giai đoạn 7:

- [x] Trang chủ chỉ có lời chào, ngày, câu hỏi chính và các nút. Lời chào và câu hỏi đúng màu ở 4 cảnh, tương phản từ 4,5:1.
- [x] Ở 1520x686 và 1440x900, trang chủ thấy đủ hàng cuối của khu vườn mà không phải cuộn, kể cả với câu hỏi dài nhất.
- [x] Phụ kiện không che số ngày, cây, chữ, khách ở 5 cỡ. Chạm vào phụ kiện không có gì xảy ra.
- [x] Trang viết: đổi qua 5 cảm xúc khi đang gõ, chữ còn đủ và gõ tiếp đúng chỗ. Tự lưu vẫn chạy.
- [x] Trang viết và trang đọc đúng với cảm xúc tự tạo (cả 8 màu), với bài không có cảm xúc, và ở bản tối.
- [x] Trang đọc với bài một dòng và bài rất dài đều gọn, không có khoảng trắng lớn, không chữ nào nằm trên hình.
- [x] Trang Câu hỏi không còn chữ "Chủ đề", danh sách "Đã trả lời" không lộ nội dung trả lời.
- [x] Lịch viết: tài khoản mới có một tháng thì không có mũi tên. Có nhiều tháng thì chuyển được hai chiều.
- [x] Lịch viết ở 5 cỡ: cột biển gỗ nằm sau hàng rào, tấm biển và hai mũi tên không chạm hàng rào, mặt trời.
- [x] Nút bó hoa đúng kiểu ở tháng này và tháng cũ.
- [ ] Icon bông hoa hiện khi thêm web vào màn hình chính.

Giai đoạn 8, phần A:

- [x] Lỡ một ngày rồi viết bù hoặc trả lời bù trong 3 ngày: chuỗi nối lại và cộng cả ngày đó. Bù vào ngày thứ 4 thì không.
- [x] Ngày bù thứ 3 trong cùng tháng không được tưới. Ngày cuối tháng viết bù ở tháng sau vẫn tính vào lượt của tháng có ngày bị lỡ.
- [x] Ngày trước ngày đúng ngày đầu tiên không được tưới.
- [x] Xóa bài viết bù: chuỗi tính lại, lượt được trả lại.
- [x] Bình tưới chỉ hiện ở ngày còn tưới được. Hộp của ngày ghi đúng hạn, số ngày chuỗi và số lượt còn lại.
- [x] Chuỗi dài nhất 2, 3, 7, 14, 30, 60: có 0, 1, 2, 3, 4, 5 nhân vật. Đứt chuỗi hoặc xóa bài thì nhân vật đã mở vẫn còn.
- [x] Người đã có chuỗi dài nhất từ 14: có ốc sên ngay lần đầu mở web.
- [x] Mỗi nhân vật mới chỉ báo một lần, kể cả khi mở hai tab.
- [x] Nhân vật chưa mở chỉ thấy hình xám. Tắt từng con, tắt tất cả: đúng ở máy khác.
- [x] Tài khoản B không đọc, thêm, sửa được dòng của A trong `characters`. Không ai xóa được, không đổi được `kind`.
- [x] Bản sao lưu có `characters`. Khôi phục được cả file mới và file cũ chưa có bảng này.
- [x] Trang chủ ở 1520x686 và 1440x900 vẫn không phải cuộn khi có thanh mốc và nút thư.

Giai đoạn 8, phần B:

- [x] Tổng ngày 13, 14, 30, 60, 120, 365: hiện đúng các món.
- [x] Chuyển cảnh bằng nút, dấu chấm và vuốt. Cuộn dọc, kéo hoa, kéo xích đu không làm chuyển cảnh. Nút quay lại và tải lại trang giữ đúng cảnh.
- [x] Chạm từng món và từng con vật: phản ứng đúng bảng, không con nào đứng trên mặt nước.
- [x] Nhà kính: tháng này không lộ màu và cảm xúc, tháng cũ đủ cành trong hộp, tháng tải lỗi không hiện thành chậu trống.
- [x] "Đặt lên bàn" ở máy này, mở ở máy khác thấy đúng bó.
- [x] Bật "Giảm chuyển động": mọi thứ đứng yên. Rời trang hoặc đổi cảnh: không còn vòng lặp nào chạy.
- [x] Đúng ở 5 cỡ và 4 cảnh.

Giai đoạn 9, phần A:

- [x] Mỗi ngày: bài đầu +5, bài thứ hai không cộng, câu trả lời +3, viết bù trong 3 ngày +2, trả lời bù +1, viết bù ngày thứ 4 không cộng.
- [x] Xóa bài: hạt không giảm. Viết lại cho ngày đó: không cộng thêm.
- [x] Gọi `collect_seeds` nhiều lần, ở hai tab cùng lúc: không cộng trùng. Hàm này lỗi hoặc mất mạng: bài vẫn lưu, lần sau được bù đủ.
- [x] Bài, câu trả lời, nhân vật có từ trước được cộng đúng một lần.
- [x] Mua hai lần cùng mã, mua ở hai máy cùng lúc khi chỉ đủ hạt cho một món: chỉ có một món, hạt không âm.
- [x] Bán: cộng đúng nửa giá làm tròn xuống, bán lại cùng mã không cộng nữa, cá vàng được tặng không bán được.
- [x] Tài khoản B không đọc, mua, bán, dời được đồ của A. Không ai ghi thẳng được `seed_log`, `garden_items`, `shop_items`.
- [x] Bản sao lưu có `seed_log`, `garden_items`. Khôi phục được file mới và file cũ, số hạt và đồ khớp.
- [x] Ao sen: 29 ngày chưa vào được, 30 ngày vào được và có 1 cá vàng. Từng món mở đúng mốc ngày.
- [x] Đủ 14 con vật hoặc 12 phụ kiện: món mua thêm nằm trong kho. Cất, thả, bán đúng số.
- [ ] Kéo phụ kiện rồi mở ở máy khác, ở cỡ màn hình khác: đúng chỗ. (Đã kiểm tra `update_item` lưu `x` và đồng bộ tỉ lệ `x=0.31` giữa 2 cửa sổ `1536x695` và `390x844` nối Docker; chưa kéo thử bằng ngón tay trên Safari iPad/iPhone thật)
- [x] Ao: "Giảm chuyển động" thì đứng yên mà vẫn mua, dời được. Rời trang không còn vòng lặp. Vào được bằng bàn phím.
- [x] Khu vườn lớn ở điện thoại và iPad dọc: bố cục như laptop, lướt hết được, không hình nào chen nhau. Vuốt từ mép trái mới về "Tháng này". Kéo xích đu cảnh không trôi. Từ ao, nhà kính quay lại đúng đoạn.
- [x] Nhà kính: một tháng tải lỗi thì kệ có "Thử lại", bấm thì hiện bó hoa. Bó hoa trên bàn của năm khác tải lỗi thì bàn có "Thử lại".
- [x] Đúng ở 5 cỡ, bản ngày và tối.

Giai đoạn 9, phần B:

- [x] Biển "Nhà kính" và "Ao sen" ở 390x844 không bị tiêu đề và nút che khi lướt.
- [x] Chỉ mua được loài đã mở khóa, tối đa 3 con một loài. Mua được khi vườn đủ 8 con, con mới nằm trong kho.
- [x] Mua và bán con vật khi mất trả lời mạng rồi bấm lại: không trừ, không cộng hai lần, màn hình khớp database.
- [x] Nút − / + và công tắc giống nhau ở mọi thiết bị. Khu vườn lớn tối đa 8 con, điện thoại ở trang chủ 3 con.
- [x] Nhiều con cùng loài không đậu chồng nhau, chạm con nào con đó phản ứng. Thỏ không băng qua ao.
- [x] Từng cảnh vật mở đúng điều kiện: thiếu một thì chưa mở, đủ thì mở, báo đúng một lần, được 10 hạt.
- [x] Món ẩn chưa mở không lộ tên, điều kiện, tiến độ trong nội dung và thuộc tính của trang.
- [x] Chạm hoa ở nhiều trang, ở hai máy được cộng chung. Kéo hoa không đếm. (Đã kiểm tra cộng đồng thời `add_taps` 7+5=12 trên Docker không mất lượt, unit test `tapMath.test.js` đạt)
- [x] Từng cảnh vật phản ứng đúng bảng, không che biển, bụi hoa, ao. Buổi tối đèn lồng sáng, không có cầu vồng.
- [x] Cửa hàng mở được trên điện thoại, đúng ở 5 cỡ, bản ngày và tối.

Giai đoạn 10:

- [x] 4 cảnh cặp chạy đúng, con khác tránh ra, chạm vào thì dừng. Rời cảnh, ẩn tab, sang tối: không còn vòng lặp hay con vật kẹt chỗ. (Ghi chú 27/12/2026: cảnh bướm và ong khi đó chưa chạy do lỗi thiếu dấu chấm phẩy sau `let ended = 0` ở `src/lib/pairScenes.js:204`, nay mới sửa và bật rule ESLint `no-unexpected-multiline`.)
- [x] Thiếu một con hoặc bật "Giảm chuyển động": không có cảnh cặp.
- [x] Chuỗi dài nhất 89 và 90: chưa có và có màu xanh biển. Đứt chuỗi hoặc xóa bài thì màu vẫn còn. Đổi màu ở máy này, máy khác thấy đúng. (Đã thử tài khoản `qa-89` trên Docker: 89 chưa có, viết ngày 90 mở xanh biển, xóa bài vẫn còn, đồng bộ 2 cửa sổ)
- [x] Không đổi được sang màu hiếm chưa mở, kể cả gọi thẳng API.
- [x] Phần "Ngày này" ở Kỷ niệm: có bài năm trước, tháng trước, cả hai, không có, ngày 31, bài đã xóa, bài nháp. Chấm đỏ hết sau khi mở trang. (thử bằng dữ liệu giả)
- [x] Khu vườn lớn ở 1536x695 và 1280x620: nóc nhà kính, khinh khí cầu, chim không nằm dưới hàng nút.
- [x] Trang chủ ở 1520x686 và 1440x900 không phải cuộn khi có thanh mốc và nút thư.
- [x] Khôi phục được file sao lưu cũ và mới.
- [x] Đúng ở 5 cỡ, bản ngày và tối.

Giai đoạn 11:

- [x] Viết bài và trả lời câu hỏi đúng lúc chuỗi chạm 90: hộp báo hiện bình thường, có dòng màu hiếm.
- [x] Khu vườn lớn không còn chữ "Nhà kính", "Ao sen". Bấm chuột, chạm và phím Enter vào hình vẫn mở đúng trang.
- [x] Tổng ngày 0, 19, 20, 39, 40, 59, 60: nhà kính đúng giai đoạn xây, lối đi luôn dẫn tới đó. (có test tự động cho cả 7 mốc)
- [x] Quay giữa "Tháng này" và "Khu vườn" trên điện thoại, iPad, laptop: còn giữ tay thì cảnh đi theo tay, lướt nhanh rồi thả mới sang hẳn, lướt chậm thì dừng được ở suối, không giật, không chớp hình của cảnh kia. Chạm suối có gợn nước và cá nhảy, nước không chảy lại từ đầu. (chủ dự án đã thử trên máy thật ngày 26/12/2026)
- [x] Bầu trời ở khu vườn lớn phản ứng như trang chủ. Vuốt trên điện thoại vẫn lướt cảnh.
- [x] Tắt đèn trong nhà kính: ngoài khu vườn cũng tắt, ngày và tối, tải lại trang vẫn vậy.
- [x] Xích đu đưa thì hai đầu dây trên đứng yên. Chim đậu trên ghế vẫn đi theo ghế. (thử bằng dữ liệu giả)
- [x] Bụi cỏ: bấm liên tục 10 lần trong 5 giây chỉ ra một con. Buổi tối chỉ có dế và ếch.
- [ ] Kéo từng cảnh vật rồi mở ở máy khác, cỡ khác: đúng chỗ, không nằm trong ao, nhà kính, dưới hàng nút. Mất mạng khi lưu thì về chỗ cũ. Con vật không nhảy chỗ sau khi kéo. (Đã kéo đủ 8/8 cảnh vật + 4 đèn lồng trên `1536x695`, đồng bộ `390x844`, ngắt mạng PATCH giữ nguyên DB, `guestsIntact=true`; chưa kéo thử bằng ngón tay trên iPad/iPhone thật)
- [x] Ghế, giỏ táo ở chỗ mới: thỏ tới đúng chỗ. "Đưa mọi cảnh vật về chỗ cũ" chạy đúng. (Đã sửa `getRabbitPath` đi vòng ao & `getAppleRollTarget` lăn vào trong khi sát mép phải, thêm unit test 5 cỡ và thử sát mép phải trên trình duyệt)
- [x] Hộp "Khu vườn của tôi" có hai tab, món ẩn chưa mở không lộ gì. Hộp báo món mới mở đúng tab.
- [x] Cửa hàng giống bản mẫu ở 5 cỡ và 1536x695, ngày và tối. Biển nằm chính giữa mái hiên, không có nút "Về khu vườn". Mua, bán, mất mạng như trước. Ao sen chưa mở thì nút bị khóa.
- [x] Kỷ niệm: 29 ngày chưa mở, 30 ngày mở. Rút không trùng tờ vừa xem, không ra bài nháp, bài đã xóa, bài hôm nay. Đủ mọi bài khi có hơn 1.000 bài. (Đã thử `qa-29` 29→30 ngày và `qa-main` 1.015 bài + 1.012 câu trả lời trên Docker: hiển thị đúng 2.027 mục, phân trang đủ ID, loại trừ nháp/đã xóa/hôm nay)
- [x] Ghim ở máy này, máy khác thấy. Đủ 12 thì báo. Xóa bài đã ghim rồi khôi phục: đúng.
- [x] Tài khoản B không đọc, sửa được `spot`, `pinned_notes` của A. Khôi phục được file sao lưu cũ và mới. (Đã đạt `test:db` và `npm run test:restore` cho 6/6 file trong `backups/`, file lớn 1.349 bài / 1.060 câu trả lời, và 2 file hỏng)
- [x] Menu dưới có Kỷ niệm, menu tài khoản có Lịch viết và Cửa hàng. Mọi link tới Lịch viết vẫn chạy.
- [x] Bông hoa ở nút "Khu vườn của tôi" trong Cửa hàng: hoa liền với thân, không bị cắt cánh, ở 5 cỡ, ngày và tối. (Đã thay `FlowerIcon` bằng `FlowerHead` trong `<g transform="translate(0 -46) scale(0.62)">`, chụp và mở xem ảnh ở 5 cỡ ngày/tối)
- [x] Khôi phục được file sao lưu do Google Apps Script tạo (tải từ Drive về `backups/tu-drive/`), có đủ `seed_log` và `garden_items`. (Đã kiểm tra ngoài máy này bằng `scripts/backup/check-restore.mjs` trên Postgres riêng chạy đủ migration, phần đăng nhập mô phỏng: file `dayseye-2026-12-27_034125.json.gz` do Google Apps Script tạo đạt 7/7 bước, đủ 12/12 bảng, có `seed_log`, `garden_items` (0 dòng) và cột `seen_guides`)

Giai đoạn 12:

- [x] Tài khoản mới: đủ 5 bước, làm tới đâu màn hình sáng lại tới đó, cuối cùng có một bài thật và một bông hoa. "Để sau", "Bỏ qua hết", Esc ở từng bước đều thoát được, web dùng bình thường. (Đã thử đủ 5 bước với cả 3 cách đóng hộp hoa: "Xong", "Xem khu vườn", Esc; "Để sau" bước 1 -> bước 4, bước 2 -> 3a, bước 3a -> 3b; "Bỏ qua hết" và Esc ở từng bước 1–5; ảnh chụp đã mở xem)
- [x] Tài khoản có từ trước: chỉ thấy hộp bổ sung, đúng một lần, bỏ chỗ đã dùng. Không thấy "Mới mở" cho chức năng đã có từ trước. (Đã thử tài khoản cũ 30 ngày `seen_guides=null`: hiện hộp bổ sung, tự đánh dấu sẵn chức năng đã mở trong DB)
- [x] Đang gõ, đang có hộp thoại, bàn phím ảo mở: không bao giờ bị làm tối. Không mất chữ, tự lưu vẫn chạy. (Đã thử gõ bài, câu trả lời và thư khi có chỉ dẫn trên Docker, không mất chữ; chưa giả lập bàn phím ảo thật trên iPad/điện thoại)
- [x] Chỗ sáng bấm và kéo được thật, chỗ tối không bấm được. Đúng ở điện thoại, iPad dọc, iPad ngang, laptop, ngày và tối, khi cuộn và xoay máy. (Đã thử vuốt ngang bước hai dấu chấm ở 390x844 cảm ứng chuyển sang khu vườn và sáng lại, vuốt bước khác đứng yên; đã thử 390x844, 820x1180, 1440x900)
- [x] Từng chức năng mới hiện đúng lúc, đúng một lần, mỗi lần mở web một cái. Xem ở máy này thì máy khác không hiện lại. (Đã thử đủ 12 chức năng mới ở 390x844, 820x1180, 1440x900 trên Docker, kể cả `feat_bouquet` giả lập ngày 01/01/2027 và `feat_letter_menu`: 38/38 đạt, tâm chỗ sáng trong khung, thẻ không đè, làm theo lưu `seen_guides`)
- [x] Trang Câu hỏi và trang Thư có chỉ dẫn ở lần đầu. Đã từng trả lời, đã từng gửi thư thì không có. (Đã thử đủ 3 bước `/thu`: 1/3 -> 2/3 -> 3/3 Niêm phong, thoát "Bỏ qua hết"/"Đã hiểu"/Esc ở từng bước đều lưu `seen_guides`, mở lại không hiện)
- [x] "Xem lại chỉ dẫn" ở Cài đặt chạy đúng. (Đã thử với tài khoản đã trả lời và đã gửi thư: đủ 3 chỗ trang chủ, rồi `/cau-hoi` và `/thu` mỗi trang hiện lại đúng 1 lần)
- [x] Mất mạng, không lưu được `seen_guides`, không tải được hồ sơ: web chạy bình thường, không kẹt màn hình tối. (Đã sửa `flushSeen` dừng khi đọc lỗi và lưu tiếp khi còn mã chờ, chức năng mới timeout 3 giây không đánh dấu đã xem)
- [x] Tài khoản B không đọc, sửa được `seen_guides` của A. Khôi phục được file sao lưu cũ và mới. (Đã đạt `test:db` mục 16 và `test:restore` cho file cũ nhất, mới nhất và file Docker có `seen_guides`)

Sửa giật khu vườn & thay bộ câu hỏi (27/12/2026):

- [x] Quay về trang chủ từ Thư, Cài đặt, Nhật ký, Cửa hàng (mạng trễ 150ms, 3 cỡ `390x844`, `820x1180`, `1440x900`): hiện ngay ngày, câu hỏi, 31 ngày khu vườn và con vật từ khung hình đầu; không có chữ "Đang tải"; hoa và câu hỏi không nhảy chỗ. Khu vườn lớn ổn định khi từ Cửa hàng quay lại.
- [x] Viết bài mới rồi về trang chủ: hoa mới hiện ngay. Đăng xuất rồi đăng nhập người khác: không thấy hoa, câu hỏi, con vật của người trước. Mất mạng về trang chủ: vẫn thấy khu vườn, không báo lỗi. Chỉ dẫn người mới và "Xem lại chỉ dẫn" vẫn chạy.
- [x] Thay câu hỏi 8–365 bằng migration `20261227100000_update_questions.sql` và đổi câu hỏi số 7 (27/12/2026) bằng migration `20261227104500_update_question_7.sql` (nay chỉ giữ nguyên câu 1–6). `questions` đủ 365 dòng khớp hoàn toàn `docs/cau-hoi-365.csv`, giữ nguyên `topic = 'Cảm xúc'` và `level = 'Sâu'` ở câu 7, số dòng `answers`/`entries`/`letters`/`drafts` không đổi (`3/6/2/0`). Đã xem ảnh câu dài nhất (152 và 1) ở `390x844`, `820x1180`, `1520x686` ngày/tối: không tràn, `1520x686` không phải cuộn.
- [x] Hết lóe Khu vườn lớn khi mở web hoặc quay về trang chủ (`.garden-view` ẩn khi `data-view` không phải `moving`/`garden`): kiểm tra `requestAnimationFrame` trên Docker (mở `/` và từ `/thu`, `/cai-dat`, `/nhat-ky`, `/cau-hoi` về `/`, mỗi trang 5 lần) ở `390x844`, `820x1180`, `1440x900` (CPU 1x và 4x) giảm từ 20–21 khung hình lỗi xuống **0** khung hình lỗi; bấm dấu chấm, vuốt dừng quãng suối, mở thẳng `/?xem=vuon`, giả lập lỗi tải dữ liệu và bật "Giảm chuyển động" đều đạt.

Tương tác con vật (27/12/2026):

- [x] Cảnh bướm và ong đã sửa lỗi thiếu dấu chấm phẩy sau `let ended = 0` (`src/lib/pairScenes.js`), bật rule ESLint `no-unexpected-multiline`. Đo trực tiếp qua Chrome headless CDP mỗi 0,2s trong 5s: 25 mẫu, 24/24 bước đổi góc, tổng độ quét **713,3°**, ốc sên vẫn bò (+47px), **0** lỗi console.
- [x] Điểm đậu chỉ bám vào đồ vật thật đang mở (hoa dại, nấm, bụi cỏ khi < 14 ngày; không đậu nhà kính đang xây < 60 ngày; không táo khi < 120 ngày). Đã chụp và mở xem 5 mốc `moc-4.png`, `moc-14.png`, `moc-30.png`, `moc-60.png`, `moc-120.png`.
- [x] `pickFreePoint` trả `null` khi hết chỗ trống, thêm `findNonOverlappingFallback`. Đo 3 bướm, 3 ong, 1 chim, 1 thỏ ở `390x844`, `820x1180`, `1536x695` (mốc 4, 14, 60 ngày): khoảng cách nhỏ nhất từ **61,3px đến 117,6px** (luôn ≥ 20px).
- [x] `scareFrom(owner)` đuổi con vật khi chạm xích đu, cây lớn, đúng bụi hoa, bụi cỏ, kéo cảnh vật; `flower-drag` ở trang chủ khi chạm hoa/nụ/cây lá/mầm. Xích đu đang giữ/đu mạnh không có chim đáp.
- [x] Ghế gỗ gọi thỏ rảnh gần nhất, ngồi 8s tự xuống, chạm lúc đang ngồi xuống ngay (đo CDP: từ `[357, 677]` xuống `[972, 671]`, di chuyển `616px`), thỏ khác tránh điểm sát ghế.
- [x] Táo trên cỏ (kể cả giỏ) tự mờ sau 20s (đo CDP: 3 → 0 sau 21,5s, rung lại ra 1 quả); thức ăn ao sen tự mờ sau 15s (đo CDP: 12 → 0 sau 22s, thả thêm được 3 miếng).
- [x] Kéo con vật lại gần nhau (`src/lib/animalDrag.js`), bỏ qua `[data-big-guest]` ở `panoramaInput.js` và mouse pan trong `BigGardenArt.jsx`. Unit test đủ 15 cặp (cả cùng loài), `findNearestPartner`, `getValidDropPoint`, `getBirdRabbitHopTarget`.
- [x] Hộp của ngày mọc nụ chỉ còn `Cảm xúc: <Tên>.` (`hop-ngay-moc-nu.png`). Chỉ dẫn `feat_animal_drag` hiện đúng khi ≥ 2 con ban ngày (`chi-dan-keo-con-vat.png`).
- [x] Bật "Giảm chuyển động", rời cảnh, ẩn tab: 0 lỗi console.
- [x] `npm run lint`, `npm test` (173/173), `npm run build` đều đạt.

Sửa 6 lỗi nhỏ khi kéo con vật (27/12/2026):

- [x] **Lỗi 1 (thỏ/chim đứng trên mặt ao/nhà kính):** thêm `isValidGroundSpot` (`isInsidePondWater` padding `1.24`) và `findValidPairStage` dùng cho `friendly`, `rabbit-nose`, cập nhật `getBirdRabbitHopTarget` và fallback `getValidDropPoint`. Thả thỏ vào giữa ao `(1170, 760)` tự dịch sang bãi cỏ ngoài viền đá `(927, 778)` (`sua6-tha-tho-gan-ao.png`).
- [x] **Lỗi 2 (thỏ nhảy về chỗ cũ khi thả):** thêm `actor.dragging` vào `isBusyInScene`, `scareFrom`, `clearStage`; `interruptForDrag` xóa `m`/`scr`/`on`, `dropActorAlone`/`startDraggedPair` xóa `m`/`scr`. Đo CDP sau khi rung cây táo và kéo thỏ giữ 2s rồi thả: bước lớn nhất `20,5px` (≤ 40px).
- [x] **Lỗi 3 (thả chim lên xích đu):** `getValidDropPoint` so khoảng cách `'seat'` (theo `seatPt` hiện tại) ngang hàng với mọi điểm đậu khác. Thả chim cách ghế 20px: đậu lên ghế (`45px`), nhấn xích đu: bay đi (`369px`, `flying=true`).
- [x] **Lỗi 4 (ốc sên nhảy):** `goTo` cho ốc sên trườn sát đất (`arc=0, hops=0`), `place` không gắn `data-flying` cho ốc sên, thả từ trên cao rơi nhẹ xuống đường bò (bỏ `hide` tạm). Đo CDP: `baseY=832.5`, đang rơi `midFallY=746.9` (`fallingFlag=false`), đáp xuống `landedDiffY=0px` (≤ 3px).
- [x] **Lỗi 5 (giật khi bắt đầu kéo):** lưu `offsetX`/`offsetY` giữa con trỏ và vị trí con vật lúc nhấn. Đo CDP kéo 7px (bấm lệch tâm 10px): trước khi sửa dịch `17px, -10px`; sau khi sửa dịch đúng `7px, 0px` (bướm, ong, chim, thỏ), ốc sên `9,6–10,8px` do đang bò ngang.
- [x] **Lỗi 6 (chỗ đậu bị che & tự trôi mép):** thêm `isPerchOccluded` lọc điểm đậu bị nhà kính, cây lớn, ao/thác và ghế gỗ che (vẫn đủ ≥ 6 chỗ ở mốc 365); thêm vòng `requestAnimationFrame` tự trôi mép liên tục trong `animalDrag.js`. Đo CDP `390x844` giữ con vật sát mép phải 900ms: trước `delta=0px`, sau `delta=392px`.
- [x] `npm run lint`, `npm test` (176/176), `npm run build` đều đạt.

Sửa 2 lỗi tiếp theo (27/12/2026):

- [x] **Ốc sên trôi trên trời khi ghép cặp (`src/lib/pairScenes.js`):** thêm `dropSnailToGround(snail, done)` (xóa `scr` tạm trước khi gọi `moveActor` với thời gian `0,2–0,5s`, `arc=0`, `hops=0`) cho cả nhánh `bf-snail` và `friendly` có ốc sên, đồng thời xử lý ốc sên đang rơi trong `releaseActor`. Đo CDP thực tế mỗi 50ms:
  - Ghép chim: `landedAtMs=350`, `midPoints=6`, `finalDiff=0px`, `sawHeart=true`.
  - Ghép ong: `landedAtMs=350`, `midPoints=6`, `finalDiff=0px`, `sawHeart=true`.
  - Ghép bướm: `landedAtMs=400`, `midPoints=7`, `finalDiff=0px`, `sawHeart=true`.
  - Ghép thỏ: `landedAtMs=300`, `midPoints=5`, `finalDiff=0px`, `sawHeart=true`.
  - Thả một mình: `aloneLandedMs=250`, `midPoints=4`.
- [x] **Nấm sau ghế gỗ (`src/lib/bigGardenMotion.js`, `src/lib/pairScenes.js`, `src/lib/animalDrag.js`):** dùng chung `getPointList` đã lọc `filterBenchOccluded` ở `placeInit`, `flit`, `clearStage`, `releaseActor` và `getValidDropPoint`. Đo CDP tài khoản 60 ngày có ghế gỗ + 3 bướm + 3 ong (40 mẫu / 20s): `mushroomHits=0`, **0** lỗi console.
- [x] `npm run lint`, `npm test` (177/177), `npm run build` đều đạt.

Kéo và ghép cặp con vật ở "Tháng này" (27/12/2026):

- [x] Thêm sự kiện kéo con vật (`guest-drag-start`, `guest-drag-move`, `guest-drag-end`, `guest-drag-cancel`) vào `src/lib/scenePlay.js`, tạo `src/lib/homePairScenes.js` (+ `homePairScenes.test.js`), nối vào `src/lib/guestFlight.js`, `src/components/GardenGuests.jsx`, `src/index.css`.
- [x] Nới mức rung ngón tay khi giữ 0,3 giây từ 6px lên 10px trong `src/lib/animalDrag.js` và `src/components/BigGardenArt.jsx` (chuột giữ 6px).
- [x] Sửa lỗi `finishScene` trong `src/lib/homePairScenes.js`: giữ trước `preferredSpots` cho thỏ/ốc sên trước khi chọn chỗ đậu cho con còn lại (hết lỗi `bird+rabbit` đậu trùng nhau `endDist: 0`).
- [x] Kiểm tra CDP thật nối Supabase Docker (`consoleErrors: []`, `remoteHits: 0`):
  - 1 con bướm (`qa-pet-crowd-4`) ở `1440x900` chuột và `1180x820`, `820x1180`, `390x844` cảm ứng: 4/4 đạt, `errPx: 0`, `dragging: true`, `flying: true`, `dialogOpen: false`, `stageView: "month"`.
  - Đủ 15 cặp ở `1440x900` chuột (`bird+rabbit` sau sửa `endDist: 187.7px`), cảnh bay vòng `butterfly+bee` đo mỗi 0,2s có 21 lần đổi góc (`[-94, -47, -17, 2, 21, 51, 104, 160]`). Ở `820x1180` và `390x844` cảm ứng đủ 5 kiểu cảnh (`bird+rabbit` `820x1180` `endDist: 53.9px`, `butterfly+bee` `390x844` `sawHeart: true`, `endDist: 70.6px`).
  - Cảm ứng rung 9px khi giữ 0,45s kéo được ở cả "Tháng này" lẫn Khu vườn lớn (cả con vật và cảnh vật). Vuốt ngang từ con vật quay sang `?xem=vuon` và lướt ngang Khu vườn lớn.
  - Buổi tối, "Giảm chuyển động", resize khi đang kéo, chạm giữa chừng cảnh cặp đều đạt.
  - Tháng 1 ngày viết (`fix12-new`) và tháng 31 ngày viết (`2026-10-31`) đều kéo thả đạt, không lỗi.
  - Đã chụp và mở xem 8 ảnh mới trong `docs/mau-giao-dien/tuong-tac-con-vat/` (`home-drag-*.png`, `home-pair-*.png`).

Dễ cầm con vật bằng ngón tay & con vật đợi khi sắp được ghép (27/12/2026):

- [x] `src/lib/scenePlay.js`: với ngón tay giữ đủ 0,3s, tìm con vật có tâm gần nhất trong bán kính `24px` (không bị nút, ô chữ, hộp thoại che; dừng duyệt khi gặp `.scene`). Chạm nhanh, kéo hoa xa, vuốt ngang và chuột giữ nguyên.
- [x] `src/lib/homePairScenes.js`, `src/lib/guestFlight.js`, `src/lib/animalDrag.js`, `src/lib/bigGardenMotion.js`, `src/lib/pairScenes.js`: con rảnh nằm trong khoảng gấp đôi bán kính ghép (`140px`, điện thoại "Tháng này" `95,2px`, Khu vườn lớn `140 * k`) đứng đợi không tự bay/nhảy/bò đi; kéo ra xa hoặc thả thì sinh hoạt lại.
- [x] Kiểm tra CDP nối Docker (`consoleErrors: []`):
  - Cầm cảm ứng 20px ở `390x844` và `820x1180`: `butterfly` 10/10, `bee` 10/10, `snail` 10/10, `bird` 10/10, `rabbit` 6/6 khi đứng yên (4 lượt sau bị nhảy xa 47–53px trong lúc script chưa chờ thỏ đáp).
  - Chạm nhanh hoa mở hộp (`tapFlowerOpened: true`), kéo hoa xa (`flowerDragged: true`), vuốt ngang từ con vật quay cảnh (`swipedToGarden: true`).
  - Giữ đợi 12 giây ở cả hai cảnh: `homeStayed: true`, `homeHeartAfterWait: true`, `homeResumed: true`, `bigStayed: true`, `bigHeartAfterWait: true`.
  - Khu vườn lớn: 15/15 cặp đều hiện trái tim, `swingMoved: true`, `sceneryLifted: true`.
- [x] `npm run lint`, `npm test` (183/183), `npm run build` đều đạt.

Bình tưới hòa hôi (27/12/2026):

- [x] `npm test`: cứu 1 ngày, cứu 2 ngày rời nhau, ngày cứu trước ngày đúng ngày đầu tiên, ngày cứu rồi viết bù không chiếm lượt tưới, hôm nay chưa viết, qua tháng và qua năm (187/187 đạt).
- [x] `npm run test:db`: `shop_items` đủ 18 món; mua, dùng, "mua và dùng" trừ đúng 20 hạt; gọi `rescue_day` 2 lần cùng ngày và 2 lần cùng lúc chỉ trừ 1 lần; hạt không âm; ngày thứ 30 được, ngày thứ 31/hôm nay/ngày mai/ngày đúng ngày/trước ngày đúng ngày đầu tiên bị chặn; hết bình với `p_allow_buy = false` không trừ hạt; không bán được bình; người chưa đăng nhập không gọi được; B không đọc/dùng được bình của A; không ai ghi thẳng được `used_day`.
- [x] `npm run test:restore` cho file cũ (`dayseye-2026-12-25_130143.json.gz`), file mới (`dayseye-2026-12-27_104350.json.gz`) và file tạo từ Docker có bình đã dùng và chưa dùng (`total: 2, unused: 1, used: 1`): đạt tất cả 12/12 bảng.
- [x] Trình duyệt thật (Chrome CDP nối Docker): mua ở cửa hàng (nhãn "Có 1 bình", "Có 2 bình", link về trang chủ, không nằm trong "Khu vườn của tôi"); dùng ở "Tháng này" và Lịch viết; mua và dùng thẳng trong hộp; thiếu hạt (13/20 khóa nút, báo thiếu 7 hạt); ngày viết bù chưa được tính (giữ cây nụ, tưới lên cây); cứu để chuỗi chạm mốc 7 (mở ong +10 hạt) và mốc 90 (mở màu hiếm Bướm xanh biển); viết bù vào ngày đã cứu (hiện đúng câu giữ nguyên chuỗi, không ghi "không cộng vào chuỗi ngày"); tháng trước ở Lịch viết (2026-11); "Giảm chuyển động" (ẩn hoạt cảnh bình rót, hiện ngay kết quả). (Chưa giả lập ngắt mạng trực tiếp trên UI trình duyệt; đã kiểm tra idempotency gọi trùng & đồng thời ở `test:db`).
- [x] Chụp và mở xem ảnh cửa hàng, hộp của ngày (đủ các trường hợp), khu vườn, Lịch viết ở 1440x900, 1180x820, 820x1180, 390x844, 1920x1080 ngày và tối. Riêng cửa hàng thêm 1536x695 không phải cuộn (`scrollH=695=innerH`, `minBtnH=46`), không chữ bị cắt, không cuộn ngang. Ảnh lưu ở `docs/mau-giao-dien/binh-tuoi/`.
- [x] `npm run lint`, `npm run build` không lỗi. Console trình duyệt 0 lỗi.

Khóm hoa, tem thư, hòm thư, Đã xóa gần đây (mục 2.27):

- [x] Ngày có 1, 2, 3, 5 bài: mọc 1, 2, 3, 3 bông, đúng 3 bài dài nhất, bài dài nhất ở giữa. Đúng ở "Tháng này", Lịch viết và hộp của ngày. (Unit test & ảnh Docker 3 bông mỗi ngày)
- [x] Bài đúng ngày ngắn và bài viết bù dài: hoa ở giữa, nụ bên cạnh, bó hoa lấy hoa. (Unit test `garden.test.js`)
- [x] Bài không có cảm xúc và câu trả lời không mọc thêm cây khi ngày đã có hoa. (Unit test `garden.test.js`)
- [x] Bó hoa, nhà kính: mỗi ngày đúng một cành theo bông chính. Tổng thống kê cảm xúc khớp. (Giữ `DayPlant` + unit test `countMoods`)
- [x] Mọi ngày 3 bông ở 1440x900, 1520x686, 390x844: không che số ngày, khách đậu đúng bông chính, trang chủ không phải cuộn. (Chưa kiểm tra hết 5 cỡ và kéo từng khóm trên máy thật)
- [x] Chọn cảm xúc khi viết và khi trả lời: đúng tem, lưu nháp, gọi `seal_letter` trùng id giữ cảm xúc lần đầu. (Đã kiểm tra `test:db` và ảnh Docker; chưa giả lập mất mạng trực tiếp trên UI)
- [x] Thư cũ và thư không chọn cảm xúc: tem cây lá, không lỗi. Bản tạm cũ trên trình duyệt chưa có cảm xúc vẫn mở được. (Unit test `draftSaver.test.js` & ảnh Docker)
- [x] Tài khoản B không gắn được cảm xúc của A vào thư, nháp. Thư chưa tới ngày vẫn không lấy được nội dung. Khôi phục được file sao lưu cũ và mới. (`test:db` phần 18 & `test:restore`)
- [x] Hòm thư đếm đúng thư đang chờ, không đếm thư đến hạn, đã mở, đã xóa. (Đã kiểm tra ở Docker với 3 thư đang chờ, 1 đến hạn, 2 đã mở)
- [x] Đã xóa gần đây: hiển thị đúng ngày/tối, nhật ký và thư, hoa héo dần, lá phủ nhiều dần, 0 ngày ghi "Sắp bị xóa hẳn", không lộ nội dung thư. (Đã xem ảnh 1440x900 ngày/tối & 390x844 tối; chưa thử danh sách dài và tải lỗi trên UI)
- [ ] Thử trên iPad, điện thoại thật.

Giai đoạn 13 (phiên bản 30):

- [x] 6 việc còn lại của mục 2.27: danh sách "Đã mở" dưới 640px, nhãn hòm thư 13px (`390` & `1440`), hai máy cùng sửa phản hồi (`otherMoodId` & nhãn cảm xúc trong hộp chọn bản), khôi phục file có cảm xúc của thư (`backups/dayseye-2026-12-27_181025.json.gz` và file Docker mới đủ 15/15 bảng), giỏ trên menu dưới, Lịch viết ngày một bông to như trước (`viewBox="-40 -114 80 124"`). (Ghi chú: chưa tự động chạy 2 cửa sổ sửa xung đột phản hồi trực tiếp trên UI)
- [x] Kéo từng bông ở ngày 2 và 3 bông, cả chuột và ngón tay, ở "Tháng này" và Lịch viết. Dỗi khi kéo xa, hết dỗi khi chạm. Khách đậu, quay cảnh, cuộn trang, đếm lần chạm hoa vẫn đúng. (Chưa xác nhận lại thao tác kéo đúng tâm bông hoa hỏi chuyện ở `/cau-hoi`)
- [x] Hộp báo đúng cả 5 trường hợp ở mục 2.28, cả đúng ngày và viết bù (`bloomInfo.test.js` + dùng lại `getDayFlowers`).
- [x] Hũ Kỷ niệm và hũ hạt giống với 0, 1, 10, 100, 365 và khi chưa tải được (`jarMath.test.js` + UI).
- [x] Nhật ký gom ngày: khối nền riêng, nhãn `"X bài"`, giữ nguyên query/phân trang (`EntryList.jsx`).
- [x] Hộp chào tháng mới: ngày 1 và ngày 3 hiện đúng 1 lần, ngày 4 không hiện, tải lại không hiện lại. Đã sửa lỗi race condition (`prevMonthReady`/`prevMonthHasStems`, `claimMountedRef`, `retryTick` khi đang gõ/có hộp thoại, reset khi `today` đổi); kiểm tra mạng trễ 0/50/150/400ms (mỗi mức 5 lần) đạt 20/20. Thứ tự: lời nhắc -> tháng mới -> chỉ dẫn.
- [x] Đã xóa gần đây: đổi mục trượt ngang không hiện "Đang tải…", mở to bằng `<dialog>` (Esc trả focus, nhật ký hiện `content_text`, thư không gọi `letter_contents`), lỗi khôi phục hiện ngay trong tờ đang mở, giỏ hứng tối đa 12 lá, sóc hoảng hốt, `1536x695` và `390x844` không che giỏ.
- [x] Cây nhắc nhở: ngọn cây tròn đủ ở cả 6 cỡ (`1440x900`, `1536x695`, `1180x820`, `820x1180`, `390x844`, `1920x1080`), đồi/hàng rào/cỏ tràn hết chiều ngang cả dưới sidebar, `820x1180` cân đối, `390x844` cỏ/hoa không che biển/rổ, giữ nguyên chữ & loại khi bấm "Thêm hoặc sửa loại" -> "Xong", chạm tờ lần đầu hiện đúng tờ đó / chạm lại đúng tờ (> 12 lời) mới rút ngẫu nhiên cùng loại (`pickTreeTapNote`), kiểm tra lỗi trả về từ `saveProfile` ở công tắc & mở khóa lời thứ 5.
- [x] Rổ táo với 0, 9, 50 quả (`shown=39`, có nút `"Còn 11 quả bên dưới"`). Vào và ra phóng chính cảnh vườn thật lại gần rổ (công thức `zoom`/`shape`/`basket`/`leave` từ bản mẫu), ẩn thanh tiêu đề Cây nhắc nhở khi đang ở trong rổ, không có quả nào lọt ra ngoài rổ ở cả `1440x900` và `390x844`.
- [x] Trang chủ đủ 4 khung giờ (`08:00`, `12:00`, `17:00`, `21:00`, 4 mã băm SHA-256 khác nhau); ở `390x844` lời chào `"Chào buổi sáng, Huy"` gọn 1 dòng và 2 dấu chấm không che số ngày.
- [x] Lời nhắc mỗi ngày: hiện đúng lần đầu trong ngày, tải lại/tắt công tắc không hiện; hai tab mở cùng lúc chỉ đúng 1 tab hiện (`twoTabsDaily.exactlyOne: true`), `claim_daily_note` gọi đồng thời trong `test:db` chỉ 1 lần được. (Chưa giả lập mất mạng trực tiếp trên UI)
- [x] Hai tài khoản không đọc, sửa được lời nhắc, loại, thành tựu của nhau (`test:db` phần 19 đạt 100%). Sao lưu và khôi phục có đủ 15/15 bảng (`dayseye-2026-12-25_130143.json.gz`, `dayseye-2026-12-27_181025.json.gz`, `docker-full-s13.json.gz`). Đã đẩy migration lên Supabase thật và sao lưu mới (`backups/dayseye-2026-12-27_211540.json.gz`).
- [x] Chỉ dẫn mới (7 mã): tài khoản đang dùng không bị tự đánh dấu đã xem (`V30_GUIDE_IDS`), `feat_reminder` (laptop & mobile), `feat_flower_drag`, `page_reminder` (3 bước, tờ giấy đứng yên khi chiếu), `feat_daily_note`, `page_trash`, `feat_day_group` ("Gom theo ngày"), lời nhắc mỗi ngày chặn chỉ dẫn trên `/`, "Xem lại chỉ dẫn" bật lại cả `reminder` và `trash`.
- [ ] Thử trên iPad, điện thoại thật và kiểm tra trực tiếp một số tình huống biên (mất mạng khi đang lưu lời nhắc trên UI, 2 cửa sổ xung đột phản hồi thư trên UI).

Giai đoạn 14 (phiên bản 31 — Mã hóa đầu cuối):

- [x] Sửa lỗi khôi phục sao lưu với 9 cảm xúc mặc định và cột `NOT NULL` mới (`scripts/backup/restore.sql`, `check-restore.mjs`), đạt trên file cũ nhất, mới nhất và file vừa sao lưu trước khi đẩy migration (`backups/dayseye-2026-12-30_175643.json.gz`).
- [x] Unit test `src/lib/crypto.test.js`: tiếng Việt, emoji, `U+FEFF` đầu chuỗi (`ignoreBOM`), chuỗi rỗng, bài > 1 MB, sai chìa, dữ liệu sửa 1 ký tự, mật khẩu normalize NFC, mã khôi phục 24 ký tự Crockford Base32, `text_mark`.
- [x] `npm run test:db` (phần 20): B không đọc/ghi được chìa của A, không ghi đè được chìa active, không xóa/sửa thẳng được `user_keys`, hàm đổi bản khóa kiểm tra `updated_at`, người đã bật khóa không ghi được chữ thường ở TỪNG bảng, `zz_protect_archived` chặn UPDATE trực tiếp đổi chữ dòng khóa chìa `archived`, `reencrypt_row` xử lý đúng `entries.content = null`, thư niêm phong không lấy được nội dung sau khi khóa xong (`locked_at is not null`).
- [x] Kiểm tra trình duyệt Chrome CDP nối Docker: tài khoản cũ 1.010 bài + đủ 11 bảng bật khóa xong, quét mọi bảng `public` và file sao lưu Docker tìm chuỗi đánh dấu ra `0`; bảo vệ dòng `_locked`/`_corrupted` trên mọi trang; 2 cửa sổ bật khóa cùng lúc; ngắt mạng giữa lúc khóa bài cũ ("Đang tạm dừng vì mất mạng" -> Thử lại đủ bài), mở lại bài cũ, chuyển nháp cũ sang bài nháp (tự chuyển nốt ở lần đăng nhập sau không cần nhập lại mã cũ), tạo mã mới, đổi mật khẩu; tải lại & đăng xuất ở mọi màn KeyGate; Cây nhắc nhở khi mất mạng không trắng trang; bản web cũ ở `origin/main` chạy bình thường với DB mới trước khi bật khóa và báo tải lại trang khi đã bật khóa; 0 lỗi console.
- [x] Chụp và mở xem ảnh đủ 5 cỡ (`1440x900`, `1180x820`, `820x1180`, `390x844`, `1920x1080`, sáng và tối) tại `docs/mau-giao-dien/ma-hoa/kiem-tra/` và `docs/mau-giao-dien/ma-hoa/kiem-tra-sua-loi/`.
- [x] Triển khai thật (Phần F): đẩy migration `20261231000000_e2e_encryption.sql` lên Supabase thật (số dòng 17 bảng cũ khớp 100%, `user_keys = 0`), `db advisors` không có `ERROR`, bản web cũ và bản web mới (`https://dayseye.vercel.app`) lên bình thường 0 lỗi console, `npm run lock-status` chạy thành công.
- [ ] Chưa thử trực tiếp trên iPad/điện thoại thật và chưa thử bật khóa trên tài khoản thật (người dùng tự kiểm tra).
