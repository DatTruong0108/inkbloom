# Quyết định của dự án

Ghi lại quyết định kỹ thuật và sản phẩm, kèm lý do và phương án đã loại, để người làm sau không phải đoán hay bàn lại từ đầu.

**Cách dùng:** chỉ thêm, không sửa mục cũ. Đổi ý thì thêm mục mới, ghi rõ nó thay cho mã nào. Mã kế tiếp: D-57. Mã `G1-xx` là việc trong `tasks/todo.md`.

## 2026-12-29: chốt cùng kế hoạch giai đoạn 1

| Mã | Quyết định | Lý do | Đã loại |
| --- | --- | --- | --- |
| D-01 | **Trả kết quả bằng NDJSON qua `POST /api/loi-chuc`** | Hiện được từng bản, hủy được khi rời trang, không cần thư viện | Chờ đủ 3 bản: chậm. Server Action: khó hủy. SSE: `EventSource` không gửi POST |
| D-02 | **Vùng `sin1`, đặt trong `vercel.json`** | Gần Việt Nam, Gemini hỗ trợ, Hobby chỉ cho một vùng | `hkg1`: Gemini không hỗ trợ. `iad1` mặc định: xa |
| D-03 | **Câu viết sẵn lấy trước khi cần**, qua `GET /api/cau-san`, trả mẫu còn mã `{t}` `{g}`, `no-store` | AI hỏng hay mất mạng vẫn có câu ngay. Sửa xưng hô sau khi lấy vẫn đúng | Đóng cả kho vào JavaScript: nặng và lộ câu chưa duyệt. Thay xưng hô ở server: sai khi người dùng sửa sau |
| D-04 | **Giữ `layCauSan` nguyên vẹn, lọc thêm ở lớp gọi.** Server ưu tiên đúng giọng và trả tối đa 9 mẫu. Trình duyệt bỏ thơ ghi cứng cách gọi không khớp rồi lấy 3 | Không viết lại phần đã qua test. Lọc ở trình duyệt vì xưng hô có thể đổi sau khi lấy | Sửa thơ trong kho: chỉ chủ dự án có quyền sửa |
| D-05 | **Bản đạt đầu tiên hiện ngay.** Bản sau bị bỏ nếu trùng quá nửa số cụm hai tiếng với bản đã hiện, hoặc là bản thứ hai có câu quen | Đạt mục tiêu 4 giây mà vẫn đa dạng | Chờ đủ 5 bản để so |
| D-06 | **Thời hạn văn xuôi:** 6 giây chưa có bản đạt thì gọi dự phòng, 15 giây thì đưa câu viết sẵn. **Thơ:** tổng 40 giây. SDK đặt `attempts: 1` | Người dùng không phải chờ vô hạn. SDK mặc định đã không thử lại, ghi rõ để cấu hình sau này không vô tình bật thành 5 lần | Bỏ trống và tin vào mặc định |
| D-07 | **Chống bấm hai lần ở trình duyệt**, kèm mã yêu cầu để server bỏ lượt trùng trong cùng một máy chủ | Đủ cho 50 người, không cần Redis | Redis: ngoài phạm vi. Phần ở server chỉ là lớp phụ vì mỗi máy chủ có bộ nhớ riêng |
| D-08 | **Nhóm chưa đủ 3 câu đã duyệt, tính cả câu mượn, thì hiện “Sắp có” và chưa chọn được**, kể cả khi AI chạy. Đủ câu thì tự mở. Chủ dự án đã chốt ngưỡng này | AI hỏng thì vẫn luôn có đường lui | Mở nhóm chỉ dựa vào AI: hỏng là trắng tay |
| D-09 | **Thiếu thơ viết sẵn thì bù văn xuôi**, ghi “Chưa có thơ viết sẵn cho người này, gửi bạn lời văn xuôi” | Không gọi sai tên thể thơ | Hiện thơ chưa duyệt |
| D-10 | **Font tải bằng `next/font/local`** từ file `@fontsource`: Be Vietnam Pro 400 và 700, Phudu 800. Bộ `vietnamese` và bộ `latin` là hai họ font riêng, khai `unicode-range` bằng `declarations`. Bộ `vietnamese` đứng trước và đặt `adjustFontFallback: false`, bộ `latin` giữ font thay thế cùng cỡ | Khoảng 87 KB thay vì 139 KB nếu tải đủ 5 kiểu. Không để Arial chen giữa hai bộ | `next/font/google`: build phụ thuộc mạng. Để mặc định: chữ không dấu ra Arial |
| D-11 | **Không thêm gói nào chạy ở trình duyệt.** Gói mới chỉ dùng lúc phát triển (xem mục 4 của `tasks/plan.md`) | Giữ ngưỡng 175 KB | Thư viện animation, state, UI kit |
| D-12 | **AI giả lập:** test API thay lớp gọi Gemini; Playwright chặn request ở trình duyệt | CI không cần key, production không chứa code giả lập | Biến môi trường bật AI giả trên server |
| D-13 | **Trang xem thử hiệu ứng là `page.dev.tsx`**, đuôi `dev.tsx` chỉ nhận khi chạy dev | Trang không có trong bản build, không chỉ là bị ẩn | Trả 404 bằng điều kiện: code vẫn bị đóng gói |
| D-14 | **Chặn lập chỉ mục bằng thẻ `noindex`**, không chặn bằng `robots.txt` | Zalo vẫn đọc được trang để hiện ảnh xem trước | `Disallow: /` có thể làm mất ảnh xem trước |
| D-15 | **Bỏ emoji khi vẽ thiệp** | Bộ vẽ tải hình emoji từ mạng ngoài, chậm và dễ hỏng | Nhúng cả bộ emoji |
| D-16 | **Code theo tính năng:** `src/app/features/<tên>/`. Hàm dùng chung không có hiệu ứng phụ ở `src/lib`, phần server ở `src/app/server` | Hợp hướng dẫn chung, không phải dời `src/lib` | Dời code có sẵn |
| D-17 | **Cẩm nang có lựa chọn người hỏi riêng**, chỉ gồm họ hàng, mặc định “bác” | Đang chọn “bạn thân” bên Lời chúc thì câu đáp cẩm nang không thể xưng “tao” | Dùng chung lựa chọn hai tab |
| D-18 | **Nền thiệp chỉ dùng JPG hoặc PNG**, chữ thiệp dùng TTF | WebP ra ảnh trắng mà vẫn trả 200 | WebP, AVIF |
| D-19 | **Sửa thơ theo cụm:** mỗi vòng 1 lượt gọi, gửi cùng lúc các bài ít lỗi nhất, tối đa bằng số bài còn thiếu. Cả lần bấm tối đa 3 lượt, tính cả lượt gọi model dự phòng | Cùng một lượt mà sửa được tới 3 bài, nên dễ đủ 3 bản và không tốn thêm hạn mức. Bài nào đạt ở vòng nào thì giữ luôn | Chỉ sửa bài ít lỗi nhất bằng `promptSuaTho`: mỗi vòng thêm nhiều nhất 1 bài. Sửa từng bài một lượt: có thể tốn 9 lượt |
| D-20 | **Chuyện bạo lực hoặc tuyệt vọng do code dò, trước khi gọi AI**, dùng chung cho hai API | Chuyện nặng không bị gửi đi và không phụ thuộc AI đoán đúng | Để AI tự nhận ra |
| D-21 | **Giữ `?m=` trên địa chỉ trang chủ** | Bộ nhớ của Zalo không dùng chung với Safari hay Chrome, xóa đi thì “Mở bằng trình duyệt” mất mã | Xóa sau khi nhớ: gọn hơn nhưng làm hỏng cách mở lại |
| D-22 | **8 sticker** (bánh tét, bánh chưng, mai, đào, bao lì xì, ấm trà, dưa hấu, đèn lồng). **Thơ viết sẵn 2 câu vẫn dùng**, thơ AI phải đủ 4 câu | Chủ dự án đã chốt | — |
| D-23 | **Vẫn dùng Gemini gói miễn phí** dù điều khoản ghi “not for consumer use”. Chủ dự án chấp nhận ngày 2026-12-29 | App riêng tư, dưới 50 người, phi thương mại, có mã mời và cổng 18 tuổi | Chỉ dùng câu viết sẵn |

