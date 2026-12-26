# Thiết kế web nhật ký

Phiên bản 14, ngày 26/12/2026. Đã duyệt: phong cách Khu vườn, bộ câu hỏi, quy tắc cây lá, gộp 7 giai đoạn thành 5, menu tài khoản, cách tự lưu và khôi phục nháp, cách tìm kiếm, hiệu ứng nút, trang Tài khoản, "Đã xóa gần đây", bản cũ của bài, sao lưu hằng đêm, nháp câu trả lời và nháp thư lưu trên Supabase, xóa thư vào "Đã xóa gần đây", nền riêng cho Nhật ký, Câu hỏi, Thư, Lịch viết, nền tương tác, hộp của ngày, lịch chọn ngày tự vẽ, trang Thông báo, tải về máy, mục cảm xúc đã ẩn, kéo hình ở nền, hòm thư mở cửa, đặt lại mật khẩu bằng lệnh, mặt trăng lớn ở trang đăng nhập, khách ghé vườn, bó hoa của tháng, chỉnh giao diện giai đoạn 7 (màu chữ trang chủ, phụ kiện cây cỏ, trang viết và trang đọc theo cảm xúc).

Mẫu giao diện: https://claude.ai/artifact/Jx1XEBK1PNTQ4PK6fGXPU8
Mẫu nền mới (hàng D, E, F, G), thay mẫu cũ của 4 trang này: https://claude.ai/artifact/CnMNNPJ4X3vrNjypHBoWQB, trên máy nằm ở `docs/mau-giao-dien/nen-moi/`
Bản thử nền tương tác: https://claude.ai/artifact/H2wfTcyrt3VYjrLg24iyJ8, trên máy là `docs/mau-giao-dien/nen-moi/nen-tuong-tac.html`
Mẫu giai đoạn 5, phần 2 (lịch chọn ngày, cảm xúc đã ẩn, tải về máy, thông báo): https://claude.ai/artifact/BEdSCm5CugwEtAqEX1hoZZ, trên máy là `docs/mau-giao-dien/giai-doan-5-phan-2.html`
Mẫu giai đoạn 6 (khách ghé vườn, bó hoa của tháng): https://claude.ai/artifact/83JgoS2ipXQXCibuGsPZ3S, trên máy là `docs/mau-giao-dien/khach-va-bo-hoa.html`
Mẫu giai đoạn 7, thay mẫu cũ của trang chủ, trang viết, trang đọc và phần đầu Lịch viết: ảnh trên máy trong `docs/mau-giao-dien/giai-doan-7/`, mã hình vẽ ở `hinh-ve.html`, icon trong `icon/`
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
- Có giới hạn số tài khoản, lưu trong bảng `app_settings`, mặc định 10. Đủ số thì trang đăng ký báo "Web đã đủ người dùng".
- Mỗi người chỉ đọc, sửa, xóa được dữ liệu của mình.
- Trang Tài khoản: đổi ảnh đại diện, tên và mật khẩu. Email chỉ để xem. Chưa có xóa tài khoản và đăng xuất mọi thiết bị.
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
- Tìm theo tiêu đề và nội dung, phải gõ đúng dấu, không phân biệt chữ hoa và chữ thường. Lọc theo loại, tháng, cảm xúc.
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

- Thư gồm tiêu đề, nội dung (chữ thường) và ngày mở. Ngày mở sớm nhất là ngày mai, xa nhất là 100 năm nữa (giới hạn 100 năm chỉ ở lịch chọn ngày). Chọn nhanh: 1 tháng, 6 tháng, 1 năm; tháng đến không có ngày đó thì lấy ngày cuối tháng.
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
| Hôm nay, chưa viết | Mầm cây, bấm vào để viết |
| Ngày chưa tới | Ô trống viền đứt |

Quy tắc:

