# Runbook: các lệnh của dự án

Mở terminal ở thư mục dự án rồi chép lệnh. Muốn dừng lệnh đang chạy thì bấm `Ctrl+C`.

## Tìm nhanh

| Tôi muốn | Lệnh | Tốn lượt Gemini |
| --- | --- | --- |
| Xem key dùng được model nào | [`npm run kiem-tra-key`](#kiem-tra-key) | Có, 1 lượt mỗi model |
| Đo thơ AI viết | [`npm run thu-tho`](#thu-tho) | **Có, tới 30 lượt** |
| Tính điểm thơ tôi vừa chấm | [`npm run thu-tho -- --cham`](#cham-tho) | Không |
| Đếm hoặc nạp câu viết sẵn | [`npm run kho`](#kho) | Không |
| Mở app trên máy | [`npm run dev`](#dev) | Có, mỗi lần bấm viết bằng link có mã mời |
| Kiểm code | [`npm run check:task`](#check) | Không |
| Test giao diện | [`npm run e2e`](#e2e) | Không |
| Xem thử hiệu ứng chờ | [`npm run dev`, mở `/xem-thu`](#xem-thu) | Không |
| Đo dung lượng, tốc độ | [`npm run do:js`, `npm run do:canh`, `npm run do:lighthouse`](#do) | Không |

## Trước khi chạy lệnh có gọi Gemini

1. Có file `.env.local`. Chưa có thì chép từ `env.example` rồi điền.
2. Trong `.env.local` là **key phát triển**, không phải key dành cho Vercel. Dùng nhầm thì ăn vào lượt của người dùng thật (D-40).
3. Hạn mức gói miễn phí, xem ngày 2026-12-29: mỗi model Lite 15 lượt mỗi phút, 500 lượt mỗi ngày. Mỗi model mạnh 5 lượt mỗi phút, 20 lượt mỗi ngày. Lượt ngày tính lại lúc 15:00 giờ Việt Nam. Số mới nhất xem trong AI Studio.

---

<a id="kiem-tra-key"></a>

## `npm run kiem-tra-key`

**Để làm gì:** xem key còn dùng được không và từng model trong `.env.local` có trả lời không.

**Khi nào chạy:** vừa đổi key, đổi danh sách model, hoặc nghi model bị treo hay quá tải.

    npm run kiem-tra-key

- **Mất:** tối đa khoảng 1 phút. Tốn 1 lượt cho mỗi model trong `GEMINI_MODEL_NHANH` và `GEMINI_MODEL_MANH`.
- **Kết quả tốt:** dòng cuối ghi mọi model đều chạy được, ví dụ `6/6 model chạy được`.

| Thấy | Nghĩa là | Làm gì |
| --- | --- | --- |
| `Chưa có GEMINI_API_KEY` | Key đang trống | Điền vào `.env.local` |
| `quá 40 giây chưa trả lời xong` | Model chậm | Thử lại giờ khác. Vẫn vậy thì bỏ khỏi danh sách |
| Lỗi 429 | Hết lượt | Chờ 1 phút. Vẫn bị thì chờ tới 15:00 |
| Lỗi 503 | Google quá tải | Thử lại sau |
| Lỗi 404 | Tên model sai hoặc đã bị gỡ | Sửa tên trong `.env.local` |

> **Đừng chụp hay gửi phần lỗi cho ai.** Lệnh in nguyên thông báo của Google, có thể kèm key.

---

<a id="thu-tho"></a>

## `npm run thu-tho`

**Để làm gì:** nhờ Gemini viết thơ thật, đếm bài đúng luật, rồi bạn chấm xem thơ có nghĩa không, để chọn cách viết (G1-16, D-44).

| Cách | Cách viết | Suy nghĩ ở lượt viết |
| --- | --- | --- |
| a | Prompt thường | Mặc định của model |
| c | Có khung vần chọn sẵn | Cao hơn |
| d | Viết ý trước, chọn vần sau | Mặc định của model |
| d-cao | Như d | Cao hơn |

### Đo và chấm, từng bước

**Bước 1. Mở terminal.** Trong VS Code, mở dự án rồi bấm `` Ctrl+` `` (phím ở góc trên bên trái, dưới phím Esc).

**Bước 2. Chạy lệnh đo.** Dán dòng dưới rồi bấm Enter. Tốn tối đa 30 lượt, khoảng 2 đến 5 phút:

    npm run thu-tho

Lệnh so cách a với cách d trên cùng 5 câu chuyện. Chạy xong khi thấy `Test Files  1 passed`.

**Bước 3. Mở phiếu chấm.** Trong cây thư mục của VS Code, mở `do-tho`, chọn thư mục mới nhất (nằm cuối), mở `cham.md`. Đừng mở `tho.md` trước, vì file đó ghi rõ cách viết.

**Bước 4. Điền** sau dấu hai chấm của mỗi bài:

    - Hiểu ngay? (c/k): c
    - Muốn gửi? (gửi/sửa/bỏ): sửa (câu 4 không vần)

- `Hiểu ngay?`: `c` là đọc một lần hiểu liền, `k` là không.
- `Muốn gửi?`: `gửi` là gửi ngay, `sửa` là sửa một hai chữ rồi gửi, `bỏ` là không dùng.
- Muốn ghi chú thì viết phía sau, như ví dụ trên. Chữ đầu tiên phải là một trong các chữ ở trên.

**Bước 5. Lưu file** bằng `Ctrl+S`.

**Bước 6. Tính điểm.** Kéo lên phần cuối của lệnh đo, chép dòng có sẵn sau chữ `rồi chạy:`, dán vào terminal rồi Enter. Dòng đó có dạng:

    npm run thu-tho -- --cham do-tho/2026-12-30T10-00-00-gemini-3.5-flash-lite

Không tìm thấy dòng đó thì gõ `npm run thu-tho -- --cham do-tho/`, bấm phím `Tab` để terminal điền tên thư mục, bấm tiếp tới khi đúng thư mục.

**Bước 7. Báo Claude** “đã chấm xong”. Claude tự đọc kết quả trong `do-tho/`, bạn không cần chép gì.

### Khi thấy bảng “Từng lượt gọi hỏng”

| Thấy | Nghĩa là | Làm gì |
| --- | --- | --- |
| HTTP 503 hoặc 500 | Google quá tải | Không phải lỗi của app. Hỏng quá nửa số lần chạy thì đo lại giờ khác |
| HTTP 400 | Google không nhận yêu cầu | Dừng, báo Claude |
| `MAX_TOKENS` | AI nghĩ nhiều quá, hết chỗ viết | Dừng, báo Claude |
| Có `blockReason`, hoặc `finishReason` là `SAFETY` | Bộ lọc chặn | Dừng, báo Claude |
| Không có HTTP, 0 mảnh nhận được | Đứt mạng, hoặc model treo tới hết giờ | Kiểm mạng, chạy lại một lần |

### Đo model mạnh

Ngày 2026-12-30 `gemini-3.8-flash` không ra bài nào: một lần 503, hai lần treo 4 phút. Muốn thử lại thì chọn giờ khác. Lệnh này tốn tối đa 9 trong 20 lượt mỗi ngày:

    npm run thu-tho -- --model gemini-3.8-flash

### Tùy chọn

Dấu `--` đứng riêng ở giữa là bắt buộc, thiếu nó thì npm giữ mất các tùy chọn phía sau.

| Tùy chọn | Giá trị | Không ghi thì |
| --- | --- | --- |
| `--cach` | `a`, `c`, `d`, `d-cao`. Nhiều cách thì viết `a,d` | `a,d`. Model mạnh: `d` |
| `--lan` | Số câu chuyện, 1 đến 5. Model mạnh: 1 đến 3 | Nhiều nhất có thể |
| `--the` | `luc-bat`, `tu-tuyet`. Tứ tuyệt chỉ chạy với cách a và c | `luc-bat` |
| `--model` | Tên model | `gemini-3.5-flash-lite` |

Mỗi câu chuyện với mỗi cách tốn tối đa 3 lượt. Model mạnh là model không có chữ `lite` trong tên.

### Xem kết quả ở đâu

Mỗi lần chạy có một thư mục riêng trong `do-tho/`. Thư mục này không đưa lên git.

| File | Có gì |
| --- | --- |
| `cham.md` | **Mở trước.** Phiếu để bạn chấm nghĩa, không ghi bài nào do cách nào viết |
| `tong-ket.md` | Tỷ lệ đúng luật, thời gian, lỗi. Cũng được in ra terminal |
| `tho.md` | Mọi bài thơ kèm cách viết, cả bài hỏng. Chấm xong hãy mở |
| `ket-qua.jsonl` | Số liệu thô |

### Đọc `tong-ket.md`

- Cột quan trọng nhất là **“Đủ trong 40 giây”** ở bảng “ít nhất 1 bài đạt”, vì app chỉ chờ 40 giây. Cột bên cạnh tính cả những lần Google quá tải. Ở cách tốt nhất mà dưới 80% thì dừng lại bàn, chưa làm G1-24.
- **“Câu chép bài mẫu”** lớn hơn 0 nghĩa là AI chép ví dụ trong prompt, đừng tính đó là viết hay.
- Mỗi cách chỉ có 5 lần chạy, nên lệch nhau 1 lần thì coi như ngang nhau.

### Khi có chuyện lạ

Dừng giữa chừng bằng `Ctrl+C` thì các lần đã chạy xong vẫn còn. Chạy lại thì đo từ đầu, không nối tiếp.

| Thấy | Nghĩa là | Làm gì |
| --- | --- | --- |
| Đứng yên khoảng 1 phút | Đang chờ cho đủ hạn mức mỗi phút | Cứ để chạy |
| `Bị 429, nghỉ 1 phút rồi chạy tiếp` | Hết lượt trong phút | Cứ để chạy |
| `Dừng sớm: nghỉ 1 phút rồi vẫn bị 429` | Nhiều khả năng hết lượt trong ngày | Chạy lại sau 15:00 |
| `Dừng sớm: lỗi KEY_BI_TU_CHOI` | Key sai hoặc bị khóa | Chạy `npm run kiem-tra-key` |

---

<a id="cham-tho"></a>

## `npm run thu-tho -- --cham <thư mục>`

**Để làm gì:** tính tỷ lệ từ phiếu bạn đã chấm. Không gọi AI, không tốn lượt.

Cách điền phiếu và chạy: xem bước 3 đến bước 6 ở phần [đo và chấm](#thu-tho).

Kết quả in ra terminal và ghi vào `cham-ket-qua.md` trong cùng thư mục. Ghi chú của bạn được in lại bên dưới bảng. Bài để trống hoặc có chữ đầu tiên khác các chữ cho sẵn thì được liệt kê ở cuối và không tính vào tỷ lệ.

Bảng tách riêng bài AI viết nguyên và bài đã ghép câu. Bài ghép câu bị chấm kém hơn hẳn nghĩa là vòng sửa đang làm hỏng nghĩa.

---

<a id="kho"></a>

## `npm run kho`

**Để làm gì:** quản lý câu viết sẵn. App thật chỉ dùng câu đã duyệt.

| Lệnh | Để làm gì |
| --- | --- |
| `npm run kho` | Đếm câu đã duyệt và chưa duyệt |
| `npm run kho -- duyet.json` | Nạp file câu bạn vừa duyệt, chép từ trang duyệt. **Có sửa `src/data`** |
| `npm run kho -- --chan` | Xem nhóm nào chưa đủ câu |
| `npm run kho -- --chan --chat` | Như trên, nhưng báo lỗi nếu nhóm văn xuôi còn thiếu |

---

<a id="dev"></a>

## Chạy app

| Lệnh | Để làm gì |
| --- | --- |
| `npm ci` | Cài thư viện. Chạy lần đầu, hoặc khi `package-lock.json` đổi |
| `npm run dev` | Mở app để phát triển, vào http://localhost:3000 |
| `npm run build` | Dựng bản production |
| `npm start` | Chạy bản production vừa dựng |

---

<a id="check"></a>

## Kiểm code

| Lệnh | Khi nào |
| --- | --- |
| `npm run check:fast` | Sau mỗi lần sửa. Kiểm kiểu, lỗi code, format, phần sàn |
| `npm run check:task` | Xong một việc. Thêm unit test |
| `npm run check:task -- goi-ai` | Chỉ chạy file test có tên đó |
| `npm run check:full` | Cuối giai đoạn. Thêm độ phủ, build, dung lượng, tốc độ, e2e |
| `npm run test:phu` | Xem độ phủ của `src/lib`, dưới 90% là hỏng |
| `npm run format` | Khi `check:fast` báo hỏng ở phần format |

`npm test` báo `Cannot read properties of undefined (reading 'config')` thì dùng `npm run check:task`. Lỗi này do terminal mở bằng ổ `d:` viết thường.

---

<a id="e2e"></a>

## Test giao diện

| Lệnh | Để làm gì |
| --- | --- |
| `npm run e2e` | Mọi trình duyệt và cỡ màn hình |
| `npm run e2e -- khung` | Chỉ file test có tên đó |
| `npm run e2e -- --project=chromium-360` | Chỉ một cỡ màn hình |
| `npm run e2e -- --project=xem-thu` | Chỉ trang xem thử hiệu ứng |

**Tắt `npm run dev` của dự án này trước khi chạy** `npm run e2e`, `npm run check:full` hoặc project `xem-thu`. Chạy riêng một file như `npm run e2e -- trang-chu` thì không cần, trừ khi tên đó khớp file trong `e2e/xem-thu`. Next không cho mở hai bản dev trong cùng thư mục, nên test sẽ báo `Another next dev server is already running`.

Lần đầu phải cài trình duyệt, xem [README](../README.md).

---

<a id="xem-thu"></a>

## Xem thử hiệu ứng chờ

Chạy `npm run dev` rồi mở http://localhost:3000/xem-thu. Trang này chỉ có ở dev, bản thật trả 404.

**Mở trên điện thoại:** điện thoại và máy tính cùng một Wi-Fi. Khi `npm run dev` chạy, terminal in dòng `Network: http://192.168...`. Mở địa chỉ đó trên điện thoại, thêm `/xem-thu` ở cuối.

**Các nút:** “Chờ mãi” để xem cảnh chạy bao lâu tùy ý. “Thử cảnh mờ, lời chúc hiện” chờ 2 giây rồi cho cảnh mờ đi cùng lúc lời chúc hiện ra. “Đổi cảnh” chuyển giữa mài mực và viết.

| Thấy | Nghĩa là | Làm gì |
| --- | --- | --- |
| Điện thoại không mở được trang | Tường lửa Windows chặn, hoặc khác Wi-Fi | Cho phép Node.js trong mạng riêng (Private) |
| Trang hiện nhưng bấm nút không chạy | Máy tính vừa đổi Wi-Fi | Tắt rồi chạy lại `npm run dev` |

---

<a id="do"></a>

## Đo dung lượng và tốc độ

| Lệnh | Để làm gì |
| --- | --- |
| `npm run do:js` | Đo JavaScript lần đầu, tối đa 175 KB |
| `npm run do:canh` | Đo cảnh ông đồ gồm hình, chuyển động và code, tối đa 12 KB nén. Chạy trong vài giây, không cần build |
| `npm run do:lighthouse` | Lighthouse 3 lần, lấy trung vị. Báo cáo ở `bao-cao-lighthouse/` |

`do:js` và `do:lighthouse` tự build trước nên mất vài phút. Khi đo tốc độ thì đừng chạy việc nặng khác.