## 2026-12-29: CI (G1-05)

| Mã | Quyết định | Lý do | Đã loại |
| --- | --- | --- | --- |
| D-24 | **Khóa nhánh `main` chỉ bắt buộc một mục là “CI đạt”.** Job này đợi mọi job khác và hỏng nếu có job nào hỏng hoặc bị bỏ qua | Thêm job ở G1-06, G1-07 thì không phải vào GitHub chỉnh lại | Bắt buộc từng job: đổi tên hay thêm job là phải sửa tay, quên thì hở |
| D-25 | **`npm audit` chặn từ mức cao.** gitleaks tải thẳng bản phát hành, kiểm mã SHA-256 | Chủ dự án đã duyệt mức này. Không cần thêm action của bên thứ ba | Action gitleaks: thêm một bên được chạy code trong CI |
| D-26 | **Job tổng hợp đổi tên từ “CI đạt” thành “CI passed”**, thay tên nêu ở D-24. Đổi tên job này thì phải sửa ruleset `Khóa main` cùng lúc | Khớp với mục đang bắt buộc trên GitHub. Lệch tên thì pull request chờ mãi | Sửa ruleset theo tên cũ |

## 2026-12-29: test giao diện (G1-06)

| Mã | Quyết định | Lý do | Đã loại |
| --- | --- | --- | --- |
| D-27 | **Trên Windows, WebKit chạy trong WSL** qua máy chủ trình duyệt của Playwright, vẫn dùng một lệnh `npm run e2e`. Không mở được WebKit thì lệnh báo hỏng, không bỏ qua | Smart App Control chặn DLL chưa ký. Kiểm được Safari ở máy thì đỡ phải push để chờ CI | Tắt Smart App Control: giảm bảo vệ của máy. Chỉ kiểm WebKit trong CI: lỗi lộ muộn |