- Ngày có nhiều bài: ưu tiên bài đúng ngày hơn bài viết bù, trong nhóm đó lấy cảm xúc của bài hoàn thành sau cùng có chọn cảm xúc.
- Ngày được tính là **đã viết** khi có ít nhất một bài hoàn thành hoặc một câu trả lời. Có dấu tick trên lịch.
- Ngày được tính là **đúng ngày** khi có bài hoặc câu trả lời hoàn thành trong chính ngày đó.
- Chuỗi liên tiếp chỉ đếm ngày đúng ngày. Ngày chỉ có viết bù không được cộng và làm ngắt chuỗi.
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
| Đã viết | Mở "hộp của ngày": hình cây, cảm xúc, các bài nhật ký và câu trả lời của ngày để bấm đọc, nút "Viết thêm" |
| Đất trống | Mở hộp báo ngày này chưa viết gì, viết bù thì mọc nụ nhưng không nối lại chuỗi, nút "Viết bù" |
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

- Mỗi tài khoản có danh sách cảm xúc riêng. Tài khoản mới có sẵn 5 cảm xúc ở mục 4, sửa và ẩn được.
- Mỗi cảm xúc gồm tên, loài hoa (5 loài), màu (8 màu) và khuôn mặt (5 kiểu).
- Sửa một cảm xúc thì hoa của các ngày cũ đổi theo.
- Không có xóa, chỉ có "Ẩn" (icon con mắt gạch chéo): ẩn khỏi danh sách chọn, các bài cũ giữ nguyên hoa. Phải còn ít nhất một cảm xúc.
- Cuối danh sách ở trang Cảm xúc của tôi có mục "Đã ẩn", mỗi dòng có nút "Dùng lại". Không có cảm xúc nào bị ẩn thì không hiện mục này.

### 2.9 Sao lưu

**Tự động.** Mỗi đêm khoảng 3 giờ sáng, Google Apps Script tải toàn bộ dữ liệu của mọi người vào Google Drive của một tài khoản Google riêng. Mỗi lần một file `.json.gz` mới, giữ mọi file, không tự xóa. Có lỗi, số bài giảm hơn 20% hoặc Drive còn dưới 2 GB thì gửi email. Sáng thứ Hai gửi email ngắn báo vẫn chạy. Cách cài và khôi phục: `docs/huong-dan-sao-luu.md`.

File sao lưu gồm cả bản nháp (nhật ký, câu trả lời, thư), bài và thư đã xóa gần đây, thư còn niêm phong. Không gồm mật khẩu và bản cũ của bài.

**Người dùng tự tải** (giai đoạn 5). Nút "Tải về máy" mở một hộp: gom dữ liệu, hiện số bài, số câu trả lời, số thư đã mở, số bản nháp để đối chiếu, rồi có 2 nút tải riêng: `.html` để đọc (mở không cần mạng, in được, xếp từ cũ đến mới) và `.json` để lưu trữ. Gồm nhật ký, câu trả lời và thư đã mở kèm phản hồi. Bản nháp (nhật ký, câu trả lời, thư, phản hồi) cũng có, nằm ở phần riêng ghi rõ "Bản nháp". Không gồm nội dung thư chưa mở và mọi thứ đã xóa. Phải tải đủ mọi dòng, không dừng ở 1.000 dòng. Thiếu dữ liệu hoặc mất mạng giữa chừng thì báo lỗi, không cho tải file thiếu.

### 2.10 Khách ghé vườn

Khách sống trong khu vườn ở trang chủ, không có ở Lịch viết. Khách có mặt theo **chuỗi dài nhất**, nên đứt chuỗi khách vẫn ở lại. Chỉ khi xóa bài làm chuỗi dài nhất ngắn đi thì khách mới có thể biến mất. Không lưu gì thêm vào database.

| Chuỗi dài nhất | Khách | Sáng, trưa, hoàng hôn | Tối |
|---|---|---|---|
| Từ 3 ngày | Bướm | Bay từ bông này sang bông khác | Đậu ngủ, có đom đóm bay trong vườn |
| Từ 7 ngày | Ong | Như bướm, bay nhanh hơn | Đậu ngủ |
| Từ 30 ngày | Chim nhỏ | Đậu ở khoảng trống giữa hai ngày, thỉnh thoảng nhảy | Ngủ, rúc đầu vào cánh |

