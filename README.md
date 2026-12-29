# Xuân lại lại (inkbloom)

Web app Tết 2027 cho bạn bè và người thân: viết lời chúc, làm thiệp, và cẩm nang đối đáp họ hàng.

## Chạy trên máy

Cần Node 22 trở lên.

    npm ci
    npm run dev

Mở http://localhost:3000 thấy trang vàng có logo là chạy được.

Muốn dùng AI thì chép `env.example` thành `.env.local`, tự điền key Gemini và mã mời, rồi chạy `npm run kiem-tra-key`. Không commit `.env.local`.

## Lệnh hay dùng

| Lệnh | Để làm gì |
| --- | --- |
| `npm test` | Chạy test |
| `npm run typecheck`, `npm run lint` | Kiểm kiểu và lỗi code |
| `npm run build` | Dựng bản production |
| `npm run kho` | Đếm câu viết sẵn đã duyệt |
| `npm run kho -- duyet.json` | Nạp câu vừa duyệt, chép từ trang duyệt |

Nếu `npm test` báo `Cannot read properties of undefined (reading 'config')` trên Windows, mở lại terminal ở thư mục có ổ đĩa viết hoa (`D:`).

## Tài liệu

- `docs/KE-HOACH.md`: spec đã chốt
- `docs/YEU-CAU-PLAN.md`: yêu cầu kỹ thuật
- `docs/decisions.md`: các quyết định và lý do
- `docs/tham-khao/ke-hoach-goc.html`: bản kế hoạch gốc, mẫu giao diện
- `tasks/plan.md`, `tasks/todo.md`: kế hoạch và danh sách việc