## 2026-12-29: soát code cuối giai đoạn A

| Mã | Quyết định | Lý do | Đã loại |
| --- | --- | --- | --- |
| D-28 | **Ngoại lệ trong `CONSTRAINTS.md` chỉ qua được khi chủ dự án tạm tắt ruleset `Khóa main` để merge** | Không phiên làm việc nào tự cấp ngoại lệ cho mình được. Dự kiến hiếm khi cần | Cho script tự đọc bảng để miễn trừ: ai sửa được bảng là tự miễn trừ được |
| D-29 | **Bot chỉ mở pull request khi có lỗ hổng bảo mật.** Bỏ `.github/dependabot.yml`, bật Dependabot security updates trong phần cài đặt của repo | App chạy một mùa Tết, đuổi theo bản mới lợi ít mà dễ sinh lỗi. `npm audit` trong CI vẫn chặn lỗ hổng từ mức cao | Cập nhật hằng tuần: mỗi pull request kéo theo một lượt CI và một bản xem thử |

## 2026-12-29: khung app (G1-09)

| Mã | Quyết định | Lý do | Đã loại |
| --- | --- | --- | --- |
| D-30 | **Hai tab nằm trong nhóm `src/app/(khung)/` có layout riêng.** Địa chỉ trang không đổi | Trang thiệp không có thanh tab, còn thanh tab vẫn đứng yên khi hiện khung chờ | Đặt trong layout gốc rồi ẩn theo địa chỉ: `cacheComponents` đòi thêm `Suspense` ở trang thiệp |

## 2026-12-29: câu viết sẵn (G1-12)

| Mã | Quyết định | Lý do | Đã loại |
| --- | --- | --- | --- |
| D-31 | **Lời cho bạn thân phải thân thiết, hài hước, không sến.** Câu viết sẵn thiếu giọng đang chọn thì bù câu dí dỏm trước, không mượn câu “kính trọng” hay “kiểu xưa” của nhóm dùng chung. Prompt AI ở G1-18 theo cùng ý này | Chủ dự án yêu cầu. Bạn bè xưng tao mày mà nhận câu trang trọng thì gượng | Mượn câu dùng chung như các nhóm khác |

## 2026-12-29: tăng tỷ lệ thơ đúng luật (G1-15, G1-41, G1-16)