- Bướm và ong đậu ở mép trên bên phải bông hoa, không che mặt hoa. Không đủ hoa (như đầu tháng) thì đậu ở nụ, cây lá, mầm, hết chỗ thì đậu ở khoảng trống trên đất. Hai khách không đậu cùng một chỗ.
- Chạm vào khách: ban ngày bay sang chỗ khác, buổi tối cựa mình rồi ngủ tiếp. Khách không kéo được. Chỉ phần có màu của khách nhận chạm, chạm bông hoa vẫn mở hộp của ngày.
- Kéo bông hoa đang có khách đậu thì khách bay sang chỗ khác.
- Đom đóm nằm sau hoa, không nhận chạm.
- Khách vừa tới: hộp "hoa vừa nở" hoặc "vừa mọc cây lá" có thêm dòng "Có một chú bướm (chú ong, chú chim nhỏ) vừa ghé vườn bạn." và hình khách bay tới. Chỉ hiện ở lần viết làm ngày hôm nay thành đúng ngày, và làm chuỗi dài nhất lần đầu chạm mốc 3, 7 hoặc 30. Bấm "Xem khu vườn" thì khách mới bay vào từ bên phải.
- Bật "Giảm chuyển động": khách và đom đóm đứng yên, chạm không phản ứng.

### 2.11 Bó hoa của tháng

- Mỗi ngày đã viết là một cành: hoa, nụ hoặc cây lá, đúng như ngày đó trong khu vườn. Tính trực tiếp từ dữ liệu, nên viết bù, xóa bài hay sửa cảm xúc thì bó hoa đổi theo. Không lưu gì thêm vào database, không lưu thành ảnh.
- Mở ở trang Lịch viết, nút "Bó hoa tháng ..." theo tháng đang xem. Tháng không có ngày nào đã viết thì không có nút. Tháng chưa hết: nút viền, chữ "Bó hoa đang gom". Tháng đã hết: nút vàng, chữ "Bó hoa tháng ...".
- Hết tháng (00:00 ngày 1 tháng sau, giờ Hà Nội) mới thấy hoa. Trong tháng, hộp có tên "Bó hoa đang được gom", chỉ có bóng hoa một màu, số cành và ngày mở, không chạm được vào cành.
- Đã hết tháng: chạm một cành thì mở hộp của ngày đó, đóng hộp thì quay lại bó hoa. Dùng được bằng bàn phím.
- Từ ngày 1 đến hết ngày 3, trang chủ có thẻ nhỏ mời xem bó hoa của tháng vừa rồi. Tháng đó không viết gì thì không có thẻ.

### 2.12 Hướng đã chọn cho giai đoạn 8 đến 10

Phần này chỉ ghi hướng đã đồng ý, **chưa đủ chi tiết để làm**. Không làm phần nào ở đây trong giai đoạn 7.

- **Tưới cây (khôi phục chuỗi):** ngày bị lỡ được viết bài hoặc trả lời bù trong vòng 3 ngày thì nối lại chuỗi và được cộng vào chuỗi. Mỗi tháng tối đa 2 ngày, tính theo tháng của ngày bị lỡ. Tự động, không cần bấm nút. Cạnh ngày còn cứu được có hình bình tưới.
- **Thanh mốc chuỗi:** ở trang chủ và Lịch viết. Mốc 3 bướm, 7 ong, 14 ốc sên, 30 chim nhỏ, 60 thỏ.
- **Nhân vật:** bật, tắt được. Mở khóa thì được tặng 1 con. Con chưa mở khóa chỉ hiện hình dáng màu xám. Có thêm nhân vật mở khóa bằng điều kiện hiện rõ hoặc điều kiện ẩn. Một số cặp có cảnh tương tác với nhau.
- **Hạt giống và Cửa hàng:** mỗi ngày bài nhật ký đầu tiên được 5 hạt, câu trả lời được 3 hạt, viết bù 2, trả lời bù 1, mở khóa nhân vật mới 10. Xóa bài không trừ hạt, viết lại không được cộng nữa. Cửa hàng nằm ở sidebar. Giá đang đề xuất: bướm 20, ong 30, ốc sên 40, chim 60, thỏ 90.
- **Giữ chân:** nhìn lại bài của đúng ngày này tháng trước, năm trước; khu vườn thứ hai lớn dần theo tổng số ngày đã viết; màu hiếm của nhân vật sau mốc 60.

