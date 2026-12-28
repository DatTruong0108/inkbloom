@AGENTS.md

# Xuân lại lại (spring-again)

Web app Tết 2027 cho dưới 50 bạn bè và người thân, phi thương mại, chỉ dùng gói miễn phí. Hai tab: Lời chúc (chính) và Cẩm nang đối đáp họ hàng. Chi tiết ở `docs/KE-HOACH.md`, thứ tự làm ở `docs/CAC-BUOC.md`.

## Lệnh
- `npm run dev`, `npm test`, `npm run typecheck`, `npm run lint`, `npm run build`
- `npm run kiem-tra-key`: xem key Gemini dùng được model nào

Trước khi báo xong một bước: chạy test, typecheck, lint và build, tất cả phải sạch.

## Có sẵn, dùng lại, đừng viết lại
- `src/lib/tho.ts`: kiểm luật lục bát, tứ tuyệt
- `src/lib/xung-ho.ts`: vùng miền, 19 kiểu người nhận, `dien()` thay mã `{t} {g}`
- `src/lib/kiem-tra.ts`: từ kiêng, xưng hô, câu quen, đếm từ, mức nhạy cảm
- `src/lib/prompt.ts`: prompt lời chúc, prompt sửa thơ, bốc công thức
- `src/lib/kho.ts` + `src/data/*.json`: câu viết sẵn. Production chỉ dùng câu có `duyet: true`
- `src/lib/thiep.ts` + `src/app/thiep/[ma]/anh/route.tsx`: thiệp nén trong link, vẽ PNG 1080×1920

## Luật không được phá
- Chữ AI viết phải qua `kiemLoiChuc` trước khi hiện. Thơ phải qua `lucBat` hoặc `tuTuyet`. Không đạt thì không hiện.
- Không có màn hình lỗi trắng: AI hỏng hoặc hết lượt thì chuyển sang câu viết sẵn.
- Tên người nhận không gửi cho AI. Prompt dùng mã `{ten}`, trình duyệt tự thay sau khi nhận kết quả.
- Không ghi log câu chuyện người dùng kể. Không thêm database, đăng nhập, Redis hay analytics.
- Key chỉ nằm trong `.env.local` và chỉ đọc ở server. Không in key, không dùng tiền tố `NEXT_PUBLIC_`.
- Đừng tự sửa câu trong `src/data`. Chủ dự án duyệt từng câu.

## Giao diện
- Điện thoại trước, thử ở 360, 390, 768 và 1280px. Không cuộn ngang. Nút cao ít nhất 44px, ô nhập chữ 16px để iPhone không tự phóng to.
- Màu dùng biến có sẵn: `bg-nen text-muc text-mo text-do bg-mai border-ke`. Nền vàng mai và đỏ giấy điều. Tiêu đề `font-tua` (Phudu chỉ có chữ hoa), nội dung dài dùng font mặc định.
- Chữ trên app viết tiếng Việt tự nhiên, ngắn, giọng miền Nam nhẹ.

## Code
- TypeScript strict, không `any`. Tên hàm và biến theo kiểu tiếng Việt không dấu như code có sẵn.
- Luật mới thì thêm test vào `src/lib/lib.test.ts`.
- Làm đúng bước được giao, không làm trước bước sau. Mỗi bước xong đề nghị một commit.