| Mã | Quyết định | Lý do | Đã loại |
| --- | --- | --- | --- |
| D-32 | **Sửa thơ bằng ghép câu, thay cho cách sửa gộp ở D-19.** Lượt đầu xin 6 bài. Mỗi vòng 1 lượt gọi, gửi tối đa 3 bài ít lỗi nhất, xin 6 phương án cho mỗi câu sai. Code thử các cách ghép và chấm lại cả bài bằng luật thơ lẫn `kiemLoiChuc`. Giữ từ D-19: cả lần bấm tối đa 3 lượt, tính cả lượt gọi model dự phòng | Viết lại cả bài thì sửa câu này dễ hỏng câu kia. Có nhiều phương án cho từng câu thì code tự tìm được cách ghép đúng luật mà không tốn thêm lượt gọi | Sửa gộp, AI viết lại cả bài: mỗi bài mỗi vòng chỉ có một cơ hội đạt. Thêm vòng sửa: tốn hạn mức và quá 40 giây |
| D-33 | **Mỗi lượt gọi AI tự chọn mức suy nghĩ và JSON Schema.** Văn xuôi giữ mức mặc định, thơ đặt riêng. Tên tham số theo kiểu dữ liệu của `@google/genai`. Code giữ bảng model nào nhận mức nào, không nhận hoặc không rõ thì bỏ tham số | Văn xuôi cần nhanh, thơ cần đúng luật. Tài liệu trên web viết cho Interactions API, không phải `generateContent` mà dự án dùng | Một mức chung cho mọi lượt: văn xuôi chậm đi. Gọi thử rồi bỏ tham số khi gặp lỗi: mất một trong 3 lượt |
| D-34 | **Đo ba cách viết lượt đầu rồi chủ dự án chọn:** (a) prompt hiện tại, (b) prompt hiện tại và suy nghĩ cao hơn, (c) khung vần và suy nghĩ cao hơn. Mỗi cách 10 lần mỗi thể, tối đa 180 lượt gọi. G1-24 dùng cách được chọn | Chưa biết suy nghĩ thêm hay khung vần giúp được bao nhiêu, và thơ đúng luật chưa chắc đã hay nên phải đọc | Chọn luôn khung vần: có thể gượng ý mà không biết. Chỉ nhìn tỷ lệ đạt: bỏ qua độ hay |

## 2026-12-29: tạm ẩn tính năng nhà có tang

| Mã | Quyết định | Lý do | Đã loại |
| --- | --- | --- | --- |
| D-35 | **Tạm ẩn toàn bộ tính năng “Nhà có tang”, ẩn chứ không xóa.** Cờ `NHA_CO_TANG` trong `src/lib/tinh-nang.ts` đang tắt. Người dùng cuối không được biết tính năng tồn tại: không có công tắc, API coi nhóm `tg` như nhóm lạ. Thay cho mọi yêu cầu trước đó về nhà có tang | Chủ dự án yêu cầu | Xóa hẳn: mất câu đã duyệt và phần đã thiết kế. Biến môi trường: chủ dự án không dùng cách này |

**Cách mở lại:** đổi cờ thành `true`, làm G1-14, rồi làm các mục gắn nhãn [TẠM HOÃN] và trả phụ thuộc vào G1-14 cho G1-19, G1-28, G1-35. Riêng cờ chỉ mở API và nhóm câu, vì công tắc và màu trang chưa được viết. Lúc đó bỏ `e2e/tinh-nang-an.spec.ts` và sửa ca “cờ trong code đang tắt”.

**Bị hoãn:** cả G1-14, và phần nhà có tang trong G1-12, 13, 17, 18, 19, 21, 22, 23, 26, 27, 28, 30, 35, 38, 40, chốt chặn B, C, E. Chốt chặn E cần 6 nền bất kỳ, không bắt buộc 2 nền trầm.

**Không bị ẩn:** G1-39 (dò chuyện bạo lực hoặc tuyệt vọng), ba mức nhạy cảm của Cẩm nang, và từ “tang” trong danh sách từ kiêng. G1-18 thêm một tiêu chí: chuyện có nhắc người mới qua đời thì lặng lẽ ép giọng ấm áp và loại câu đùa.

## 2026-12-29: lớp gọi Gemini (G1-15)