## 3. Các màn hình

| Màn hình | Đường dẫn | Nội dung chính |
|---|---|---|
| Đăng nhập | `/dang-nhap` | Email, mật khẩu, link đăng ký |
| Đăng ký | `/dang-ky` | Tên, email, mật khẩu, nhập lại mật khẩu |
| Trang chủ | `/` | Cảnh theo giờ, câu hỏi chính của hôm nay, khu vườn tháng này, chuỗi ngày, thư đến hạn, khách ghé vườn, thẻ bó hoa (ngày 1 đến 3) |
| Danh sách nhật ký | `/nhat-ky` | Tìm, lọc, danh sách theo tháng |
| Đã xóa gần đây | `/da-xoa` | Mở từ menu tài khoản, danh sách nhật ký và danh sách thư. Hai phần Nhật ký và Thư. Tên, ngày, số ngày còn lại, nút Khôi phục và Xóa hẳn. Thư không hiện nội dung. Đường dẫn cũ `/nhat-ky/da-xoa` chuyển sang trang này |
| Bản cũ | `/nhat-ky/:id/ban-cu` | Mở từ trang đọc và trang viết. Danh sách theo giờ, xem trước, khôi phục |
| Viết, sửa bài | `/nhat-ky/viet`, `/nhat-ky/:id/sua` | Không có sidebar. Thanh định dạng, ngày, loại, cảm xúc, tự lưu. Nền theo cảm xúc đang chọn |
| Đọc bài | `/nhat-ky/:id` | Nội dung trên tờ giấy, nền theo cảm xúc của bài, nút bản cũ, sửa và xóa, bài trước, bài sau |
| Câu hỏi mỗi ngày | `/cau-hoi` | 4 ngày gần nhất, ô trả lời, các câu đã trả lời |
| Danh sách thư | `/thu` | Đến ngày mở, đang niêm phong, đã mở |
| Viết thư | `/thu/viet` | Tiêu đề, nội dung, ngày mở |
| Mở thư | `/thu/:id` | Lần đầu: chạm dấu niêm phong để bóc. Sau đó: thư và ô phản hồi |
| Lịch viết | `/lich` | Khu vườn dạng lịch tháng, chuyển tháng, chuỗi ngày, cảm xúc. Tháng đang xem nằm trên địa chỉ (`?thang=2026-12`). Nút mở bó hoa của tháng |
| Cảm xúc của tôi | `/cam-xuc` | Danh sách cảm xúc, tạo và sửa hoa, xem trước, bật lại cảm xúc đã ẩn |
| Thông báo | `/thong-bao` | 3 loại ở mục 2.6 |
| Tài khoản | `/tai-khoan` | Ảnh đại diện, tên, email (chỉ xem), đổi mật khẩu |
| Cài đặt | `/cai-dat` | Dòng mở trang Tài khoản, loại nhật ký, cảm xúc, sao lưu, đăng xuất. Đăng xuất luôn nằm cuối |

Menu tài khoản: ở cuối sidebar chỉ hiện ảnh đại diện và tên, không có chữ "cài đặt" (khác ảnh mẫu). Bấm vào ảnh hoặc tên thì mở menu ngay phía trên, gồm Tài khoản, Cảm xúc của tôi, Đã xóa gần đây, Cài đặt, Đăng xuất. Trên điện thoại, bấm ảnh đại diện ở góc phải trang chủ thì mở cùng menu này, xổ xuống dưới. Các mục khai báo trong một danh sách để sau này thêm mục mới dễ dàng.

