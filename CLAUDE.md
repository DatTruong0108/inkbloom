@AGENTS.md

# Xuân lại lại (inkbloom)

Web app Tết 2027 cho dưới 50 bạn bè và người thân, phi thương mại, chỉ dùng gói miễn phí. Hai tab: Lời chúc (chính) và Cẩm nang đối đáp họ hàng. Spec ở `docs/KE-HOACH.md`, yêu cầu kỹ thuật ở `docs/YEU-CAU-PLAN.md`, thứ tự làm ở `tasks/plan.md` và `tasks/todo.md`, quyết định ở `docs/decisions.md`.

## Lệnh
- `npm run dev`, `npm test`, `npm run typecheck`, `npm run lint`, `npm run build`
- `npm run check:fast`: typecheck, lint, format, phần sàn. `check:task`: thêm unit test. `check:full`: thêm độ phủ `src/lib`, build, dung lượng, tốc độ và e2e
- `npm run do:js`: đo JavaScript lần đầu. `npm run do:canh`: đo dung lượng cảnh ông đồ. `npm run do:lighthouse`: đo tốc độ, lấy trung vị
- `npm run e2e -- <tên>`: test giao diện. Import `test` từ `e2e/ho-tro.ts`, không lấy thẳng từ Playwright, để luôn chặn mạng ngoài
- `npm run format`: sửa format. Không format `src/data` và file `.md`
- `npm run kiem-tra-key`: xem key Gemini dùng được model nào
- `npm run thu-tho`: đo thơ. Gọi Gemini thật, tới 30 lượt, chỉ chủ dự án chạy. `npm run thu-tho -- --cham <thư mục>`: tính điểm nghĩa, không gọi AI
- `npm run kho`: đếm câu đã duyệt. `npm run kho -- duyet.json`: nạp câu chủ dự án vừa duyệt
- Thêm hoặc đổi lệnh thì cập nhật `docs/RUNBOOK.md` trong cùng việc đó

## Kiểm và soát
Đọc `CONSTRAINTS.md` trước khi viết code. Không nới ngưỡng trong đó để cho qua kiểm.

Quy định này thay cho hướng dẫn chung về việc chạy `code-reviewer` trước mỗi lần báo xong hoặc commit.
- Mỗi việc: chạy `check:task` và e2e liên quan.
- Cuối mỗi giai đoạn và trong CI: chạy `check:full`.
- `code-reviewer` soát riêng các việc G1-12, 15, 18, 19, 24, 29, 30, 33, 37. Các việc khác soát chung ở cuối giai đoạn.
- Quét key trong phần sắp commit thì lần nào cũng làm.