| Mã | Quyết định | Lý do | Đã loại |
| --- | --- | --- | --- |
| D-36 | **Mức suy nghĩ đặt riêng cho từng model.** `gemini-3.1-flash-lite` không có trong bảng nên không gửi mức suy nghĩ. Bổ sung D-33, và thay cho ý “cả hai model đều nhận” ở mục 17 của `tasks/plan.md` | Chủ dự án yêu cầu. Tài liệu Gemini không liệt kê model này bản chữ | Một mức chung cho cả hai model |
| D-37 | **Lúc nào thì sang model dự phòng.** Văn xuôi: 6 giây chưa có bản đạt. Thơ: 15 giây chưa nhận được chữ nào, số tạm, chỉnh sau khi đo ở G1-16. Model chính bị hủy rồi mới gọi dự phòng. Không gọi dự phòng khi người dùng rời trang, hết hạn tổng, hoặc key bị từ chối. Bổ sung D-06 | Hai model dùng chung key, nên key hỏng thì cả hai cùng hỏng. Thơ suy nghĩ lâu nên cần hạn dài hơn | Gọi hai model song song: tốn gấp đôi lượt |

## 2026-12-29: chạy nhiều model trên một key

| Mã | Quyết định | Lý do | Đã loại |
| --- | --- | --- | --- |
| D-38 | **Hai danh sách model thay cho một chính, một dự phòng.** `GEMINI_MODEL_NHANH` và `GEMINI_MODEL_MANH`, chạy từ trái sang phải. Văn xuôi chạy nhóm nhanh trước, thơ chạy nhóm mạnh trước, hết nhóm này thì sang nhóm kia. Nhóm mạnh mặc định suy nghĩ ở mức thấp. Bảng mức suy nghĩ có đủ 7 model, kể cả `gemini-3.1-flash-lite`, vì trang tài liệu của Google có liệt kê. Thay cho phần đó của D-36 và tên biến cũ | Thêm khoảng 100 lượt model mạnh mỗi ngày. Văn xuôi cần nhanh nên để dành model mạnh cho thơ. Thứ tự trong nhóm mạnh là tạm, chỉnh sau G1-16 | Model mạnh trước cho mọi việc: chỉ 5 lượt mỗi phút, và chất lượng văn xuôi giảm dần trong ngày |
| D-39 | **429 thì sang model kế ngay và cho model đó nghỉ 1 phút, nghỉ xong vẫn 429 thì nghỉ 15 phút.** Riêng khi có lượt bắt đầu sau kỳ nghỉ trước vẫn chạy xong thì chỉ nghỉ 1 phút. Chỉ nhớ trong từng máy chủ. Lượt bị 429 không tính vào 3 lượt của thơ. Đổi model vì chậm thì tối đa một lần mỗi lượt gọi. Bổ sung D-19, D-32 và D-37 | Bị 429 thì trả lời nhanh và chưa ra chữ nào. Chậm mà đổi nhiều lần thì hết cả thời hạn. Không có Redis hay database để nhớ chung | Đọc thông báo lỗi để biết hết lượt phút hay ngày: phụ thuộc vào câu chữ của Google |
| D-40 | **Mỗi môi trường một key, app không tự đổi key.** Vercel dùng key của tài khoản thứ hai cho người dùng thật, máy phát triển dùng key còn lại | Đo thơ không ăn vào lượt của người dùng. Điều khoản Google APIs mục 2.d cấm lách giới hạn | Hết lượt key này thì sang key kia: nhiều khả năng vi phạm mục 2.d |
| D-41 | **Thơ cũng chạy nhóm nhanh trước, nhóm mạnh chỉ để dự phòng.** Thứ tự nhóm mạnh: `gemini-helium`, `gemini-3.6-flash`, `gemini-3.8-flash`, `gemini-4-hydrogen`. Bỏ `gemini-3-flash-preview`. Thay cho thứ tự của thơ ở D-38 | Gọi thật ngày 2026-12-29: hai model Lite mất 1,1 và 1,2 giây. Helium mất 37 giây, 3.8 Flash và 4 Hydrogen quá 40 giây, 3.6 Flash báo 503 quá tải, 3 Flash Preview báo 404 ở API `v1`. Mới đo một thời điểm, xem lại ở G1-16 | Giữ nhóm mạnh trước: model treo thì người dùng chờ phí 15 giây |
| D-42 | **Văn xuôi chỉ chạy nhóm nhanh.** Cả hai model Lite hết lượt thì hiện câu viết sẵn ngay. Thay cho phần văn xuôi ở D-38. Nhóm mạnh còn 4 model, khoảng 80 lượt mỗi ngày, để dành cho thơ | Văn xuôi chỉ chờ tối đa 15 giây, còn model mạnh nhanh nhất mất 37 giây khi đo. Người dùng dễ chờ đủ 15 giây rồi vẫn nhận câu viết sẵn | Thử nhóm mạnh trước khi dùng câu viết sẵn |