Hộp thoại: thêm loại, xóa bài, xóa hẳn bài, xem trước bản cũ, xóa thư, xóa hẳn thư, bỏ nháp thư, xóa loại, ẩn cảm xúc, khôi phục nháp (Viết tiếp, Viết bài mới, Bỏ bản nháp), xác nhận niêm phong, thư chưa đến ngày, hoa vừa nở, vừa mọc cây lá (hai hộp này có chuỗi ngày và nút "Xem khu vườn"), hộp của ngày, lịch chọn ngày, xem câu trả lời cũ, bó hoa của tháng, đủ số tài khoản. Mất mạng khi đang viết không dùng hộp thoại che trang, chỉ dùng dải thông báo nhỏ có nút "Thử lưu lại" (khác ảnh mẫu).

## 4. Giao diện

- Font: Plus Jakarta Sans (có tiếng Việt). Chữ thường 15px, nội dung bài 17–19px, tiêu đề trang 28px. Trang chủ từ 768px: lời chào 34px, câu hỏi 40px; điện thoại: 24px và 27px. Câu dài trên 80 ký tự thì chữ nhỏ hơn.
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

**Màu chữ ở trang chủ** (chỉ lời chào và câu hỏi chính, ngày tháng giữ màu chữ chính)

| Cảnh | Câu hỏi chính | Lời chào |
|---|---|---|
| Sáng | `#2F5219` | `#8A4A12` |
| Trưa | `#2C4A12` | `#7A3412` |
| Hoàng hôn | `#4A2413` | `#1F3D10` |
| Tối | `#FDBB2E` | `#C9DB6A` |

**Phụ kiện cây cỏ** (hình trong `giai-doan-7/hinh-ve.html`)

| Phụ kiện | Chỗ đặt | Quy tắc |
|---|---|---|
| Bụi cỏ, nấm, sỏi, hoa dại | Khoảng trống giữa hai ngày ở khu vườn trang chủ | Vị trí cố định, nhỏ hơn cây, không có mặt cười. Từ 768px khoảng 12 món, điện thoại 4 món |
| Chậu cây mặt cười | Khoảng trống cuối sidebar, trên tên người dùng | Màn hình thấp không đủ chỗ thì ẩn, không đẩy menu |
| Cành lá | Ngay sau lời chào | Chỉ từ 768px |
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
- Trang viết và đọc nhật ký có nền theo cảm xúc (bảng ở trên). Đã xóa gần đây, Bản cũ, Cảm xúc, Thông báo, Tài khoản, Cài đặt giữ nền trơn.

**Nền tương tác**

| Hình | Chạm | Giữ và kéo |
|---|---|---|
| Mây | Nhún mềm, 11 cục mây nhỏ như kẹo bông tỏa ra xung quanh, bay lơ lửng khoảng 4 giây rồi tan. Vài cục màu hồng nhạt (bản tối: tím nhạt). Không có gì rơi xuống. Hoa ở phía dưới rung nhẹ | Có vệt gió, mây trôi chậm theo tay, các mây khác nhích nhẹ, hoa ngả theo gió. Thả ra thì trôi thêm một chút rồi từ từ về |
| Mặt trời | 12 tia nắng bung ra và xoay, hai vòng sáng lan ra, hoa nghiêng về phía mặt trời | Dẻo như thạch, nhích tối đa 40px, thả ra thì nảy về |
| Mặt trăng | Bóng mờ lướt qua như trăng khuyết, bụi sao bay ra, hai vòng sáng | Như mặt trời |
| Sao | Nhấp nháy. Cứ 3 lần chạm sao thì có một sao băng | Không |
| Hoa trang trí | Lắc, nhắm mắt cười, rơi vài cánh | Bay theo tay, nghiêng theo tốc độ. Thả ra thì bay về chỗ cũ |
| Bông hoa hỏi chuyện | Gật đầu hai lần, nhắm mắt cười | Như hoa trang trí |
| Hoa của từng ngày (khu vườn, Lịch viết) | Lắc, cười, rơi cánh. Nụ thì phồng, cây lá thì lắc, mầm thì nhún. Sau 0,6 giây mới mở hộp của ngày | Như hoa trang trí. Chỉ là hiệu ứng, không đổi ngày của bài, không mở hộp |
| Lá chìm (Nhật ký) | Rụng, chao xuống phía trước trang sổ, chỗ cũ mọc lá mới | Lá ở quanh tay ngả theo hướng kéo |
| Bong bóng chìm (Câu hỏi) | Phồng nhẹ | Không |
| Hòm thư | Cửa mở xuống, thư ló ra, có nhãn số thư. Chạm lại hoặc sau 5 giây thì đóng | Không |
| Thư kẹp trên dây | Mở hộp số ngày còn lại như cũ | Không |

