# Kế hoạch đã chốt

Tên app: **Những ngày Xuân đi, Xuân lại lại**. Tên ngắn: **Xuân lại lại**. Ý từ câu “Ngán nỗi xuân đi xuân lại lại” (Tự Tình II, Hồ Xuân Hương). Vùng mặc định: miền Nam. Mùng 1 là 6/2/2027. Gửi link chậm nhất 30/1/2027.

## Tab Lời chúc (trang chủ)
1. Chọn vùng (Nam mặc định), người nhận. App điền sẵn “Tôi xưng” và “Gọi là”, sửa tay được, nhớ trên máy.
2. Tên người nhận (không bắt buộc). Chỉ nằm ở trình duyệt, không gửi cho AI.
3. Kể một chuyện, **ít nhất 10 từ** (đếm theo tiếng). Có câu mồi để bấm: “Năm qua {g} đã giúp {t}…”, “Nhớ nhất lần…”, “{G} có tật là…”, “Sang năm {t} mong {g}…”.
4. Chọn giọng: ấm áp, dí dỏm, kính trọng, kiểu xưa. Chọn thể: văn xuôi, lục bát (thơ mặc định), tứ tuyệt.
5. Công tắc “Nhà họ đang có tang”: đổi sang lời hỏi thăm, không đùa, không thơ, thiệp nền trầm. **Đang tạm ẩn, xem D-35 trong `docs/decisions.md`.**
6. Nhận 3 bản. Chạm vào cụm không ưng để gạch, bấm “Viết lại” thì AI tránh cụm đó. Danh sách tránh nhớ trên máy.
7. Trong 3 bản, tối đa 1 bản có câu quen kiểu “vạn sự như ý” (`demCauQuen`).

## Thơ
AI viết 6 bài, code chấm. Bài đạt hiện ngay. Bài sai thì xin AI nhiều phương án cho từng câu sai, code ghép lại rồi chấm cả bài, tối đa 2 vòng. Tứ tuyệt vẫn hỏng thì mời đổi sang lục bát. Lục bát vẫn hỏng thì đưa văn xuôi. Không bao giờ hiện bài sai luật mà vẫn gọi tên thể thơ.

## Tab Cẩm nang
- Danh sách câu hỏi có sẵn, bấm là ra câu đáp, không tốn lượt AI.
- Ba mức: 0 nhẹ (lễ phép, lươn lẹo, xéo xắt), 1 cẩn thận (bỏ xéo xắt), 2 chạm nỗi đau (chỉ đáp nhẹ, giữ ranh giới).
- Người dùng tự gõ câu hỏi: `doMuc` chấm trước, AI chấm trong cùng lượt gọi, lấy mức cao hơn. Có công tắc “Chuyện này mình không muốn đùa” (lên mức 2).
- AI không bịa tin (sắp cưới, có bầu), không nhắc lại điều riêng tư người dùng vừa kể.
- Nếu người dùng kể chuyện bị đánh hoặc quá tuyệt vọng thì không viết câu đùa, chỉ nói nhẹ nhàng và khuyên tìm người tin cậy.

## Thiệp
- Ảnh 9:16. Nội dung nén trong link `/thiep/[ma]`. Người mở thấy phong bao rung rồi thiệp hiện ra.
- Bốn đường lui khi lưu: (1) bảng chia sẻ của điện thoại kèm file ảnh, (2) tải qua link https `?tai=1`, (3) hiện ảnh toàn màn hình để nhấn giữ, (4) copy link kèm “Mở bằng trình duyệt”.
- Nền phong cách **cắt giấy**, khoảng 40 tấm, chủ dự án vẽ dần và bỏ vào `public/nen/`. AI chọn mã nền và sticker theo câu chuyện trong cùng lượt gọi.
- Miền Nam: mai vàng, bánh tét; tránh chuối, cam, lê. Miền Bắc: đào, bánh chưng. Miền Trung: mai, bánh tét; tránh đu đủ.

## Gói miễn phí
- Gemini: hai danh sách model, nhanh và mạnh, đọc từ biến môi trường. Hạn mức xem trong AI Studio: mỗi model nhanh khoảng 500 lượt mỗi ngày và 15 lượt mỗi phút, mỗi model mạnh khoảng 20 lượt mỗi ngày và 5 lượt mỗi phút. Không gắn thẻ thanh toán vào dự án Google Cloud.
- Thứ tự khi lỗi hoặc hết lượt: model nhanh kế tiếp → nhóm mạnh (chỉ với thơ) → câu viết sẵn (D-41, D-42).
- Hạn mức reset 15:00 giờ Việt Nam, nên đêm giao thừa và sáng mùng 1 xài chung. Có nút “Viết sẵn cho giao thừa”: lưu thiệp trên máy để gửi sau.
- Link mời `?m=...` mới gọi được AI. Không có mã vẫn xem thiệp và dùng câu có sẵn.
- Điều khoản gói miễn phí của Gemini: không gửi thông tin cá nhân hay nhạy cảm, và app không hướng tới người dưới 18 tuổi. Vì vậy: tên người nhận không gửi đi, dưới ô kể chuyện có dòng “Đừng ghi tên thật, số điện thoại hay chuyện quá riêng”, và lần đầu dùng AI phải xác nhận đủ 18 tuổi. Người dưới 18 dùng câu có sẵn.

## Để sau
Vẽ ảnh riêng bằng Cloudflare Workers AI (FLUX.2 klein 4B), vì chưa có tài khoản Cloudflare.