## 2026-12-29: vòng sửa thơ (G1-41)

| Mã | Quyết định | Lý do | Đã loại |
| --- | --- | --- | --- |
| D-43 | **Lượt viết thơ dùng cả hai nhóm model, vòng sửa chỉ dùng nhóm nhanh.** Mức suy nghĩ `MEDIUM` chỉ gửi cho hai model Lite, nhóm mạnh giữ `LOW`. Thơ không dùng mã `{ten}`. Bổ sung D-38 và D-41. Mức suy nghĩ là tạm cho giai đoạn phát triển, chủ dự án mua gói cao hơn thì xem lại | Thơ chỉ có 40 giây, còn nhóm mạnh mất ít nhất 37 giây khi đo. Tên thật có thể nhiều tiếng và khác thanh, thay vào `{ten}` là thơ sai luật | Vòng sửa cũng dùng nhóm mạnh: chờ hết giờ mà không ra bài |

## 2026-12-30: thơ có nghĩa hơn (G1-16)

| Mã | Quyết định | Lý do | Đã loại |
| --- | --- | --- | --- |
| D-44 | **Thêm cách d: AI viết ý trước, chọn vần sau, rồi mới viết câu.** Đề bài riêng cho thơ, mỗi bài một khung vần, 10 nhóm vần mới. Đo d ở mức suy nghĩ mặc định và `MEDIUM`, chỉ lục bát, cả đợt tối đa 45 lượt. Chủ dự án chấm nghĩa từng bài mà không biết cách nào viết. Bỏ cách b. Thay cho danh sách cách đo và mức 180 lượt ở D-34 | Lần thử đầu ra thơ đúng luật nhưng tối nghĩa: đề nhồi quá nhiều thứ, AI chọn vần khi chưa biết định nói gì. Viết ý trước có thể thay được phần suy nghĩ nên nhanh hơn | Đo tiếp cả ba cách cũ: tốn lượt cho thơ không dùng được. Để AI tự chấm nghĩa: chỉ lọc được bài quá tệ |
| D-45 | **Chạm vào lời chúc, cả văn xuôi lẫn thơ, thì hỏi “Sửa hay bỏ?”.** Sửa là gõ chữ tại chỗ, không gọi AI. Bỏ là gạch cụm để lần viết sau tránh. Câu thơ người dùng tự sửa mà sai luật thì vẫn giữ được, nhưng mất nhãn “lục bát” | Chủ dự án chọn. Bài chỉ hỏng một hai chữ thì sửa tay nhanh hơn gọi AI. Luật “không đạt thì không hiện” áp dụng cho chữ AI viết, không áp dụng cho chữ người dùng tự gõ | Thơ chạm để sửa, văn xuôi chạm để gạch: hai chỗ hai kiểu, khó nhớ |
| D-46 | **Siết bộ kiểm theo phiếu chấm của chủ dự án, và bỏ mức suy nghĩ cao cho thơ.** Vần: “đây/đời”, “xa/mưa”, “ta/thơ” không còn tính là vần. Từ kiêng thêm “qua đời”, “từ trần”, “tạ thế”, “khuất núi”, “đám ma”, áp dụng cả văn xuôi. Prompt lục bát dặn chỗ đặt từ xưng hô theo thanh. Cả lượt viết và lượt sửa dùng mức suy nghĩ mặc định, hạn đổi model của thơ còn 8 giây. Thay cho phần `MEDIUM` ở D-43 và số 15 giây ở D-37 | Chấm 12 bài ngày 2026-12-30: 2 bài qua bộ kiểm mà nghe không vần, 1 bài có “qua đời”. Luật mới loại đúng 3 bài đó. Trong 16 lượt `MEDIUM` chạy xong, 4 lượt có ghi token suy nghĩ và mất 15 đến 39 giây. Các lượt còn lại ra chữ đầu tiên trong tối đa 6 giây | Giữ `MEDIUM` và chờ lâu hơn: dễ quá 40 giây |

## 2026-12-30: chuyện bạo lực hoặc tuyệt vọng (G1-39)