- Di chuột: mây phồng rất nhẹ, sao to hơn, hoa nghiêng, cờ hòm thư nhích, lá ngả theo hướng chuột, thư trên dây đung đưa một lần. Hình kéo được thì con trỏ thành bàn tay nắm.
- Kéo bằng chuột: nhấn rồi di quá 6px. Kéo bằng ngón tay: giữ yên 0,3 giây rồi mới kéo. Vuốt ngay thì vẫn là cuộn trang. Giữ rồi thả mà không kéo thì vẫn tính là chạm.
- Hòm thư đếm mọi thư chưa xóa: đang niêm phong, đến hạn và đã mở. Vẽ tối đa 5 lá, nhãn ghi số thật, không có thư thì ghi "Hòm trống". Chưa biết số thư (đang tải, mất mạng) thì không mở cửa, để không báo sai là trống.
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
- Dưới 768px: bỏ sidebar, dùng thanh menu dưới gồm Trang chủ, Nhật ký, nút +, Thư, Lịch. Tài khoản, Cảm xúc và Cài đặt mở từ menu tài khoản (bấm ảnh đại diện), Câu hỏi mở từ trang chủ.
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
| `profiles` | `id` (= id tài khoản), `display_name`, `avatar_kind` (`initial`/`flower`/`photo`), `avatar_flower`, `avatar_color`, `avatar_background`, `avatar_photo` (chuỗi `data:image/jpeg;base64,`, tối đa 100.000 ký tự, có thể trống) |
| `categories` | `id`, `user_id`, `name`, `color`, `is_default` |
| `moods` | `id`, `user_id`, `name`, `flower`, `color`, `face`, `position`, `is_hidden` |
| `entries` | `id`, `user_id`, `category_id`, `entry_date`, `title`, `content` (jsonb của TipTap), `content_text` (để tìm kiếm), `mood_id` (có thể trống), `status` (`draft`/`done`), `published_at`, `updated_at`, `deleted_at` (trống nghĩa là chưa xóa) |
| `entry_versions` | `id`, `entry_id`, `user_id`, `title`, `content`, `content_text`, `saved_at` (lúc bản này được viết), `created_at` (lúc bị thay) |
| `backup_access` | `id` (=1), `token_hash` (bản băm SHA-256 của mã sao lưu) |
| `questions` | `position` (1–365), `topic`, `level`, `text`, `follow_up` (theo cột `so_thu_tu`, `chu_de`, `muc_do`, `cau_hoi`, `goi_mo` của file CSV) |
| `answers` | `id`, `user_id`, `question_date`, `question_position`, `content`, `answered_at`; mỗi người một dòng cho mỗi `question_date` |
| `letters` | `id`, `user_id`, `title`, `created_at`, `open_date`, `opened_at`, `reply`, `replied_at`, `deleted_at` (trống nghĩa là chưa xóa) |
| `letter_contents` | `letter_id`, `user_id`, `content` |
| `drafts` | `id` (do web đặt), `user_id`, `kind` (`answer`/`letter`/`reply`), `question_date` (cho `answer`), `letter_id` (cho `reply`), `title`, `content`, `open_date`, `updated_at`; mỗi người một nháp thư, một nháp cho mỗi câu hỏi, một nháp phản hồi cho mỗi thư |

