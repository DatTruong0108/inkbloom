# Xuân lại lại (inkbloom)

Web app Tết 2027 cho bạn bè và người thân: viết lời chúc, làm thiệp, và cẩm nang đối đáp họ hàng.

## Chạy trên máy

Dự án dùng Node 22 (`.nvmrc`), giống CI và Vercel. Bản mới hơn vẫn chạy được trên máy, npm chỉ cảnh báo.

    npm ci
    npm run dev

Mở http://localhost:3000 thấy trang vàng có logo là chạy được.

Muốn dùng AI thì chép `env.example` thành `.env.local`, tự điền key Gemini và mã mời, rồi chạy `npm run kiem-tra-key`. Không commit `.env.local`.

## Lệnh hay dùng

| Lệnh | Để làm gì |
| --- | --- |
| `npm run check:fast` | Kiểm kiểu, lỗi code, format, phần sàn của `CONSTRAINTS.md` |
| `npm run check:task` | Thêm unit test, chạy sau mỗi việc |
| `npm run check:full` | Thêm độ phủ, build, dung lượng, tốc độ và e2e, chạy cuối giai đoạn |
| `npm run format` | Sửa format |
| `npm test` | Chỉ chạy unit test |
| `npm run test:phu` | Unit test kèm độ phủ `src/lib`, dưới 90% là hỏng |
| `npm run e2e` | Test giao diện trên Chromium và WebKit. Thêm tên để chạy một file: `npm run e2e -- trang-chu` |
| `npm run do:js` | Đo JavaScript lần đầu, tối đa 175 KB |
| `npm run do:lighthouse` | Lighthouse mobile 3 lần, in trung vị. Báo cáo ở `bao-cao-lighthouse/` |
| `npm run build` | Dựng bản production |
| `npm run kho` | Đếm câu viết sẵn đã duyệt |
| `npm run kho -- duyet.json` | Nạp câu vừa duyệt, chép từ trang duyệt |

Nếu `npm test` báo `Cannot read properties of undefined (reading 'config')` trên Windows, dùng `npm run check:task`, hoặc mở lại terminal ở thư mục có ổ đĩa viết hoa (`D:`).

## Cài trình duyệt cho e2e, làm một lần

    npx playwright install chromium webkit --only-shell

Trên Windows, WebKit chạy trong WSL vì Smart App Control chặn file chưa ký của nó. Cài thêm thư viện trong WSL, thay `1.66.1` bằng phiên bản `@playwright/test` trong `package.json`:

    wsl -u root -- npx -y playwright@1.66.1 install-deps webkit

Chưa cài WSL thì chỉ chạy Chromium: `npm run e2e -- --project=chromium*`.

## Tài liệu

- `docs/RUNBOOK.md`: cách chạy từng lệnh, đọc kết quả và xử lý lỗi
- `docs/KE-HOACH.md`: spec đã chốt
- `docs/YEU-CAU-PLAN.md`: yêu cầu kỹ thuật
- `docs/decisions.md`: các quyết định và lý do
- `CONSTRAINTS.md`: ngưỡng chất lượng và lệnh kiểm
- `docs/tham-khao/ke-hoach-goc.html`: bản kế hoạch gốc, mẫu giao diện
- `tasks/plan.md`, `tasks/todo.md`: kế hoạch và danh sách việc