| Mã | Quyết định | Lý do | Đã loại |
| --- | --- | --- | --- |
| D-47 | **Chủ dự án duyệt lời nhắn:** “Chuyện này nặng quá, mình thương bạn lắm. Khoan nói chuyện chúc Tết nha. Bạn gọi cho một người bạn tin nhất trước nha. Nếu đang bị đánh hay bị đe dọa, gọi 113, hoặc 117 về bạo lực gia đình. Trẻ em gọi 111. Cần cấp cứu thì gọi 115. Bạn không phải chịu chuyện này một mình đâu. Lúc này khó lắm, nhưng vẫn có người muốn nghe và giúp bạn. Đừng bao giờ đánh mất hy vọng vào cuộc sống này nhé!” Dò bằng danh sách cụm từ trong `src/lib/do-nang.ts`, phân vân thì chọn bắt nhầm | Bỏ sót là gửi câu đùa cho người đang gặp nạn. Bắt nhầm chỉ là hiện lời nhắn không cần thiết | Dò từ đơn: “đánh bài”, “mệt muốn chết” đều bị bắt |
| D-48 | **Chuyện nặng được dò trước cả độ dài và mã mời, và có thêm lớp dò thứ hai do AI.** AI phải trả lời `nang` trước khi viết bản đầu tiên, `co` thì hiện lời nhắn. Gemini chặn vì an toàn thì chỉ bù câu giọng ấm áp. Bổ sung D-20 | Người gặp nạn thường viết ngắn, có khi không có mã mời. Trả lỗi thì app lại hiện câu đùa viết sẵn. Danh sách cụm từ không bao giờ đủ, còn hỏi AI trong cùng lượt gọi thì không tốn thêm lượt | Chỉ dựa vào AI: hết lượt thì không ai dò |

## 2026-12-30: nối giao diện với AI (G1-19)

| Mã | Quyết định | Lý do | Đã loại |
| --- | --- | --- | --- |
| D-49 | **Bỏ câu hỏi đủ 18 tuổi trước khi dùng AI.** Thay cho phần cổng 18 tuổi ở D-23 | Chủ dự án thấy không cần thiết. Mã mời chỉ gửi cho người quen, nên người lớn trong nhà tự quyết gửi link cho ai | Hỏi một lần rồi nhớ trên máy |
| D-50 | **Tên người nhận nằm trong chuyện hoặc trong ô “Gọi người nhận là” cũng bị thay trước khi gửi.** Chuyện thì đổi thành `{ten}`, xưng hô “anh Nam” thì chỉ gửi “anh”. Chỉ bắt được tên đã điền ở ô “Tên người nhận”. Không phân biệt chữ hoa, nên tên trùng chữ thường gặp như “An” có thể bị đổi nhầm. **Lời nhắn cho chuyện nặng hiện khi ngừng gõ một giây**, dù chuyện ngắn hay dài, còn thẻ thì ẩn ngay từng chữ. Bổ sung D-48 | Luật dự án là không gửi tên cho AI, mà trước đây chỉ chặn ô tên. Chuyện dưới 10 từ thì nút còn khóa nên không thể chờ bấm. Hiện ngay từng chữ thì “bị ảnh đánh giá” gõ dở cũng bật lời nhắn | Chỉ dựa vào dòng nhắc “Đừng ghi tên thật” |
| D-51 | **AI đã báo chuyện nặng thì cả phiên đó chỉ đưa câu ấm áp**, dù sửa chuyện, tải lại trang, đổi giọng hay chọn thơ. Máy chỉ nhớ có hay không, không nhớ chuyện, đóng trang là quên. Mẫu dò chuyện có người mất được viết sao cho JavaScript gửi xuống máy không có nguyên cụm “có tang” (D-35). Bổ sung D-48 | Sửa một chữ hoặc tải lại trang là mất dấu, người đang gặp nạn có thể nhận câu đùa | So nguyên văn chuyện cũ: sửa một chữ là lọt |

## 2026-12-30: sửa chữ, gạch cụm, viết lại (G1-20)