Quy tắc bắt buộc ở database, không chỉ ở giao diện:

1. Bật Row Level Security cho **mọi** bảng. Bảng của người dùng chỉ cho truy cập khi `user_id = auth.uid()` (`profiles` dùng `id = auth.uid()`). `questions` chỉ cho người đã đăng nhập đọc. `app_settings` chỉ cho đọc `question_start_date` qua hàm.
2. Nội dung thư nằm ở bảng riêng `letter_contents`. Quyền đọc chỉ có khi `open_date <= ngày hôm nay (giờ Việt Nam)` và thư chưa bị xóa. Nếu chỉ ẩn trên giao diện, người dùng vẫn xem được bằng công cụ của trình duyệt.
3. Niêm phong thư bằng hàm `seal_letter` (thay cho `create_letter`): ghi hai bảng và xóa nháp cùng lúc, có kiểm tra ngày mở từ ngày mai trở đi. Id của thư do web gửi lên, gọi lại với cùng id thì không tạo thêm thư. Không cho sửa trực tiếp `letters` và `letter_contents`.
4. Mở thư và lưu phản hồi bằng hàm `open_letter`, `save_reply`, có kiểm tra chủ thư, ngày mở và thư chưa bị xóa.
5. `published_at` và `answered_at` do database ghi ở lần hoàn thành đầu tiên. Sửa bài sau đó không đổi giá trị này. Nếu người dùng đổi `entry_date` của bài đã hoàn thành, trạng thái ngày tính theo ngày mới.
6. Trigger khi thêm `answers`: chặn ngày tương lai và ngày cũ hơn 3 ngày.
7. Trigger khi tạo tài khoản: chặn nếu đã đủ `max_users`; nếu không thì tạo `profiles`, loại "Cá nhân" và 5 cảm xúc mặc định. Trang đăng ký gọi hàm `signup_open()` trước để báo đúng lý do.
8. Không cho xóa hẳn dòng trong `moods`, chỉ đổi `is_hidden`.
9. Tính là đúng ngày khi `published_at` hoặc `answered_at`, đổi sang giờ Việt Nam, trùng với ngày của bài.
10. Không ai xóa thẳng được `entries`. Xóa, khôi phục, xóa hẳn qua hàm `trash_entry`, `restore_entry`, `purge_entry`; `purge_entry` chỉ nhận bài của mình đang ở "Đã xóa gần đây". Bài có `deleted_at` thì không sửa được.
11. Hai bài của một người không được trùng `draftKey`, kể cả bài đã xóa.
12. `entry_versions` do trigger ghi, người dùng chỉ đọc được bản cũ của mình. Khôi phục qua hàm `restore_version`.
13. `pg_cron` chạy `clean_old_data` lúc 1 giờ sáng giờ Hà Nội, xóa hẳn bài đã xóa, thư đã xóa và bản cũ quá 30 ngày.
14. Hàm `backup_rows` chỉ đọc, phải có đúng mã bí mật. Mã chỉ nằm trong `.env.local` và Apps Script. Thêm bảng mới có dữ liệu người dùng thì phải thêm vào hàm này (bằng migration mới), `Code.gs`, `download.mjs` và `restore.sql`.
15. Không ai xóa thẳng được `letters`. Xóa, khôi phục, xóa hẳn qua hàm `trash_letter`, `restore_letter`, `purge_letter`; `purge_letter` chỉ nhận thư của mình đang ở "Đã xóa gần đây".
16. `updated_at` của `drafts` do database ghi. Web chỉ ghi đè nháp khi `updated_at` vẫn như lần cuối máy đó biết, khác thì hỏi giữ bản nào.
17. Hàm `get_written_days` trả về mọi ngày đã viết và mọi ngày đúng ngày của người đang đăng nhập, gộp trong một giá trị để không bị giới hạn 1.000 dòng. Chỉ đọc, bỏ qua bài nháp và bài đã xóa. Chuỗi ngày tính từ kết quả này.

