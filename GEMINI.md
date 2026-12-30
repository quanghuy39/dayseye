# Quy tắc cho Antigravity: web nhật ký

Dự án này được làm bằng cả Claude Code và Antigravity. Quy tắc chung nằm trong `CLAUDE.md`, chỉ sửa quy tắc ở đó. Dòng dưới chép nguyên nội dung file đó vào đây:

@[Quy tắc dự án](CLAUDE.md)

## Riêng cho Antigravity

- Chỗ nào `CLAUDE.md` viết "Claude Code" hoặc "Claude" thì áp dụng cho bạn.
- `process.md` không được nạp tự động. Đầu mỗi phiên, tự mở và đọc phần "Đang ở đâu", "Các giai đoạn" và mục mới nhất của nhật ký.
- Trước khi sửa gì, chạy `git status` và `git log --oneline -5`. Có thay đổi chưa commit thì đó là việc công cụ kia đang làm dở: đọc `git diff`, làm tiếp, không xóa, không `git checkout` hay `git reset`.
- Dừng giữa chừng thì ghi vào `process.md` đã làm gì, còn gì, để Claude Code làm tiếp được.
- Không đọc, không in nội dung `.env.local` và thư mục `backups/`.
- Mỗi khi người dùng yêu cầu chỉnh sửa hoặc thêm các thứ làm thay đổi giao diện, tương tác, hoặc cần test chức năng / duyệt thiết kế: bắt buộc phải xuất file HTML mẫu trực quan chính xác 100% với những gì sẽ code và đưa lên web (đúng bố cục, màu sắc sáng/tối, hình vẽ, hiệu ứng và tương tác), chạy server local phục vụ file đó và gửi **link `http://localhost:...` bấm click trực tiếp mở trên trình duyệt** ngay trong đoạn chat (không bọc backtick) để người dùng xem trước và duyệt rồi mới được sửa code và push.
