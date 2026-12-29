# Kế hoạch triển khai — inkbloom (“Xuân lại lại”), Giai đoạn 1

- Nguồn: `docs/KE-HOACH.md` (spec đã chốt), `docs/YEU-CAU-PLAN.md`, bản kế hoạch gốc ([artifact](https://claude.ai/artifact/2RXSrfYJXv6SwmVoPW9zAx)) và [kho 200 câu](https://claude.ai/artifact/K6s8XCVwEjo6mHEm2WF6CR)
- Ngày lập: 2026-12-29
- Mốc: gửi link cho mọi người **chậm nhất thứ Bảy 30/1/2027**. Đêm giao thừa là 5/2/2027 (29 tháng Chạp, năm nay tháng Chạp thiếu), mùng 1 là 6/2/2027
- Sửa lần 1 theo góp ý ở `tasks/prompt.md`: 2026-12-29. Việc mới: G1-39, G1-40, G1-41
- Sửa lần 2, tăng tỷ lệ thơ đúng luật: 2026-12-29, **đã duyệt**. Đổi G1-15, G1-41, G1-16, G1-24 (D-32, D-33, D-34)
- Trạng thái: **đã duyệt 2026-12-29, đang làm**. Danh sách việc để tick nằm ở [todo.md](todo.md)

File này trả lời vì sao và theo thứ tự nào. Tiêu chí nghiệm thu chi tiết nằm ở `todo.md`. Hai file dùng chung mã việc `G1-xx`.

---

## 1. Phạm vi đã chốt

Web app Tết cho dưới 50 người thân quen, chạy Next.js trên gói miễn phí. Coi là đúng khi người dùng mở link trong Zalo, có lời chúc hoặc thơ đúng luật, lưu được thiệp, và không bao giờ gặp màn hình lỗi trắng.

**Thuộc giai đoạn 1**

1. Tab Lời chúc: 3 vùng, 19 kiểu người nhận, kể chuyện từ 10 từ, 4 giọng, 3 thể, gạch cụm rồi viết lại. [TẠM HOÃN] Công tắc nhà có tang (D-35).
2. AI Gemini có model dự phòng và câu viết sẵn, trả dần từng bản.
3. Lục bát và tứ tuyệt, code chấm luật, sửa tối đa 2 vòng.
4. Thiệp 1080×1920 nằm trong link, 4 cách lưu, “Viết sẵn cho giao thừa”.
5. Tab Cẩm nang ba mức, có ô tự gõ câu hỏi.
6. Sáu hiệu ứng chờ, vẽ bằng SVG và CSS.
7. CI, ngưỡng hiệu năng và khả năng tiếp cận ở mục 3 và 5 của `YEU-CAU-PLAN.md`.

**Không thuộc giai đoạn 1:** đấu trường, vẽ ảnh riêng bằng Cloudflare, đăng nhập, database, Redis, analytics. Nút “đậm chất quê” cho giọng Trung có trong bản gốc nhưng không có trong `KE-HOACH.md`, nên cũng không làm.

### 1.1 Kiến trúc và luồng dữ liệu

```
TRÌNH DUYỆT                                    SERVER (Vercel, Singapore)            GEMINI
-----------                                    --------------------------            ------
Trang tĩnh "/" (hiện được khi chưa có JS)
  Biểu mẫu ── localStorage: vùng, xưng hô, cụm tránh, thiệp để dành
     │
     ├─ chọn người nhận ──► GET /api/cau-san ─► layCauSan() ─► mẫu còn mã {t} {g}
     │                         trình duyệt tự gọi dien(), giữ sẵn trong máy
     │
     └─ Viết lời chúc ────► POST /api/loi-chuc
        (KHÔNG có tên         1. zod, mã mời, dò chuyện nặng (trúng thì dừng, không gọi AI)
         người nhận)          2. promptLoiChuc() ──────────────────────────► model nhanh
                              3. đọc JSON dần từng bản ◄──────────────────── (stream)
                              4. kiemLoiChuc / lucBat / tuTuyet
        ◄── NDJSON ────────── 5. bản nào đạt thì gửi ngay bản đó
     thay {ten} tại máy       6. chậm hoặc lỗi ► model kế tiếp ► câu viết sẵn
     │
     └─ Tạo thiệp ─► maHoa() ─► link /thiep/[ma] ─► trang xem, phong bao
                                └─ /thiep/[ma]/anh ─► PNG, cache một năm
```

- Server không lưu gì. Thiệp nằm trong link, lựa chọn nằm trên máy người dùng.
- Mất mạng giữa chừng thì trình duyệt dùng câu đã lấy sẵn.
- Câu viết sẵn luôn gửi xuống ở dạng mẫu. Trình duyệt thay `{t}`, `{g}`, `{ten}`, nên sửa xưng hô sau khi lấy vẫn đúng.
- Trang chủ giữ nguyên `?m=` trên địa chỉ. Link thiệp là địa chỉ riêng, không bao giờ kèm mã mời.
- Dòng sự kiện của `/api/loi-chuc`, mỗi dòng một JSON:

| `loai` | Nội dung | Dùng để |
| --- | --- | --- |
| `trang-thai` | `viec`: `viet`, `soat-van`, `sua-cau` kèm số câu | Dòng chữ dưới cảnh ông đồ |
| `ban` | `id`, `the`, `chu`, `nguon`: `ai` hoặc `san` | Hiện một thẻ |
| `nen` | mã nền, tối đa 2 mã sticker | Gợi ý thiệp |
| `loi-nhan` | không kèm chữ, trình duyệt có sẵn lời nhắn đã duyệt | Chuyện bạo lực hoặc tuyệt vọng, thay cho mọi bản |
| `xong` | `nguon`, có thể kèm `goiY: "luc-bat"` | Kết thúc |

Lỗi trước khi bắt đầu trả JSON thường `{ error: { code, message } }`: 400 dữ liệu sai, 403 sai mã mời, 429 gọi quá dày. Trình duyệt gặp lỗi nào cũng chuyển sang câu viết sẵn.

---

## 2. Hiện trạng repo (đã xác minh ngày 2026-12-29)

| Mục | Trạng thái |
| --- | --- |
| Khung dự án | Next.js 16.5.3, React 19.3.1, Tailwind 4.3.3, TypeScript strict. `cacheComponents` và `partialPrefetching` đang bật |
| Đã có, dùng lại | `src/lib` (7 file), `src/data`, `src/app/thiep/[ma]/anh`, `scripts/kiem-tra-key.mjs` |
| Lệnh | 13/13 test qua. Typecheck, lint, build sạch (chạy trên bản sao ngoài repo) |
| Thiếu so với `YEU-CAU-PLAN.md` | `docs/tham-khao/`, `scripts/kho.mjs`, lệnh `npm run kho`, trường `idDap` trong `cam-nang.json`. Có đủ trong `Downloads/inkbloom.zip` |
| Chưa có | CI, Prettier, đo độ phủ, Playwright, `vercel.json`, `public/nen/` |
| Môi trường chạy | Máy đang dùng Node 26.5, CI yêu cầu Node 22. Chưa có `.nvmrc` |
| Biến môi trường | `GEMINI_API_KEY`, `GEMINI_MODEL_NHANH`, `GEMINI_MODEL_MANH`, `MA_MOI` (D-38) |
| Nhánh | `main`, sạch. Repo công khai, `main` chưa được bảo vệ |
| Tài khoản | Đã có Google AI Studio và Vercel (góp ý vòng 2). Chưa có Cloudflare, không cần |

**Câu viết sẵn đã duyệt**

| Nhóm | Văn xuôi | Lục bát | Tứ tuyệt |
| --- | --- | --- | --- |
| Sếp | 12/12 | 0/2 | 0/1 |
| Đồng nghiệp | 11/11 | 0/2 | không có |
| Bạn thân | 13/13 | 0/1 | 0/1 |
| Crush | 0/14 | 0/2 | 0/1 |
| Ông bà | 0/14 | 0/2 | 0/1 |
| Ba má | 0/16 | 0/2 | 0/1 |
| Họ hàng | 0/20 | 0/2 | không có |
| Dùng cho ai cũng được | 0/12 | 0/3 | 0/1 |
| Nhà có tang [TẠM HOÃN] | 0/8 | không có | không có |

Cẩm nang: 10/29 câu hỏi đã duyệt, đủ cả ba mức. Số còn chờ là 106 lời chúc và thơ, cộng 48 câu đáp của 19 câu hỏi, khớp con số 154 trong yêu cầu. Trang duyệt trên claude.ai cũng mới có 3 nhóm đầu, trùng với repo.

---

## 3. Những điều đã xác minh bằng cách chạy thật

1. **JavaScript lần đầu là 140,1 KB gzip, không tính polyfill.** Đo trên bản build của trang tạm. ⇒ Còn khoảng 35 KB cho code của app dưới ngưỡng 175 KB. Ngưỡng này thực tế nếu không thêm thư viện phía trình duyệt.
2. **Trang tạm đạt Lighthouse mobile 100/100/100**, LCP khoảng 0,76 giây, TBT 49–60 ms, CLS 0 (3 lần, chạy trên máy này). ⇒ Đủ dư địa. Máy của GitHub chậm hơn, nên phải đo lại ở G1-07.
3. **Vẽ một thiệp mất 164–277 ms**, ảnh 46 KB, cache một năm. ⇒ Không cần đổi cách vẽ.
4. **`preferredRegion` không còn nên dùng.** Tài liệu Next đi kèm và Vercel đều hướng sang cấu hình vùng của Vercel. ⇒ Đặt `regions` trong `vercel.json`.
5. **Hàm trên Vercel Hobby chạy tối đa 300 giây và chỉ được một vùng.** ⇒ 40 giây cho thơ là đủ.
6. **Singapore có trong danh sách vùng của Gemini API, Hồng Kông không có.** Đã đọc trực tiếp trang của Google ngày 29/12. ⇒ Chọn `sin1`, gọi thử thật ở chốt chặn A.
7. **SDK Gemini mặc định không tự thử lại.** Đã đếm trên máy chủ giả luôn trả 429: mặc định 1 request, `attempts: 1` cũng 1, còn truyền `retryOptions` mà thiếu `attempts` thì thành 5. Gọi thường và gọi stream như nhau. Hủy phía mình không trả lại lượt đã gọi. ⇒ Vẫn ghi rõ `attempts: 1` để không ai vô tình bật lên, có test đếm request, và chống bấm hai lần ở trình duyệt.
8. **`cacheComponents` không cho khai báo `runtime`.** ⇒ Mọi route chạy Node mặc định, không khai báo `runtime`.
9. **Vài bài thơ viết sẵn ghi cứng cách gọi**, ví dụ “Chúc anh chân bước vững vàng”, “Chúc cho ba má khỏe hoài”. Người dùng gọi sếp là “chị” hoặc chọn vùng Bắc sẽ nhận bài sai xưng hô. ⇒ G1-12 lọc các bài này theo cặp xưng hô.
10. **Có duyệt hết thì tứ tuyệt viết sẵn cũng không nhóm nào đủ 3 bài.** ⇒ Thiếu thơ thì bù văn xuôi và ghi rõ.
11. **Nền WebP làm thiệp trắng mà không báo lỗi.** Cùng một ô màu đỏ: PNG và JPG ra đúng màu `192,13,32`, WebP trả 200 nhưng điểm ảnh trong suốt. ⇒ Nền chỉ nhận JPG, PNG, test phải đọc điểm ảnh (G1-26).
12. **`@fontsource` chỉ có `woff2`, còn `ImageResponse` chỉ nhận `ttf`, `otf`, `woff`.** ⇒ Lấy TTF Be Vietnam Pro Regular và Bold từ kho Google Fonts, kèm giấy phép `OFL.txt`.
13. **Font khai riêng bộ `vietnamese` sẽ tự sinh “vn Fallback” là Arial.** Bản build thử ra `'vn', 'vn Fallback'`, nên chữ không dấu sẽ rơi vào Arial trước khi tới bộ `latin`. Đặt `adjustFontFallback: false` thì chỉ còn `'vnTat'`. ⇒ D-10.
14. **Vitest không tìm thấy gói `server-only`**, dù Next tự hiểu khi build. Đặt alias tới `next/dist/compiled/server-only/empty.js` thì test chạy. ⇒ G1-15.
15. **Tổng đài 117 về bạo lực gia đình có thật, ra mắt 8/9/2026.** Các bài báo cũ hơn vẫn ghi 111. ⇒ Giữ 117 trong bản nháp, kiểm lại cả bốn số trước khi ra mắt.
16. **Tài liệu Gemini trên web viết cho Interactions API** (`response_format`, `thinking_level`), còn dự án gọi `generateContent`. Theo kiểu dữ liệu của `@google/genai` 3.12.0, tên đúng là `responseJsonSchema` kèm `responseMimeType`, và `thinkingConfig.thinkingLevel`. ⇒ G1-15 theo SDK.
17. **Hai model trong `env.example` mặc định suy nghĩ ở mức `minimal`**, và đều nhận `minimal`, `low`, `medium`, `high`, theo bảng của Google. Tài liệu không nói gửi mức không hỗ trợ thì ra sao. ⇒ Tự giữ bảng model và mức (D-33), đo mức cao hơn ở G1-16.
18. **Code mẫu ghép câu và khung vần qua đủ 6 test với `tho.ts` hiện có**, nhưng chạy thử thêm thì lộ bốn chỗ hở, ghi trong G1-41. Ghép 6 phương án cho cả 4 câu mất khoảng 16 ms mỗi bài. ⇒ Sửa chỗ hở khi chép vào.

### Chỗ các tài liệu lệch nhau và cách xử lý

| Lệch | Xử lý trong plan |
| --- | --- |
| `CAC-BUOC.md` lấy 5 bản rồi chọn 3 bản khác nhau nhất; `YEU-CAU-PLAN.md` muốn hiện ngay bản đạt đầu tiên | Theo `YEU-CAU-PLAN.md`: nhận theo thứ tự, bỏ bản quá giống bản đã hiện (D-05) |
| `CAC-BUOC.md` xếp giao diện trước, chưa có CI | Theo `YEU-CAU-PLAN.md`. Bản zip đã bỏ `CAC-BUOC.md` nên G1-02 cũng bỏ |
| `KE-HOACH.md` nói AI chọn nền và sticker; `prompt.ts` và dạng thiệp hiện tại chưa có | Làm ở G1-30, link thiệp cũ vẫn mở được |
| Mã mời mẫu `nhadat` nằm trong repo công khai | Bạn đã chốt giữ công khai và đổi mã. Mã thật chỉ đặt trên Vercel và `.env.local` |
| Hướng dẫn chung của bạn muốn viết tài liệu tiếng Anh, class CSS kiểu BEM | Dự án này viết tiếng Việt theo yêu cầu. Bố cục dùng Tailwind như code có sẵn, BEM dùng cho CSS viết tay |
| Bộ skill đang cài là 0.6.7, thiếu `constraint-driven-development`, `accessibility-engineering` và lệnh `/agent-skills:constraints` | Bạn cập nhật plugin trước G1-03 (mục 11) |

---

## 4. Quyết định cần ghi vào `docs/decisions.md`

| Mã | Quyết định | Lý do | Đã loại |
| --- | --- | --- | --- |
| D-01 | **Trả kết quả bằng NDJSON qua `POST /api/loi-chuc`** | Hiện được từng bản, hủy được khi rời trang, không cần thư viện | Chờ đủ 3 bản: chậm. Server Action: khó hủy. SSE: `EventSource` không gửi POST |
| D-02 | **Vùng `sin1`, đặt trong `vercel.json`** | Gần Việt Nam, Gemini hỗ trợ, Hobby chỉ cho một vùng | `hkg1`: Gemini không hỗ trợ. `iad1` mặc định: xa |
| D-03 | **Câu viết sẵn lấy trước khi cần**, qua `GET /api/cau-san`, trả mẫu còn mã `{t}` `{g}`, `no-store` | AI hỏng hay mất mạng vẫn có câu ngay. Sửa xưng hô sau khi lấy vẫn đúng | Đóng cả kho vào JavaScript: nặng và lộ câu chưa duyệt. Thay xưng hô ở server: sai khi người dùng sửa sau |
| D-04 | **Giữ `layCauSan` nguyên vẹn, lọc thêm ở lớp gọi.** Server ưu tiên đúng giọng và trả tối đa 9 mẫu. Trình duyệt bỏ thơ ghi cứng cách gọi không khớp rồi lấy 3 | Không viết lại phần đã qua test. Lọc ở trình duyệt vì xưng hô có thể đổi sau khi lấy | Sửa thơ trong kho: bạn mới có quyền sửa |
| D-05 | **Bản đạt đầu tiên hiện ngay.** Bản sau bị bỏ nếu trùng quá nửa số cụm hai tiếng với bản đã hiện, hoặc là bản thứ hai có câu quen | Đạt mục tiêu 4 giây mà vẫn đa dạng | Chờ đủ 5 bản để so |
| D-06 | **Thời hạn văn xuôi:** 6 giây chưa có bản đạt thì gọi dự phòng, 15 giây thì đưa câu viết sẵn. **Thơ:** tổng 40 giây. SDK đặt `attempts: 1` | Người dùng không phải chờ vô hạn. SDK mặc định đã không thử lại, ghi rõ để cấu hình sau này không vô tình bật thành 5 lần | Bỏ trống và tin vào mặc định |
| D-07 | **Chống bấm hai lần ở trình duyệt**, kèm mã yêu cầu để server bỏ lượt trùng trong cùng một máy chủ | Đủ cho 50 người, không cần Redis | Redis: ngoài phạm vi. Phần ở server chỉ là lớp phụ vì mỗi máy chủ có bộ nhớ riêng |
| D-08 | **Nhóm chưa đủ 3 câu đã duyệt, tính cả câu mượn, thì hiện “Sắp có” và chưa chọn được**, kể cả khi AI chạy. Đủ câu thì tự mở. Bạn đã chốt ngưỡng này | AI hỏng thì vẫn luôn có đường lui | Mở nhóm chỉ dựa vào AI: hỏng là trắng tay |
| D-09 | **Thiếu thơ viết sẵn thì bù văn xuôi**, ghi “Chưa có thơ viết sẵn cho người này, gửi bạn lời văn xuôi” | Không gọi sai tên thể thơ | Hiện thơ chưa duyệt |
| D-10 | **Font tải bằng `next/font/local`** từ file `@fontsource`: Be Vietnam Pro 400 và 700, Phudu 800. Bộ `vietnamese` và bộ `latin` là hai họ font riêng, khai `unicode-range` bằng `declarations`. Bộ `vietnamese` đứng trước và đặt `adjustFontFallback: false`, bộ `latin` giữ font thay thế cùng cỡ | Khoảng 87 KB thay vì 139 KB nếu tải đủ 5 kiểu. Không để Arial chen giữa hai bộ (mục 3 điểm 13) | `next/font/google`: build phụ thuộc mạng. Để mặc định: chữ không dấu ra Arial |
| D-11 | **Không thêm gói nào chạy ở trình duyệt.** Gói mới chỉ dùng lúc phát triển (bảng dưới) | Giữ ngưỡng 175 KB | Thư viện animation, state, UI kit |
| D-12 | **AI giả lập:** test API thay lớp gọi Gemini; Playwright chặn request ở trình duyệt | CI không cần key, production không chứa code giả lập | Biến môi trường bật AI giả trên server |
| D-13 | **Trang xem thử hiệu ứng là `page.dev.tsx`**, đuôi `dev.tsx` chỉ nhận khi chạy dev | Trang không có trong bản build, không chỉ là bị ẩn | Trả 404 bằng điều kiện: code vẫn bị đóng gói |
| D-14 | **Chặn lập chỉ mục bằng thẻ `noindex`**, không chặn bằng `robots.txt` | Zalo vẫn đọc được trang để hiện ảnh xem trước | `Disallow: /` có thể làm mất ảnh xem trước |
| D-15 | **Bỏ emoji khi vẽ thiệp** | Bộ vẽ tải hình emoji từ mạng ngoài, chậm và dễ hỏng | Nhúng cả bộ emoji |
| D-16 | **Code theo tính năng:** `src/app/features/<tên>/`. Hàm dùng chung không có hiệu ứng phụ ở `src/lib`, phần server ở `src/app/server` | Hợp hướng dẫn chung, không phải dời `src/lib` | Dời code có sẵn |
| D-17 | **Cẩm nang có lựa chọn người hỏi riêng**, chỉ gồm họ hàng, mặc định “bác” | Đang chọn “bạn thân” bên Lời chúc thì câu đáp cẩm nang không thể xưng “tao” | Dùng chung lựa chọn hai tab |
| D-18 | **Nền thiệp chỉ dùng JPG hoặc PNG**, chữ thiệp dùng TTF | WebP ra ảnh trắng mà vẫn trả 200 | WebP, AVIF |
| D-19 | *Phần sửa gộp đã được D-32 thay ngày 2026-12-29. Mức tối đa 3 lượt gọi vẫn giữ.* **Sửa thơ theo cụm:** mỗi vòng 1 lượt gọi, gửi cùng lúc các bài ít lỗi nhất, tối đa bằng số bài còn thiếu. Cả lần bấm tối đa 3 lượt, tính cả lượt gọi model dự phòng | Cùng một lượt mà sửa được tới 3 bài, nên dễ đủ 3 bản và không tốn thêm hạn mức. Bài nào đạt ở vòng nào thì giữ luôn | Chỉ sửa bài ít lỗi nhất bằng `promptSuaTho`: mỗi vòng thêm nhiều nhất 1 bài. Sửa từng bài một lượt: có thể tốn 9 lượt |
| D-20 | **Chuyện bạo lực hoặc tuyệt vọng do code dò, trước khi gọi AI**, dùng chung cho hai API | Chuyện nặng không bị gửi đi và không phụ thuộc AI đoán đúng | Để AI tự nhận ra |
| D-21 | **Giữ `?m=` trên địa chỉ trang chủ** | Bộ nhớ của Zalo không dùng chung với Safari hay Chrome, xóa đi thì “Mở bằng trình duyệt” mất mã | Xóa sau khi nhớ: gọn hơn nhưng làm hỏng cách mở lại |
| D-22 | **8 sticker** (bánh tét, bánh chưng, mai, đào, bao lì xì, ấm trà, dưa hấu, đèn lồng). **Thơ viết sẵn 2 câu vẫn dùng**, thơ AI phải đủ 4 câu | Bạn đã chốt | — |
| D-23 | **Vẫn dùng Gemini gói miễn phí** dù điều khoản ghi “not for consumer use”. Bạn chấp nhận ngày 2026-12-29 | App riêng tư, dưới 50 người, phi thương mại, có mã mời và cổng 18 tuổi | Chỉ dùng câu viết sẵn |

Các quyết định từ D-24 chỉ ghi trong `docs/decisions.md`. Phần thơ xem D-32 (ghép câu), D-33 (mức suy nghĩ) và D-34 (đo ba cách rồi chọn).

**Gói mới, tất cả là `devDependencies`, thêm 0 KB cho người dùng**

| Gói | Lý do | Việc |
| --- | --- | --- |
| `prettier` | Bước format mà bạn yêu cầu | G1-03 |
| `@vitest/coverage-v8` | Đo độ phủ `src/lib` | G1-04 |
| `@playwright/test`, `@axe-core/playwright` | Test giao diện và khả năng tiếp cận | G1-06 |
| `@lhci/cli` | Lighthouse CI, lấy trung vị | G1-07 |
| `sharp` | Đọc điểm ảnh trong test thiệp. Đã đi kèm Next, chỉ khai báo rõ ra | G1-26 |

---

## 5. Quy ước code cho dự án này

- **Ngôn ngữ:** tài liệu, chú thích và chữ giao diện bằng tiếng Việt. Tên hàm và biến tiếng Việt không dấu như `src/lib`. File component viết PascalCase, file khác viết kebab-case.
- **Cây thư mục:**
  - `src/lib` — luật và hàm thuần, không gọi mạng, không React
  - `src/app/features/loi-chuc`, `thiep`, `cam-nang`, `cho` — giao diện, hook và test của từng phần
  - `src/app/server` — gọi Gemini, kiểm mã mời. Trình duyệt không được import
  - `src/app/api` — route mỏng: kiểm dữ liệu vào rồi gọi `server` và `lib`
  - `e2e` — test Playwright
- **CSS:** Tailwind cho bố cục, dùng biến màu có sẵn. Cảnh động viết CSS riêng, một khối cho mỗi cảnh: `ong-do`, `net-muc`, `bao-li-xi`, `phong-bao`, `khung-giay`. Trạng thái dùng `data-*`.
- **Test:** luật mới thêm vào `src/lib/lib.test.ts`. Không nới hay xóa assertion để test xanh. Chọn phần tử bằng vai trò hoặc `data-testid`.
- **Kiểm và soát:** mỗi việc chạy `check:task` và e2e liên quan. `check:full` chạy cuối giai đoạn và trong CI. `code-reviewer` soát riêng các việc 12, 15, 18, 19, 24, 29, 30, 33, 37; việc khác soát chung ở cuối giai đoạn.
- **Cách gọi ngày Tết:** viết “đêm giao thừa”, cần ngày thì ghi 5/2/2027. Năm nay tháng Chạp chỉ có 29 ngày.
- **Commit:** một commit một việc, chỉ commit khi bạn yêu cầu. Mỗi giai đoạn một nhánh và một pull request.
- **Trước khi code phần nào của Next hoặc Gemini SDK**, đọc tài liệu trong `node_modules` của đúng phiên bản.

---

## 6. Sơ đồ phụ thuộc

```
G1-01 đồng bộ dữ liệu
├── G1-02 đồng bộ tài liệu
└── G1-03 lệnh kiểm
    ├── G1-04 độ phủ
    │   └── G1-05 CI nền                     (cần thêm 03)
    │       ├── G1-06 Playwright
    │       │   └── G1-07 Lighthouse, dung lượng
    │       └── G1-08 Vercel
    ├── G1-09 khung app, font
    │   ├── G1-10 người nhận, xưng hô
    │   │   ├── G1-11 kể chuyện
    │   │   │   └── G1-12 câu viết sẵn
    │   │   │       └── G1-13 chốt chặn câu  (cần thêm 01)
    │   │   │           └── G1-14 nhà có tang  [TẠM HOÃN, không việc nào chờ]
    │   │   └── G1-32 cẩm nang có sẵn
    │   └── G1-21 khung chờ, trang xem thử
    │       └── G1-22 ông đồ
    │           └── G1-23 nét mực, giấy đỏ   (cần thêm 12)
    ├── G1-15 lớp gọi Gemini
    │   ├── G1-16 đo tỷ lệ thơ               (cần thêm 41)
    │   └── G1-18 API văn xuôi               (cần thêm 17, 39)
    │       ├── G1-19 nối giao diện          (cần thêm 12, 21)
    │       │   └── G1-20 gạch cụm, viết lại
    │       ├── G1-24 API thơ                (cần thêm 16)
    │       │   └── G1-25 giao diện thơ      (cần thêm 19, 22)
    │       └── G1-33 API đối đáp            (cần thêm 39)
    │           └── G1-34 tự gõ câu hỏi      (cần thêm 21, 32)
    ├── G1-17 đọc dần và chọn bản
    ├── G1-39 dò chuyện nặng
    ├── G1-41 vòng sửa thơ
    └── G1-26 nền thiệp
        └── G1-27 trang xem thiệp            (cần thêm 21)
            ├── G1-40 ảnh xem trước 1200×630
            └── G1-28 tạo thiệp              (cần thêm 12)
                ├── G1-29 bốn cách lưu
                │   └── G1-31 viết sẵn giao thừa  (cần thêm 28)
                └── G1-30 AI chọn nền        (cần thêm 18)

G1-35 tiếp cận, cỡ màn hình   (cần 20, 23, 25, 29, 30, 31, 34, 40)
└── G1-36 tốc độ trên máy thật
G1-37 bảo mật, luật dự án     (cần 30, 34)
G1-38 ra mắt                  (cần 08, 13, 36, 37)
```

Sơ đồ không vẽ chốt chặn: mọi việc từ giai đoạn B trở đi còn đứng sau chốt chặn A, vì test giao diện cần Playwright ở G1-06.

---

## 7. Thứ tự thực hiện và cơ hội song song

Một phiên Claude Code làm lần lượt, bạn duyệt và thử máy. “Song song” ở đây là hai phiên trên hai nhánh, hoặc việc bạn làm trong lúc chờ.

### 7.1 Thứ tự đề nghị

```
Bạn làm nền: duyệt câu, vẽ nền thiệp
  → 01 → 02 → 03 → 04 → 05 → 06 → 07 → 08          ── Chốt chặn A: CI xanh, thử lưu ảnh trong Zalo
  → 09 → 10 → 11 → 12 → 13                         ── Chốt chặn B: BẢN CHẠY ĐƯỢC ĐẦU TIÊN
  → 15 → 41 → 16 → 17 → 39 → 18 → 21 → 19 → 20 → 22 → 23  ── Chốt chặn C: AI văn xuôi và ông đồ
  → 24 → 25                                        ── Chốt chặn D: thơ
  → 26 → 27 → 40 → 28 → 29 → 30 → 31               ── Chốt chặn E: thiệp
  → 32 → 33 → 34                                   ── Chốt chặn F: Cẩm nang
  → 35 → 36 → 37 → 38                              ── Chốt chặn cuối: ra mắt
```

Thứ tự giai đoạn đúng như bạn muốn. Tôi đề xuất ba điều chỉnh nhỏ:

- **Đưa lên Vercel ngay ở giai đoạn A** và thử lưu thiệp có sẵn trong Zalo. Đây là rủi ro chỉ lộ trên máy thật, biết sớm thì còn thời gian đổi cách.
- **Đo tỷ lệ thơ đạt luật (G1-16) ngay khi gọi được Gemini**, trước khi làm giao diện thơ. So ba cách viết lượt đầu rồi bạn chọn một. Nếu tỷ lệ thấp thì phải chỉnh prompt sớm.
- **Khung chờ (G1-21) làm trước khi nối AI (G1-19)** để không phải làm phần chờ hai lần.

**Đường găng**, dài 12 bước: `01 → 03 → 09 → 10 → 11 → 12 → 28 → 29 → 31 → 35 → 36 → 38`. Còn 28 việc nằm ngoài chuỗi này, cộng G1-14 đang tạm hoãn, tổng 41 việc.

[TẠM HOÃN] Khi mở lại nhà có tang thì đường găng dài 14 bước như cũ, vì G1-19 và G1-28 phải thử với công tắc ở G1-14, và G1-14 đứng sau G1-13.

### 7.2 Mốc lịch, tính là hạn chót

| Giai đoạn | Xong chậm nhất | Việc của bạn |
| --- | --- | --- |
| A. Nền tảng | 1/1 | Tạo `.env.local`, nối Vercel, khóa nhánh `main` |
| B. Lời chúc với câu viết sẵn | 5/1 | **Duyệt câu “Dùng cho ai cũng được” trước chốt chặn B.** Thử bản đầu tiên |
| C. AI văn xuôi | 11/1 | Duyệt lời nhắn cho chuyện nặng, duyệt cảnh ông đồ |
| D. Thơ | 14/1 | Đọc thử thơ |
| E. Thiệp | 20/1 | Có ít nhất 6 nền bất kỳ |
| F. Cẩm nang | 23/1 | Đọc thử câu đáp ba mức |
| G. Rà soát, ra mắt | 27/1 | 5 người nhà thử |
| Dự phòng | 28/1 – 30/1 | Gửi link |

### 7.3 Việc nào làm được ngay, việc nào phải chờ

**Không chờ gì:** chỉ có **G1-01**. Cùng lúc, bạn làm được các việc không dính code: duyệt câu, vẽ nền thiệp, nối Vercel, cập nhật plugin.

Bảng dưới xếp theo phụ thuộc về code: xong các việc cần có thì việc đó bắt đầu được. Việc cùng một đợt không phụ thuộc nhau, nhưng có thể đụng file, nên xem thêm 7.4 và 7.5.

| Đợt | Việc mở ra | Chờ việc nào |
| --- | --- | --- |
| 1 | **01** | Không chờ |
| 2 | **02**, **03** | 01 |
| 3 | **04**, **09**, **15**, **17**, **26**, **39**, **41** | Chỉ chờ 03. Riêng 39 còn chờ bạn duyệt lời nhắn |
| 4 | **05**; **10**, **21**; **16**; **18** | 05 chờ 04; 10 và 21 chờ 09; 16 chờ 15, 41; 18 chờ 15, 17, 39 |
| 5 | **06**, **08**; **11**, **32**; **22**; **24**, **33**; **27** | 06 và 08 chờ 05; 11 và 32 chờ 10; 22 chờ 21; 24 chờ 16, 18; 33 chờ 18, 39; 27 chờ 21, 26 |
| 6 | **07**; **12**; **34**; **40** | 07 chờ 06; 12 chờ 11; 34 chờ 21, 32, 33; 40 chờ 27 |
| 7 | **13**, **23**; **19**, **28** | 13 chờ 12; 23 chờ 12, 22; 19 chờ 12, 18, 21; 28 chờ 12, 27 |
| 8 | **20**; **25**; **29**, **30** | 20 chờ 19; 25 chờ 19, 22, 24; 29 chờ 28; 30 chờ 18, 28 |
| 9 | **31**; **37** | 31 chờ 28, 29; 37 chờ 30, 34 |
| 10–12 | **35** → **36** → **38** | 35 chờ mọi phần giao diện, 38 chờ thêm 08, 13, 37 |

Test giao diện cần Playwright, nên các việc có lệnh `npm run e2e` chỉ kiểm xong được sau G1-06.

### 7.4 Làm liền và làm song song

**Nên làm liền, không ngắt giữa chừng**

| Mạch | Vì sao |
| --- | --- |
| 03 → 04 → 05 → 06 → 07 | Cùng cấu hình kiểm và CI, việc sau dùng lệnh của việc trước |
| 10 → 11 → 12 → 13 | Cùng biểu mẫu và dữ liệu nhớ trên máy |
| 15 → 41 → 16 | Lớp gọi AI, vòng sửa thơ, rồi đo ngay bằng key thật |
| 17 → 39 → 18 → 19 → 20 | Cùng dòng dữ liệu trả dần. G1-21 phải xong trước G1-19 |
| 21 → 22 → 23 | Cùng bộ quy tắc chuyển động |
| 24 → 25 | Dòng sự kiện thơ và phần hiện ra trên màn hình |
| 26 → 27 → 40 → 28 → 29 → 31 | Cùng một link thiệp |
| 33 → 34 | API đối đáp và ô tự gõ |

Mỗi việc vẫn là một phiên và một commit riêng. “Làm liền” nghĩa là không chen việc khác vào giữa trên cùng nhánh.

**Song song: tối đa hai phiên, mỗi phiên một nhánh và một thư mục làm việc riêng**

| Giai đoạn | Phiên chính | Phiên phụ | Lưu ý |
| --- | --- | --- | --- |
| A, sau khi xong 04 | 05 → 06 → 07 → 08 | 17 → 41 → 39 | Phiên phụ chỉ đụng `src/lib` và khung lời nhắn. Tới 39 thì dừng để hỏi bạn |
| B | 09 → 10 → 11 → 12 → 13 | 15 → 16, rồi 21 → 22 | 21 tách nhánh từ nhánh giai đoạn B sau khi xong 09. 13, 16 và 22 cùng sửa `package.json`: phiên phụ lấy bản mới của giai đoạn B rồi mới merge, sau chốt chặn B |
| C | 18 → 19 → 20 → 23 | 26 → 27 → 40 | Không đụng file chung |
| D | 24 → 25 | 32 | Không đụng file chung |
| E | 28 → 29 → 30 → 31 | 33 → 34 | 30 và 33 cùng sửa `prompt.ts`, mỗi bên chỉ thêm hàm mới. 33 merge sau chốt chặn E, sau khi lấy bản mới có 30 |
| F, G | Phần còn lại của F, rồi 35 → 36 → 37 → 38 | Không có | Rà soát đụng file khắp nơi, chỉ chạy một phiên |

Phiên phụ kéo việc của giai đoạn sau lên sớm. Các việc đó nằm trên nhánh riêng và **chỉ merge vào `main` khi đã qua chốt chặn của giai đoạn trước nó**. Việc nào cần việc trên nhánh phụ thì tách nhánh từ đó.

**Không làm song song**

- 19, 23, 25, 28: cùng sửa `KetQua.tsx`.
- 20 và 25: cùng sửa `use-loi-chuc.ts`.
- 18, 24, 30: cùng sửa route lời chúc.
- 21, 26, 40, 08: cùng sửa `next.config.ts`.
- 35, 36, 37: đều có thể sửa bất kỳ file nào.

Nếu chỉ chạy một phiên thì theo đúng thứ tự ở 7.1. Đó cũng là cách tôi khuyên dùng khi bắt đầu, vì bạn chỉ phải duyệt một chỗ. Mở phiên thứ hai khi lịch bị trễ.

### 7.5 Tranh chấp file

| File | Việc đụng tới | Cách tránh |
| --- | --- | --- |
| `src/app/api/loi-chuc/route.ts` | 18, 24, 30 | Làm tuần tự. Luật để trong `src/lib`, route giữ mỏng |
| `src/lib/lib.test.ts` | hầu hết | Mỗi việc thêm một khối `describe` riêng |
| `src/lib/prompt.ts` | 41, 30, 33 | Chỉ thêm, không đổi phần văn xuôi đã đo |
| `.github/workflows/ci.yml` | 05, 06, 07 | Làm tuần tự |
| `loi-chuc/KetQua.tsx` | 12, 19, 23, 25, 28 | Làm tuần tự. Từ G1-20 mỗi thẻ là `TheLoiChuc.tsx`, `KetQua.tsx` chỉ xếp thẻ |
| `loi-chuc/BieuMau.tsx` | 10, 11, 19, 14 [TẠM HOÃN] | Làm tuần tự |
| `loi-chuc/use-loi-chuc.ts` | 19, 20, 25 | Làm tuần tự |
| `thiep/LuuThiep.tsx` | 29, 31 | 31 phụ thuộc 29 |
| `thiep/[ma]/anh/route.tsx` | 26, 30 | Làm tuần tự |
| `next.config.ts` | 08, 21, 26, 40 | Không chạy song song hai việc trong nhóm này |
| `package.json`, `package-lock.json` | 01, 03, 04, 06, 07, 13, 16, 22, 26, 38 | Mỗi lúc chỉ một nhánh được thêm gói. Xung đột file khóa thì chạy lại `npm install`, không sửa tay |

---

## 8. Danh sách việc

Cỡ S là 1–2 file, M là 3–5 file. File test đi kèm được tính trong danh sách. `check:task` nhận thêm tên file test và không chạy cả bộ. Mọi việc đều theo `incremental-implementation` và `git-workflow-and-versioning`, cột Skill chỉ ghi phần riêng.

### Giai đoạn A — Nền tảng chất lượng

| Việc | Kết quả và điều kiện xong | File chính | Phụ thuộc | Lệnh kiểm | Skill | Cỡ |
| --- | --- | --- | --- | --- | --- | --- |
| **G1-01** Đồng bộ dữ liệu và lệnh `kho` | `npm run kho` in đúng 36 lời chúc và 10 câu hỏi đã duyệt. Nội dung câu không đổi | `scripts/kho.mjs`, `src/data/cam-nang.json`, `src/lib/kho.ts`, `package.json`, `docs/tham-khao/` | — | `npm run kho && npm test` | — | M |
| **G1-02** Đồng bộ tài liệu, gỡ mã mời mẫu | `CLAUDE.md` trỏ tới `tasks/`, `env.example` để trống `MA_MOI`, có `docs/decisions.md` | `CLAUDE.md`, `README.md`, `env.example`, `docs/decisions.md`, xóa `docs/CAC-BUOC.md` | 01 | `git grep nhadat` chỉ còn trong tài liệu tham khảo và plan | `documentation-and-adrs` | M |
| **G1-03** Lệnh kiểm trên máy | Có `check:fast`, `check:task`, `check:full`. `src/data` không bị format | `package.json`, `.prettierrc.json`, `.prettierignore`, `.nvmrc` | 01 | `npm run check:fast` | `constraint-driven-development` | M |
| **G1-04** Độ phủ `src/lib` từ 90% | Dưới 90% thì lệnh báo lỗi. 13 test cũ giữ nguyên | `vitest.config.mts`, `src/lib/lib.test.ts` | 03 | `npm run test:phu` | `test-driven-development` | S |
| **G1-05** CI nền | PR chạy song song typecheck, lint, format, test; rồi build; quét key và gói. Hủy lượt cũ, quyền chỉ đọc, action ghim SHA | `.github/workflows/ci.yml`, `.github/dependabot.yml` | 03, 04 | Mở PR thử, xem cả bước xanh lẫn một lần cố ý làm đỏ | `ci-cd-and-automation` | S |
| **G1-06** Playwright và axe | Chạy trên bản build, Chromium và WebKit, 360, 390, 1280px. Có hàm kiểm không cuộn ngang | `playwright.config.ts`, `e2e/trang-chu.spec.ts`, `e2e/ho-tro.ts`, `ci.yml` | 05 | `npm run e2e` | `browser-testing-with-devtools`, `accessibility-engineering` | M |
| **G1-07** Ngưỡng tốc độ và dung lượng | Vượt ngưỡng nào ở mục 3 thì CI đỏ. Phần chặn merge khoảng 8 phút | `lighthouserc.json`, `scripts/do-js.mjs`, `ci.yml`, `package.json` | 06 | `npm run do:js && npm run do:lighthouse` | `constraint-driven-development`, `performance-optimization` | M |
| **G1-08** Đưa lên Vercel | Link chạy ở `sin1`, có `noindex` và header bảo mật cơ bản | `vercel.json`, `next.config.ts`, `src/app/layout.tsx` | 05 | `curl -I <link>` | `shipping-and-launch`, `security-and-hardening` | M |

> **Chốt chặn A.** Bạn thử: mở thiệp mẫu trong Zalo trên iPhone và Android, nhấn giữ để lưu ảnh, mở link có `?tai=1`, ghi lại cách nào lưu được. Chạy `npm run kiem-tra-key`.

### Giai đoạn B — Lời chúc với câu viết sẵn

| Việc | Kết quả và điều kiện xong | File chính | Phụ thuộc | Lệnh kiểm | Skill | Cỡ |
| --- | --- | --- | --- | --- | --- | --- |
| **G1-09** Khung app và font | Hai tab, dưới cùng trên điện thoại, trên đầu ở máy tính. Tắt JavaScript vẫn thấy trang. Chữ có dấu và không dấu cùng ra Be Vietnam Pro | `layout.tsx`, `src/app/font.ts`, `ThanhTab.tsx`, `cam-nang/page.tsx`, `globals.css` | 03 | `npm run e2e -- khung` | `frontend-ui-engineering`, `source-driven-development` | M |
| **G1-10** Chọn vùng, người nhận, xưng hô | Đổi vùng hoặc người nhận thì xưng hô đổi theo, sửa tay được, tải lại vẫn nhớ | `page.tsx`, `BieuMau.tsx`, `ChonNguoi.tsx`, `use-lua-chon.ts`, `e2e/bieu-mau.spec.ts` | 09 | `npm run e2e -- bieu-mau` | `frontend-ui-engineering` | M |
| **G1-11** Kể chuyện, giọng, thể | Đủ 10 từ nút mới sáng. Có câu mồi, tên người nhận và dòng nhắc không ghi tên thật | `KeChuyen.tsx`, `ChonGiong.tsx`, `BieuMau.tsx`, `e2e/bieu-mau.spec.ts` | 10 | `npm run e2e -- bieu-mau` | `frontend-ui-engineering`, `accessibility-engineering` | M |
| **G1-12** Nhận 3 câu viết sẵn | Bấm là ra 3 thẻ đúng xưng hô, sửa xưng hô sau khi lấy vẫn đúng. API trả mẫu còn mã, `no-store`. Thơ ghi cứng cách gọi khác bị loại | `src/lib/chon-cau-san.ts`, `api/cau-san/route.ts`, `KetQua.tsx`, `lib.test.ts`, `e2e/loi-chuc.spec.ts` | 11 | `npm run check:task -- cau-san` | `api-and-interface-design`, `test-driven-development` | M |
| **G1-13** Chốt chặn câu chưa duyệt | Build in cảnh báo từng nhóm thiếu. Nhóm thiếu hiện “Sắp có”. Có chế độ chặt để chặn ra mắt | `scripts/kho.mjs`, `package.json`, `src/lib/kho.ts`, `ChonNguoi.tsx`, `lib.test.ts` | 01, 12 | `npm run kho -- --chan` | `test-driven-development` | M |
| **G1-14** Nhà có tang **[TẠM HOÃN, D-35]** | Bật lên thì nền trầm, ẩn thơ và giọng đùa, chỉ lấy câu nhóm tang | `CongTacTang.tsx`, `BieuMau.tsx`, `globals.css`, `e2e/nha-co-tang.spec.ts` | 13 | `npm run e2e -- nha-co-tang` | `frontend-ui-engineering` | M |

> **Chốt chặn B: bản chạy được đầu tiên.** Bạn thử trong Zalo: viết cho sếp, đồng nghiệp, bạn thân; đổi vùng; tải lại trang; gõ dấu tiếng Việt; xem chế độ tối. Trước đó bạn đã duyệt và nạp câu “Dùng cho ai cũng được”, nên mọi nhóm văn xuôi đều mở. [TẠM HOÃN] Duyệt câu “Nhà có tang”, bật thử công tắc nhà có tang.

### Giai đoạn C — AI văn xuôi và cảnh ông đồ

| Việc | Kết quả và điều kiện xong | File chính | Phụ thuộc | Lệnh kiểm | Skill | Cỡ |
| --- | --- | --- | --- | --- | --- | --- |
| **G1-15** Lớp gọi Gemini | Có thời hạn, hủy được, chuyển model dự phòng. Mỗi lượt gọi nhận JSON Schema và mức suy nghĩ riêng, model không hỗ trợ mức đó thì bỏ tham số. Test đếm đúng 1 request mỗi lượt khi gặp 429. Không ghi log chuyện người dùng | `src/app/server/goi-ai.ts`, `goi-ai.test.ts`, `vitest.config.mts` | 03 | `npm run check:task -- goi-ai` | `source-driven-development`, `test-driven-development` | M |
| **G1-41** Vòng sửa thơ | Lượt đầu 6 bài. Mỗi vòng đúng 1 lượt gọi, gửi tối đa 3 bài, xin 6 phương án mỗi câu sai rồi ghép câu và chấm lại cả bài. Cả lần tối đa 3 lượt. Vá các chỗ hở của code mẫu. Chạy được với AI giả lập | `src/lib/vong-tho.ts`, `ghep-cau.ts`, `khung-van.ts`, `tho-ai.test.ts`, `prompt.ts` | 03 | `npm run check:task -- tho-ai` | `test-driven-development` | M |
| **G1-16** Đo tỷ lệ thơ đạt luật | `npm run thu-tho` dùng đúng `vong-tho.ts` sẽ chạy thật, so 3 cách ở lượt đầu, 10 lần mỗi thể, tối đa 180 lượt gọi. In tỷ lệ đạt ngay, sau từng vòng, thời gian ra bài đầu tiên, lỗi hay gặp. Ghi thơ ra `do-tho/` để bạn đọc rồi chọn cách | `scripts/thu-tho.thu.ts`, `vitest.thu.config.mts`, `package.json`, `.gitignore` | 15, 41 | Bạn chạy `npm run thu-tho` | `source-driven-development` | M |
| **G1-17** Đọc dần và chọn bản | Nhận JSON bị cắt giữa chừng vẫn lấy được từng bản. Loại bản sai luật, trùng ý, và câu quen thứ hai. [TẠM HOÃN] Loại câu vui khi nhà có tang | `src/lib/doc-dan.ts`, `src/lib/chon-ban.ts`, `src/lib/kiem-tra.ts`, `lib.test.ts` | 03 | `npm run test:phu` | `test-driven-development` | M |
| **G1-39** Dò chuyện bạo lực hoặc tuyệt vọng | Hàm thuần dùng chung cho hai API, kèm khung lời nhắn đã duyệt. Câu nói quen như “mệt muốn chết” không bị bắt nhầm | `src/lib/do-nang.ts`, `src/app/components/LoiNhan.tsx`, `lib.test.ts` | 03 | `npm run check:task -- do-nang` | `test-driven-development`, `security-and-hardening` | M |
| **G1-18** API văn xuôi | Bản đạt được gửi ngay. JSON hỏng, 429, quá giờ, thiếu key đều ra 3 bản. Chuyện nặng không gọi AI. Chuyện có nhắc người mới qua đời thì lặng lẽ ép giọng ấm áp, bỏ câu đùa. `MA_MOI` trống thì từ chối gọi AI. [TẠM HOÃN] Nhà có tang chỉ ra lời hỏi thăm | `api/loi-chuc/route.ts`, `route.test.ts`, `server/kiem-moi.ts`, `src/lib/su-kien.ts` | 15, 17, 39 | `npm run check:task -- loi-chuc` | `api-and-interface-design`, `security-and-hardening` | M |
| **G1-21** Khung chờ và trang xem thử | Chờ quá 200 ms mới hiện, giữ ít nhất 500 ms, không chặn kết quả. Trang xem thử chỉ có ở dev, có project Playwright riêng chạy dev cho trang này | `cho/KhungCho.tsx`, `cho/use-cho.ts` và test, `xem-thu/page.dev.tsx`, `next.config.ts`, `playwright.config.ts` | 09 | `npm run check:task -- cho` | `accessibility-engineering` | M |
| **G1-19** Nối giao diện với AI | Thẻ hiện dần. Bấm hai lần chỉ một request, rời trang thì hủy, quá 10 giây có nút “Lấy câu viết sẵn”. Giữ `?m=` trên địa chỉ. Chạy đúng với chuyện nặng. [TẠM HOÃN] Chạy đúng với nhà có tang | `use-loi-chuc.ts`, `XacNhanTuoi.tsx`, `KetQua.tsx`, `BieuMau.tsx`, `e2e/ai.spec.ts` | 12, 18, 21 | `npm run e2e -- ai` | `frontend-ui-engineering`, `security-and-hardening` | M |
| **G1-20** Gạch cụm, viết lại | Chạm để gạch, bản mới không còn cụm đó, nhớ trên máy và xóa được | `src/lib/tach-cum.ts`, `TheLoiChuc.tsx`, `use-loi-chuc.ts`, `lib.test.ts`, `e2e/viet-lai.spec.ts` | 19 | `npm run e2e -- viet-lai` | `frontend-ui-engineering`, `test-driven-development` | M |
| **G1-22** Cảnh ông đồ mài mực | Đủ chi tiết ở mục 4 yêu cầu, tối đa 12 KB nén, dừng khi khuất. [TẠM HOÃN] Có bản nhà có tang | `cho/OngDo.tsx`, `cho/ong-do.css`, `xem-thu/page.dev.tsx`, `scripts/do-js.mjs`, `e2e/xem-thu/chuyen-dong.spec.ts` | 21 | `npm run do:canh && npm run e2e -- --project=xem-thu` | `frontend-ui-engineering`, `performance-optimization` | M |
| **G1-23** Nét mực nở hoa, giấy đỏ | Mỗi bản hiện ra bằng một nét mực. Chuyển tab có khung giấy đỏ | `cho/NetMuc.tsx`, `cho/KhungGiay.tsx`, `cho/net-muc.css`, `KetQua.tsx`, `cam-nang/loading.tsx` | 12, 22 | `npm run e2e -- --project=xem-thu` | `frontend-ui-engineering` | M |

> **Chốt chặn C.** Bạn thử với key thật: 10 lần viết văn xuôi, ghi thời gian ra bản đầu tiên. Duyệt cảnh ông đồ ở trang xem thử trên điện thoại. Khóa màn hình giữa lúc chờ rồi mở lại. Tắt mạng rồi bấm viết. Mở link mời trong Zalo rồi chọn “Mở bằng trình duyệt”, AI vẫn dùng được. [TẠM HOÃN] Viết cho nhà có tang.

### Giai đoạn D — Thơ

| Việc | Kết quả và điều kiện xong | File chính | Phụ thuộc | Lệnh kiểm | Skill | Cỡ |
| --- | --- | --- | --- | --- | --- | --- |
| **G1-24** API thơ | Nối `vong-tho.ts` vào route, dùng cách bạn chọn sau G1-16, tổng 40 giây, tối đa 3 lượt gọi. **Test chứng minh thơ sai luật không bao giờ ra với tên thể thơ** | `api/loi-chuc/route.ts`, `route.test.ts`, `src/lib/su-kien.ts` | 16, 18 | `npm run check:task -- loi-chuc` | `test-driven-development`, `api-and-interface-design` | M |
| **G1-25** Giao diện thơ | Dòng chữ nói đúng việc đang làm. Tứ tuyệt hỏng thì mời đổi lục bát, lục bát hỏng thì đưa văn xuôi | `KetQua.tsx`, `use-loi-chuc.ts`, `cho/OngDo.tsx`, `e2e/tho.spec.ts` | 19, 22, 24 | `npm run e2e -- tho` | `frontend-ui-engineering`, `accessibility-engineering` | M |

> **Chốt chặn D.** Bạn thử: 5 bài lục bát, 5 bài tứ tuyệt, đọc to xem có trúc trắc không. Chạy lại `npm run thu-tho` riêng cách đã chọn, tối đa 60 lượt gọi, và so với lần đầu.

### Giai đoạn E — Thiệp

| Việc | Kết quả và điều kiện xong | File chính | Phụ thuộc | Lệnh kiểm | Skill | Cỡ |
| --- | --- | --- | --- | --- | --- | --- |
| **G1-26** Nền và chữ trên thiệp | Vẽ được nền JPG, PNG từ `public/nen/`, test đọc điểm ảnh để chắc nền có hiện. Văn xuôi dùng Be Vietnam Pro TTF, bản dài nhất không tràn | `thiep/[ma]/anh/route.tsx` và test, `src/data/nen.json`, `src/lib/nen.ts`, `next.config.ts`, `assets/fonts/` | 03 | `npm run check:task -- anh` | `source-driven-development`, `performance-optimization` | M |
| **G1-27** Trang xem thiệp | Phong bao mở, thiệp trượt lên. Link hỏng có trang báo nhẹ nhàng | `thiep/[ma]/page.tsx`, `PhongBao.tsx`, `phong-bao.css`, `thiep/[ma]/not-found.tsx`, `e2e/thiep.spec.ts` | 21, 26 | `npm run e2e -- thiep` | `frontend-ui-engineering`, `accessibility-engineering` | M |
| **G1-40** Ảnh xem trước 1200×630 | Link thiệp gửi trong Zalo hiện ảnh ngang riêng, không dùng ảnh dọc. Thẻ Open Graph có địa chỉ đầy đủ | `thiep/[ma]/xem-truoc/route.tsx` và test, `thiep/[ma]/page.tsx`, `next.config.ts` | 27 | `npm run check:task -- xem-truoc`, rồi công cụ kiểm link của Zalo | `source-driven-development` | M |
| **G1-28** Tạo thiệp từ lời chúc | Chọn nền theo vùng, sửa tiêu đề, ký tên, xem trước. Lúc vẽ có bao lì xì rung. Link thiệp không bao giờ kèm mã mời. [TẠM HOÃN] Chọn nền theo tang | `TaoThiep.tsx`, `ChonNen.tsx`, `BaoLiXi.tsx`, `KetQua.tsx`, `e2e/thiep.spec.ts` | 12, 27 | `npm run e2e -- thiep` | `frontend-ui-engineering` | M |
| **G1-29** Bốn cách lưu thiệp | Chia sẻ file, tải thẳng, nhấn giữ, copy link, đúng thứ tự. Cách nào hỏng thì mời cách kế tiếp | `LuuThiep.tsx`, `use-luu-thiep.ts`, `XemToanManHinh.tsx`, `e2e/luu-thiep.spec.ts` | 28 | `npm run e2e -- luu-thiep` | `frontend-ui-engineering`, `browser-testing-with-devtools` | M |
| **G1-30** AI chọn nền và sticker | AI trả mã trong cùng lượt gọi, mã lạ bị bỏ. Link thiệp cũ vẫn mở được | `src/lib/prompt.ts`, `src/lib/thiep.ts`, `src/lib/sticker.tsx`, `api/loi-chuc/route.ts`, `lib.test.ts` | 18, 28 | `npm run check:task -- thiep` | `api-and-interface-design`, `test-driven-development` | M |
| **G1-31** Viết sẵn cho giao thừa | Lưu thiệp trên máy kèm ngày lưu, có danh sách để gửi, đánh dấu đã gửi, xóa. Lưu xong mời copy link hoặc gửi cho chính mình | `ThiepDeDanh.tsx`, `use-de-danh.ts`, `LuuThiep.tsx`, `e2e/giao-thua.spec.ts` | 28, 29 | `npm run e2e -- giao-thua` | `frontend-ui-engineering` | M |

> **Chốt chặn E.** Bạn thử đủ 4 cách lưu trong Zalo, Messenger, Safari, Chrome Android. Gửi link cho một người khác mở. Dán link vào [công cụ kiểm link của Zalo](https://developers.zalo.me/tools/debug-sharing). Kiểm bộ gõ dấu và thiệp dài nhất.

### Giai đoạn F — Cẩm nang

| Việc | Kết quả và điều kiện xong | File chính | Phụ thuộc | Lệnh kiểm | Skill | Cỡ |
| --- | --- | --- | --- | --- | --- | --- |
| **G1-32** Câu hỏi có sẵn, ba mức | Bấm là ra câu đáp, không gọi mạng. Mức 1 không có xéo xắt, mức 2 không có câu đùa | `cam-nang/page.tsx`, `DanhSachHoi.tsx`, `CauDap.tsx`, `ChonNguoiHoi.tsx`, `e2e/cam-nang.spec.ts` | 10 | `npm run e2e -- cam-nang` | `frontend-ui-engineering` | M |
| **G1-33** API đối đáp | Lấy mức cao hơn giữa code và AI. Không bịa tin, không nhắc lại chuyện riêng. Chuyện nặng dùng chung hàm dò ở G1-39, không gọi AI | `api/doi-dap/route.ts`, `route.test.ts`, `src/lib/kiem-doi-dap.ts`, `src/lib/prompt.ts`, `lib.test.ts` | 18, 39 | `npm run check:task -- doi-dap` | `api-and-interface-design`, `security-and-hardening`, `test-driven-development` | M |
| **G1-34** Tự gõ câu hỏi | Có công tắc “Chuyện này mình không muốn đùa”. Lỗi thì gợi ý câu có sẵn gần nhất | `TuGo.tsx`, `use-doi-dap.ts`, `src/lib/cau-gan-nhat.ts`, `lib.test.ts`, `e2e/cam-nang.spec.ts` | 21, 32, 33 | `npm run e2e -- cam-nang` | `frontend-ui-engineering`, `accessibility-engineering` | M |

> **Chốt chặn F.** Bạn thử: mỗi mức 3 câu tự gõ, nhất là chuyện con cái, ly hôn, bệnh, người đã mất. Đọc kỹ xem có câu nào vô duyên hoặc làm đau không.

### Giai đoạn G — Rà soát và ra mắt

| Việc | Kết quả và điều kiện xong | File chính | Phụ thuộc | Lệnh kiểm | Skill | Cỡ |
| --- | --- | --- | --- | --- | --- | --- |
| **G1-35** Tiếp cận và cỡ màn hình | 360, 390, 768, 1280px, sáng và tối, bàn phím, trình đọc màn hình. Axe không còn lỗi | `e2e/tiep-can.spec.ts`, các file cần sửa | 20, 23, 25, 29, 30, 31, 34, 40 | `npm run e2e` | `accessibility-engineering` | M |
| **G1-36** Tốc độ trên máy thật | Đạt mọi ngưỡng mục 3. INP đo trên điện thoại tối đa 200 ms | `docs/do-toc-do.md`, các file cần sửa | 35 | `npm run do:js && npm run do:lighthouse` | `performance-optimization`, `browser-testing-with-devtools` | M |
| **G1-37** Bảo mật và luật dự án | Đối chiếu từng luật trong `CLAUDE.md`. Giả lập cả loạt lỗi 429, ai cũng vẫn có kết quả | `e2e/rieng-tu.spec.ts`, `api/loi-chuc/tai-nang.test.ts`, các file cần sửa | 30, 34 | `npm run check:full` | `security-and-hardening`, `code-review-and-quality` | M |
| **G1-38** Ra mắt | Đủ câu bắt buộc, README và tài liệu khớp code, biết cách quay về bản trước | `README.md`, `docs/decisions.md`, `package.json` | 08, 13, 36, 37 | `npm run kho -- --chan --chat` | `shipping-and-launch`, `documentation-and-adrs` | M |

> **Chốt chặn cuối.** 5 người nhà dùng thử bằng link thật, bạn xem lại góp ý rồi mới gửi cho mọi người.

Việc 35, 36, 37 là rà soát: lỗi nào cần sửa quá 5 file thì tách thành việc riêng và báo bạn.

---

## 9. Rủi ro

| Mã | Rủi ro | Mức | Cách giảm |
| --- | --- | --- | --- |
| R-01 | **Hết hạn mức Gemini đêm giao thừa.** Đã xem trong AI Studio ngày 2026-12-29: mỗi model 500 lượt mỗi ngày và 15 lượt mỗi phút, hai model Lite cộng lại 1.000 lượt mỗi ngày. Thêm 4 model mạnh, mỗi model 20 lượt mỗi ngày và 5 lượt mỗi phút, nhưng hay chậm hoặc quá tải (D-41). Reset lúc 15:00 giờ Việt Nam, nên đêm giao thừa 5/2/2027 và sáng mùng 1 dùng chung. Hạn mức tính theo dự án, tạo thêm key không tăng. Google có thể đổi con số, nên xem lại trước khi ra mắt | **Cao** | “Viết sẵn cho giao thừa” (31). Model dự phòng rồi tới câu viết sẵn (15, 18). Ghi rõ `attempts: 1` và đếm request trong test (D-06). Thơ tối đa 3 lượt mỗi lần bấm (D-32). Đo thơ ở G1-16 tốn tới 180 lượt trong ngày, nên không chạy sát Tết. Giả lập quá tải (37). Bạn xem hạn mức thật ở chốt chặn A |
| R-02 | **Zalo chặn tải ảnh.** Đã xảy ra trên iPhone 17 Pro Max, iOS 27.2.1 (2026-12-29): nhấn giữ và tải thẳng đều không được, mở bằng Safari thì lưu được. Android chưa thử | **Cao** | Trong Zalo trên iPhone, đường chính là “Mở bằng Safari” kèm hướng dẫn, và copy link (29). Bảng chia sẻ của điện thoại trong Zalo **chưa thử**, chạy được thì thành đường chính |
| R-03 | **Thơ AI ít bài đạt luật**, nhất là tứ tuyệt | **Cao** | Ghép câu (41). Đo sớm ba cách rồi chọn (16). Nếu ở cách tốt nhất, sau sửa, dưới 80% lượt lục bát có ít nhất 1 bài đạt thì dừng để bàn trước khi làm 24. Luôn có đường lui sang văn xuôi |
| R-04 | **Câu chưa duyệt kịp.** Hiện 6 trong 9 nhóm chưa có câu nào | **Cao** | Chốt chặn tự động (13). Bạn duyệt nhóm “Dùng cho ai cũng được” trước chốt chặn B. [TẠM HOÃN] Nhóm “Nhà có tang”. Không kịp thì các nhóm liên quan vẫn ở “Sắp có” |
| R-05 | Bản đầu tiên quá 4 giây, thơ quá 8 giây. Thơ phải sửa vòng hai thì gần như chắc chắn quá 8 giây | Trung bình | Đo bằng key thật ở chốt chặn C và D, báo số thật. Bài đạt ngay thì hiện trước, bài đang sửa hiện sau |
| R-06 | Mã mời lộ, người lạ dùng hết lượt | Trung bình | Mã thật chỉ ở Vercel. Giới hạn theo từng máy chủ. Đổi mã trên Vercel rồi deploy lại |
| R-07 | Lighthouse dao động làm CI đỏ oan | Trung bình | Chạy 3 lần lấy trung vị. Nếu còn đỏ oan thì tăng lên 5 lần, báo số đo cho bạn, không tự hạ ngưỡng |
| R-08 | `kiemLoiChuc` loại nhầm câu hay, vì từ như “mất”, “cam”, “bể” cũng nằm trong cụm vô hại | Trung bình | Đo tỷ lệ bị loại ở chốt chặn C. Muốn nới luật phải hỏi bạn |
| R-09 | Người dùng gõ tên riêng vào ô “Gọi là” hoặc ô kể chuyện, và hai ô này có gửi cho AI | Trung bình | Dòng nhắc ngay dưới ô. Tên người nhận có ô riêng, có test chứng minh không gửi đi |
| R-10 | Câu đáp mức nhạy cảm vô duyên hoặc gây tổn thương | Trung bình | Lấy mức cao hơn, mức 2 không có câu đùa, có test riêng (33). Bạn đọc thử ở chốt chặn F |
| R-11 | Chưa có nền thiệp nào trong `public/nen/` | Thấp | Nền đỏ có sẵn. [TẠM HOÃN] Một nền trầm vẽ bằng code. Có thêm nền thì chỉ thêm file và một dòng dữ liệu |
| R-12 | Link thiệp quá dài bị cắt khi gửi | Thấp | Giới hạn sẵn trong `thiep.ts`. Bản gốc đo 441 ký tự cho văn xuôi. Thử gửi thật ở chốt chặn E |
| R-13 | **Điều khoản Gemini.** Trang điều khoản ghi API dành cho mục đích “professional or business”, “not for consumer use”, và không cho dùng trong app mà người dưới 18 dễ vào | Trung bình | Giữ cổng 18 tuổi, mã mời, không gửi tên. Phần “consumer use” không xử lý được bằng code. **Bạn đã chấp nhận rủi ro này ngày 2026-12-29 (D-23)** |
| R-14 | **Safari xóa danh sách thiệp để dành.** Quy tắc là sau 7 ngày có dùng Safari mà không chạm vào trang. Ai lưu từ cuối tháng 1 thì tới giao thừa đã có thể mất | Trung bình | Mời copy link hoặc gửi cho chính mình ngay sau khi lưu, hiện ngày lưu, nói rõ trên iPhone (31) |
| R-15 | Nền là ảnh chụp hoặc tranh nhiều chi tiết làm file PNG của thiệp nặng, vì `ImageResponse` chỉ xuất PNG. Nền phẳng hiện tại là 46 KB, chưa đo với nền thật | Trung bình | Đo ở G1-26 với nền thật đầu tiên. Quá 1,5 MB thì đề xuất cách nén, không tự đổi |
| R-16 | Hàm dò chuyện nặng bỏ sót hoặc bắt nhầm | Trung bình | Bộ câu mẫu hai chiều ở G1-39. Phân vân thì nghiêng về hiện lời nhắn |

---

## 10. Điểm còn mở (không chặn việc code)

1. **Lời nhắn cho chuyện nặng: chưa duyệt. Khi bắt đầu G1-39, Claude phải dừng lại nhắc và hỏi bạn trước khi viết code.** Bản nháp của bạn: “Chuyện này nặng quá, mình không viết câu đùa được. Bạn gọi cho một người bạn tin nhất trước nha. Nếu đang bị đánh hay bị đe dọa, gọi 113, hoặc 117 về bạo lực gia đình. Trẻ em gọi 111. Cần cấp cứu thì gọi 115.” Không tự dùng bản nháp khi bạn chưa trả lời. Bốn số được kiểm lại ở G1-38.
2. Vercel có thể bắt đăng nhập khi mở link xem thử của pull request. Mặc định: bạn thử trên link chính sau khi merge.
3. Công cụ kiểm link của Zalo có thể cần đăng nhập, tôi chưa đọc được nội dung trang. Mặc định: bạn mở và dán link ở chốt chặn E.

Đã chốt, không còn mở: 8 sticker, thơ viết sẵn 2 câu, ngưỡng mở nhóm 3 câu tính cả câu mượn (D-08, D-22), dùng Gemini gói miễn phí dù điều khoản ghi “not for consumer use” (D-23).

---

## 11. Lúc nào bạn cần gõ lệnh

| Lúc | Bạn gõ | Để làm gì |
| --- | --- | --- |
| Trước G1-03 | `/plugin marketplace update addy-agent-skills`, rồi cập nhật `agent-skills` trong `/plugin` | Có skill `constraint-driven-development`, `accessibility-engineering` và lệnh `constraints` |
| Trước G1-03 | `/agent-skills:constraints` | Ghi ngưỡng ở mục 3 và 5 thành luật cho dự án |
| Mỗi việc | `/clear`, rồi `/agent-skills:build G1-xx` | Làm đúng một việc trong `todo.md` |
| Hết mỗi giai đoạn | `/agent-skills:review` | Soát cả nhánh trước khi merge |
| G1-07, sau giai đoạn C, G1-36 | `/agent-skills:webperf` | Đo tốc độ |
| G1-35 | `/agent-skills:a11y` | Rà khả năng tiếp cận |
| G1-38 | `/agent-skills:ship` | Kiểm trước khi ra mắt |