Nháp của nhật ký lưu trong `entries`. Nháp của câu trả lời, thư và phản hồi lưu trong `drafts`. Phần chữ chưa gửi được lên Supabase thì giữ tạm trên trình duyệt, đăng xuất khi còn phần này thì phải hỏi lại. Nháp không có bản cũ, bỏ nháp là mất hẳn.

## 7. Giới hạn cần biết

- **Tạm dừng:** Supabase Free tạm dừng dự án nếu gần như không có hoạt động trong 1 tuần. Vào trang quản lý Supabase bấm Resume để bật lại.
- **Gói Free không có sao lưu của Supabase**, nên web tự sao lưu mỗi đêm sang Google Drive (mục 2.9). Mất dự án Supabase thì mất tối đa phần viết từ lần sao lưu gần nhất, khoảng một ngày. Bản cũ của bài không nằm trong file sao lưu.
- **Khôi phục phải đăng ký lại:** file sao lưu không có mật khẩu. Mọi người đăng ký lại bằng đúng email cũ rồi mới khôi phục được.
- **Dung lượng 500 MB.** Ước lượng: 5 KB mỗi bài, 2 bài mỗi ngày thì mỗi người dùng khoảng 4 MB một năm. 10 người dùng được hơn 10 năm, nên dung lượng không phải là điểm nghẽn.
- **Email:** dịch vụ email có sẵn của Supabase chỉ gửi cho thành viên dự án, nên chưa làm được "quên mật khẩu" tự động. Thay vào đó chủ dự án đặt lại bằng lệnh (mục 2.1), chỉ chạy được trên máy đã đăng nhập Supabase CLI. Muốn tự động thì cần nối thêm một dịch vụ gửi email.
- **Đăng xuất sau khi đặt lại mật khẩu không tức thì:** thiết bị đang mở web giữ một khóa dùng được tối đa 1 giờ, Supabase không thu hồi sớm được. Hết hạn thì web tự về trang đăng nhập.
- **Quyền riêng tư:** chủ dự án có quyền quản lý database nên về kỹ thuật vẫn đọc được dữ liệu của mọi người, kể cả thư còn niêm phong. Ai vào được tài khoản Google chứa bản sao lưu hoặc có mã sao lưu cũng đọc được như vậy, nên tài khoản đó phải bật xác minh 2 bước. Bài đã xóa hẳn vẫn còn trong các file sao lưu cũ. Cần nói rõ với người dùng.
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
| 8 | Tưới cây, thanh mốc chuỗi, nhân vật theo mốc, bật tắt (mục 2.12, sẽ viết chi tiết trước khi làm) | Sẽ ghi sau |
| 9 | Hạt giống, Cửa hàng, mở khóa đặc biệt (mục 2.12, sẽ viết chi tiết trước khi làm) | Sẽ ghi sau |
| 10 | Tương tác giữa nhân vật và phần giữ chân (mục 2.12, sẽ viết chi tiết trước khi làm) | Sẽ ghi sau |

Làm xong và kiểm tra từng giai đoạn rồi mới sang giai đoạn tiếp theo. Tiến độ ghi trong `process.md`.

## 9. Danh sách kiểm tra

- [x] Tài khoản B không đọc, sửa, xóa được bài, câu trả lời, thư của tài khoản A.
- [x] Đủ số tài khoản thì không đăng ký thêm được.
- [x] Bài nháp không làm hoa nở.
- [x] Viết bù hôm qua: ngày đó mọc nụ, chuỗi không tăng.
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

- [x] Chuỗi dài nhất 2, 3, 7, 30 ngày: có 0, 1, 2, 3 khách. Đứt chuỗi thì khách vẫn ở lại.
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