| Mã | Quyết định | Lý do | Đã loại |
| --- | --- | --- | --- |
| D-52 | **Bấm “Sửa” thì mở ô gõ cho cả lời chúc, cụm vừa chạm được bôi đen sẵn. Thẻ đã sửa ở lại trên cùng khi viết lại**, đổi người nhận mới mất. **Danh sách tránh nhớ trên máy, dùng chung cho mọi người nhận**, tối đa 20 cụm, đầy thì bỏ cụm cũ nhất. Phần mở đầu chung như “Em chúc anh” không vào danh sách. Câu viết sẵn cũng né, dính hết thì vẫn đưa. Bổ sung D-45 | Chủ dự án chọn. Sửa một cụm thường phải chỉnh chữ xung quanh. Viết lại mà mất bản đã sửa tay thì uổng công. Tránh riêng phần mở đầu chung thì gần như bản nào cũng bị loại | Chỉ sửa đúng cụm đã chạm. Viết lại là xóa hết. Danh sách chỉ nhớ tới khi đóng trang |
| D-53 | **Làm cho điện thoại trước hết, tính cả lúc bàn phím mở.** Bàn phím mở thì ẩn thanh tab, ô đang gõ và nút đi kèm nằm trên bàn phím (`BanPhim.tsx`, gắn `data-tren-ban-phim` vào khối cần thấy). Bấm viết thì bàn phím đóng. Màn hình ngang chừa tai thỏ. Ô nhập chữ mới phải có test trong `e2e/ban-phim.spec.ts` | Chủ dự án yêu cầu: app dùng chủ yếu trên điện thoại | Ẩn thanh tab mỗi khi ô chữ có con trỏ: Android đóng bàn phím mà con trỏ vẫn còn, thanh tab sẽ mất luôn |

## 2026-12-31: cảnh ông đồ (G1-22)

| Mã | Quyết định | Lý do | Đã loại |
| --- | --- | --- | --- |
| D-54 | **Dùng bản chuyển động chủ dự án đưa cho cảnh ông đồ.** Thân và đầu đưa theo tay. Cảnh viết viết chữ “Xuân” xuôi theo phía ông đồ, người xem thấy chữ ngược là đúng ý. Vòng nào cũng bắt đầu bằng giấy trống, chữ mờ hết ở cuối vòng. Hết chờ thì **cảnh mờ 0,6 giây rồi mới gỡ, lời chúc hiện dần cùng lúc trong cùng một ô**, thay cho cách giữ cảnh ít nhất 0,5 giây. Mọi nơi đi qua `KhungCho` và `CanhCho`, không dùng thẳng `OngDo`. Cảnh tải riêng lúc trình duyệt rảnh và chỉ dựng ở trình duyệt | Chủ dự án không duyệt bản đầu. Cảnh không nên bật tắt đột ngột. Keyframes sinh ra khoảng 45 KB cho cảnh mài và 130 KB cho cảnh viết khi chưa nén, đưa vào HTML thì trang mở chậm | Ba nét ~ và đổi cánh tay trong một khung hình. Chờ cảnh tắt hẳn rồi mới hiện lời chúc: bắt người dùng chờ thêm |

## 2026-12-31: nét mực và khung giấy đỏ (G1-23)

| Mã | Quyết định | Lý do | Đã loại |
| --- | --- | --- | --- |
| D-55 | **Chuyển tab chậm thì `ThanhTab` phủ khung giấy đỏ lên trang cũ sau 200 ms.** Có trang là gỡ ngay, không giữ ít nhất 500 ms | Đo trên bản production: bấm lúc Next chưa tải trước xong thì trang cũ đứng im, `loading.tsx` không hiện ra. Giữ khung 500 ms là làm chậm trang đã sẵn sàng | Chỉ dùng `loading.tsx`: mạng yếu thì bấm tab như không có gì xảy ra |

## 2026-12-31: soát cuối giai đoạn C

| Mã | Quyết định | Lý do | Đã loại |
| --- | --- | --- | --- |
| D-56 | **Tên nhiều tiếng thì tiếng lẻ chỉ được che khi viết hoa.** Điền “Quỳnh Trâm” thì “Trâm” bị che, còn “trâm” viết thường vẫn gửi cho AI. Cả tên viết liền, hoặc tên chỉ có một tiếng, thì vẫn che bất kể hoa thường. Dòng nhắc dưới ô tên đổi thành “Bạn nhớ viết hoa tên trong chuyện, để tên không gửi cho AI nhé.” Nói rõ thêm cho D-50 | Chủ dự án chọn phân biệt hoa thường. Tiếng lẻ dễ trùng chữ thường gặp, như “Nam” với “năm nay nam hay cười” | Che tiếng cuối của tên bất kể hoa thường: che nhầm nhiều chữ trong chuyện |