## Có sẵn, dùng lại, đừng viết lại
- `src/lib/tho.ts`: kiểm luật lục bát, tứ tuyệt
- `src/lib/xung-ho.ts`: vùng miền, 19 kiểu người nhận, `dien()` thay mã `{t} {g}`
- `src/lib/kiem-tra.ts`: từ kiêng, xưng hô, câu quen, đếm từ, mức nhạy cảm
- `src/lib/prompt.ts`: prompt lời chúc, prompt thơ viết ý trước, bài mẫu, bốc công thức
- `src/lib/do-nang.ts` + `src/app/components/LoiNhan.tsx`: dò chuyện bạo lực hoặc tuyệt vọng, và lời nhắn đã duyệt. Không sửa chữ trong lời nhắn
- `src/lib/doc-dan.ts`: lấy từng bản từ JSON đang chảy về. `chon-ban.ts`: giữ hay bỏ từng bản văn xuôi, tối đa 3 bản
- `src/lib/vong-tho.ts`: vòng viết và sửa thơ, tối đa 3 lượt gọi. `ghep-cau.ts`: tìm câu sai, prompt xin phương án, ghép câu rồi chấm lại. `khung-van.ts`: kho vần và khung vần
- `src/app/server/goi-tho.ts`: nối vòng thơ với `goi-ai.ts`
- `src/lib/su-kien.ts`: hợp đồng của `POST /api/loi-chuc`. `src/app/server/viet-van-xuoi.ts`: AI viết, thiếu thì bù câu viết sẵn. `kiem-moi.ts`: mã mời, chống gọi trùng và gọi dày
- `src/lib/kho.ts` + `src/data/*.json`: câu viết sẵn. Production chỉ dùng câu có `duyet: true`
- `src/app/server/goi-ai.ts`: gọi Gemini, tự sang model kế tiếp theo hai danh sách nhanh và mạnh. File duy nhất trong app được dùng `@google/genai`
- `src/lib/ten-nguoi.ts`: che tên người nhận trước khi gửi, thay `{ten}` sau khi nhận. `src/lib/doc-su-kien.ts` + `src/app/features/loi-chuc/use-loi-chuc.ts`: gọi `/api/loi-chuc` từ trình duyệt, hủy được, thiếu thì bù câu viết sẵn
- `src/lib/tach-cum.ts`: tách lời chúc thành cụm để chạm, danh sách cụm tránh. `src/app/components/BanPhim.tsx`: lo bàn phím ảo
- `src/app/features/cho/KhungCho.tsx` + `use-cho.ts`: khung chung cho cảnh chờ, lo khi nào hiện, khi nào dừng, đọc gì, tải cảnh lúc rảnh. Nơi cần cảnh chờ thì đặt `KhungCho` chung ô `relative isolate` với kết quả. `CanhCho.tsx` lo mờ dần và đổi cảnh, `OngDo.tsx` + `ong-do-nhip.ts` là hình và nhịp, không dùng thẳng (D-54). Xem thử ở `/xem-thu` (chỉ có ở dev)
- `src/app/features/cho/NetMuc.tsx`: nét mực nở hoa trên đầu thẻ. Khung bao ngoài phải có `overflow-x: clip`, thẻ phải có `isolation: isolate` và không tô nền. `KhungGiay.tsx`: khung giấy đỏ, `ThanhTab` phủ lên khi chuyển tab chậm (D-55)
- `src/lib/thiep.ts` + `src/app/thiep/[ma]/anh/route.tsx`: thiệp nén trong link, vẽ PNG 1080×1920

## Luật không được phá
- Chữ AI viết phải qua `kiemLoiChuc` trước khi hiện. Thơ phải qua `lucBat` hoặc `tuTuyet`. Không đạt thì không hiện.
- Không có màn hình lỗi trắng: AI hỏng hoặc hết lượt thì chuyển sang câu viết sẵn.
- Tên người nhận không gửi cho AI. Prompt dùng mã `{ten}`, trình duyệt tự thay sau khi nhận kết quả.
- Không ghi log câu chuyện người dùng kể. Không thêm database, đăng nhập, Redis hay analytics.
- Key chỉ nằm trong `.env.local` và chỉ đọc ở server. Không in key, không dùng tiền tố `NEXT_PUBLIC_`.
- Đừng tự sửa câu trong `src/data`. Chủ dự án duyệt từng câu.
- Tính năng nhà có tang đang tạm ẩn bằng cờ trong `src/lib/tinh-nang.ts`. Không để lộ cho người dùng, không làm thêm, xem D-35.

## Giao diện
- Điện thoại trước, thử ở 360, 390, 768 và 1280px. Không cuộn ngang. Nút cao ít nhất 44px, ô nhập chữ 16px để iPhone không tự phóng to.
- App dùng chủ yếu trên điện thoại (D-53). Ô nhập chữ mới: bọc ô và nút đi kèm bằng `data-tren-ban-phim`, thêm ca vào `e2e/ban-phim.spec.ts`. Thử cả màn hình ngang.
- Màu dùng biến có sẵn: `bg-nen text-muc text-mo text-do bg-mai border-ke`. Nền vàng mai và đỏ giấy điều. Tiêu đề `font-tua` (Phudu chỉ có chữ hoa), nội dung dài dùng font mặc định.
- Chữ trên app viết tiếng Việt tự nhiên, ngắn, giọng miền Nam nhẹ.

## Code
- TypeScript strict, không `any`. Tên hàm và biến theo kiểu tiếng Việt không dấu như code có sẵn.
- Luật mới thì thêm test vào `src/lib/lib.test.ts`.
- Làm đúng việc được giao trong `tasks/todo.md`, không làm trước việc sau. Mỗi việc xong thì tick, ghi chú và đề nghị một commit. Mỗi giai đoạn một nhánh.
- Quyết định mới hoặc đổi ý thì thêm mục vào `docs/decisions.md`, không sửa mục cũ.
