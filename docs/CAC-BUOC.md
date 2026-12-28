# Các bước làm với Claude Code

Mỗi bước mở một phiên mới (`/clear`), dán nguyên khối, tự thử trên điện thoại, rồi commit. Đừng dán hai bước cùng lúc.

## Bước 1. Giao diện, chưa có AI

```
Đọc CLAUDE.md và docs/KE-HOACH.md. Làm bước 1: khung app và tab Lời chúc, chưa gọi AI.
- Thanh tab dưới cùng trên điện thoại, trên đầu trang ở máy tính: Lời chúc, Cẩm nang.
- Biểu mẫu Lời chúc đủ mục 1 đến 5 trong kế hoạch, nhớ lựa chọn trên máy.
- Nút Viết lời chúc chỉ sáng khi đủ 10 từ. Bấm thì lấy 3 câu từ layCauSan ở server và hiện thành 3 thẻ, có nút Sao chép.
- Giao diện có không khí Tết: nền vàng mai, đỏ giấy điều, logo, đẹp ở cả chế độ tối.
Trình bày kế hoạch ngắn cho tôi duyệt rồi mới code.
Xong khi: đổi vùng hoặc người nhận thì xưng hô đổi theo, tải lại trang vẫn còn lựa chọn, không cuộn ngang ở 360px, test/typecheck/lint/build sạch.
```

## Bước 2. Gọi Gemini

Trước bước này: chép `env.example` thành `.env.local`, điền key, chạy `npm run kiem-tra-key`. Model nào không chạy thì đổi tên trong `.env.local`.

```
Làm bước 2: Route Handler POST /api/loi-chuc dùng @google/genai và src/lib/prompt.ts, mới làm văn xuôi.
- Kiểm dữ liệu vào bằng zod: chuyện từ 10 từ tới 600 ký tự, xưng hô tối đa 30 ký tự.
- Yêu cầu JSON có cấu trúc, 5 bản. Lọc bằng kiemLoiChuc, giữ tối đa 1 bản có câu quen, chọn 3 bản khác nhau nhất.
- Lỗi, hết lượt hoặc quá 20 giây: thử model dự phòng, rồi layCauSan. Trả thêm trường nguon là "ai" hoặc "san".
- Mã mời đọc từ link ?m=, gửi kèm request, so với MA_MOI ở server.
- Tên người nhận không được có trong request. Trình duyệt thay {ten} sau.
- Lần đầu dùng AI: hỏi xác nhận đủ 18 tuổi. Không xác nhận thì dùng câu có sẵn.
- Chạm để gạch cụm không ưng và nút Viết lại.
Viết test với AI giả lập: trả từ kiêng, trả JSON hỏng, trả lỗi 429.
Xong khi: tắt mạng hoặc sai key vẫn ra 3 câu, không có key nào lọt ra trình duyệt, test/typecheck/lint/build sạch.
```

## Bước 3. Thơ

```
Làm bước 3: thêm lục bát và tứ tuyệt vào /api/loi-chuc theo mục Thơ trong kế hoạch.
Dùng lucBat, tuTuyet và promptSuaTho. Tối đa 2 vòng sửa, tổng thời gian không quá 40 giây.
Trong lúc chờ hiện cảnh "ông đồ đang mài mực", tôn trọng prefers-reduced-motion.
Thêm script npm run thu-tho gọi thật 10 lần mỗi thể và in tỷ lệ đạt ngay vòng đầu, sau sửa, và hỏng.
Xong khi: có test chứng minh bài sai luật không bao giờ được trả về với tên thể thơ.
```

## Bước 4. Thiệp

```
Làm bước 4: từ một bản lời chúc, tạo thiệp và trang xem /thiep/[ma].
- Trang xem: phong bao rung, bấm thì mở ra thiệp. Có thẻ Open Graph để Zalo hiện ảnh xem trước.
- Chọn nền từ public/nen/, mặc định nền đỏ hiện có. Danh sách nền ở src/data/nen.json gồm mã, mô tả, vùng, có hợp nhà có tang không.
- Lời văn xuôi trên thiệp dùng font Be Vietnam Pro cho dễ đọc, tiêu đề giữ Phudu.
- Nút Lưu thiệp với bốn đường lui trong kế hoạch, theo đúng thứ tự.
- Nút "Viết sẵn cho giao thừa": lưu link thiệp trên máy, có danh sách để gửi sau.
Xong khi: thiệp dài nhất không tràn khung, link hỏng hiện trang báo nhẹ nhàng, test/typecheck/lint/build sạch.
```

Tự thử trên máy thật: Zalo, Messenger, Safari, Chrome Android.

## Bước 5. Cẩm nang

```
Làm bước 5: tab Cẩm nang theo kế hoạch.
- Danh sách câu có sẵn từ camNangDung(), lọc theo ba mức, câu đáp thay xưng hô bằng dien().
- Ô tự gõ câu hỏi gọi POST /api/doi-dap, dùng doMuc, mucCuoi và GIONG_THEO_MUC. Mức 2 không có câu đùa.
- Lỗi hoặc hết lượt thì gợi ý câu có sẵn gần nhất.
Viết test cho cả ba mức, nhất là câu về con cái, ly hôn, bệnh, người đã mất.
```

## Bước 6. Đưa lên mạng

```
Làm bước 6: rà lại toàn app trước khi deploy lên Vercel Hobby.
- Thử ở 360, 390, 768, 1280px, sáng và tối. Kiểm tra bàn phím và trình đọc màn hình.
- Chặn công cụ tìm kiếm lập chỉ mục.
- Kiểm tra lại từng dòng trong mục "Luật không được phá" của CLAUDE.md và báo kết quả.
- Viết README ngắn: cách chạy, biến môi trường cần điền trên Vercel.
```

## Việc của bạn, làm song song
- Duyệt nốt kho câu (còn 154 câu). Câu chưa duyệt không hiện ở bản production.
- Vẽ dần nền cắt giấy, mỗi tối vài tấm.
