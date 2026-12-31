# Yêu cầu lập plan cho inkbloom

Bạn là kỹ sư trưởng của dự án. Việc lần này: **lập plan để tôi duyệt, chưa viết code**. Chỉ được tạo hoặc sửa `tasks/plan.md` và `tasks/todo.md`. Không cài gói, không commit. Tôi duyệt xong mới bắt đầu làm.

## 1. Đọc trước, theo thứ tự này

1. `CLAUDE.md`: luật của dự án, có mục “Luật không được phá”.
2. `docs/KE-HOACH.md`: spec đã chốt. Đây là SPEC, không cần viết spec mới.
3. `docs/tham-khao/ke-hoach-goc.html`: bản kế hoạch gốc tôi đã duyệt từng phần. Biểu mẫu Lời chúc, bảng xưng hô và Cẩm nang trong đó là mẫu giao diện để bám theo. Khác với `KE-HOACH.md` thì theo `KE-HOACH.md`.
4. `src/lib`, `src/data`, `src/app/thiep`, `scripts`: phần đã có và đã qua test. Plan phải dùng lại, không viết lại.
5. Tài liệu Next.js đi kèm trong `node_modules/next/dist/docs`, vì bản này có thay đổi so với những gì bạn nhớ.

Tên repo là `inkbloom`. Tên người dùng thấy vẫn là “Những ngày Xuân đi, Xuân lại lại”, tên ngắn “Xuân lại lại”.

## 2. Tình trạng kho câu viết sẵn

Bản nháp ban đầu có 200 câu, cộng 10 câu hỏi Cẩm nang trong kế hoạch gốc. Tôi mới xem 3 nhóm:

| Nhóm | Duyệt | Bỏ |
|---|---|---|
| Sếp | 12 | 4 |
| Đồng nghiệp | 11 | 3 |
| Bạn thân | 13 | 3 |

- 154 câu còn lại chưa duyệt. 10 câu hỏi Cẩm nang gốc đã duyệt cùng kế hoạch. Câu bị bỏ đã xóa khỏi dữ liệu, câu tôi sửa đã được cập nhật.
- `npm run kho` in số liệu thật, hãy chạy để lấy số mới nhất thay vì tin bảng trên. `npm run kho -- duyet.json` nạp phần tôi duyệt thêm.
- Bản production chỉ dùng câu `duyet: true`. Không tự đổi cờ này, không tự sửa hay viết thêm câu.
- Plan cần có một chốt chặn trước khi ra mắt: nhóm nào chưa có đủ 3 câu đã duyệt thì build production phải cảnh báo rõ, và giao diện vẫn phải ra được kết quả hợp lý.

## 3. Hiệu năng và độ trễ

Người dùng chủ yếu mở link trong Zalo bằng điện thoại tầm trung, mạng 4G. Ngưỡng dưới đây là mức phải đạt, đo bằng Lighthouse cấu hình mobile trên bản build production:

| Chỉ số | Ngưỡng |
|---|---|
| Performance | từ 95 |
| Accessibility, Best Practices | từ 95 |
| LCP | tối đa 2,0 giây |
| CLS | tối đa 0,05 |
| TBT (thay cho INP khi đo trong lab) | tối đa 150 ms |
| INP đo trên máy thật | tối đa 200 ms |
| JavaScript tải lần đầu, gzip, không tính polyfill | tối đa 175 KB |

Dự án khởi đầu đang ở khoảng 143 KB JavaScript, chủ yếu là React và Next.js, nên chỉ còn khoảng 30 KB cho code của app. Đo lại con số này trước khi dựa vào nó. Nếu ngưỡng nào không thực tế, nêu số đo và đề xuất, đừng âm thầm hạ.

Hướng cần có trong plan:
- Server Component là mặc định, phần tương tác tách nhỏ. Trang chủ hiện được ngay cả khi JavaScript chưa tải xong.
- Font: chỉ tải kiểu và bộ chữ cần dùng, tránh nhảy chữ. Ảnh nền thiệp dùng định dạng nhẹ và đúng cỡ.
- Không thêm thư viện animation, state hay UI kit nếu CSS và React làm được. Mỗi gói mới phải nêu lý do và dung lượng.
- Đặt vùng chạy hàm trên Vercel gần Việt Nam, kiểm tra vùng đó gọi được Gemini API.
- Gọi AI: trả dần từng bản ngay khi bản đó qua kiểm, không chờ đủ 3. Mục tiêu bản đầu tiên hiện trong 4 giây với văn xuôi, 8 giây với thơ. Đây là mục tiêu cần đo bằng key thật, không phải cam kết.
- Có thời hạn cho từng lượt gọi. Model chính chậm thì chuyển model dự phòng, rồi tới câu viết sẵn. Bấm hai lần không được gọi AI hai lần. Rời trang thì hủy lượt gọi.
- Ảnh thiệp giữ cache dài hạn vì nội dung nằm trong link.

## 4. Hiệu ứng chờ mang không khí Tết

Vẽ mới hoàn toàn bằng SVG và CSS trong repo, không lấy hình có sẵn trên mạng, không dùng Lottie hay GIF.

| Lúc nào | Hiệu ứng |
|---|---|
| AI viết văn xuôi hoặc thơ | **Ông đồ ngồi mài mực**: áo dài khăn đóng, nghiên mực, tay xoay thỏi mực, giấy đỏ bên cạnh, cánh mai rơi nhẹ. Đây là cảnh chính, làm kỹ nhất |
| Từng bản lời chúc sắp hiện | Bút lông kéo một nét mực, nét mực nở thành hoa, nối với logo |
| Thơ đang sửa luật | Vẫn cảnh ông đồ, đổi động tác sang chấm bút và viết lại |
| Đang vẽ ảnh thiệp | Bao lì xì rung nhẹ |
| Mở link thiệp | Phong bao mở ra, thiệp trượt lên |
| Chuyển tab, tải danh sách | Khung chờ hình giấy đỏ, không dùng vòng xoay |

Luật chung:
- Chỉ hiện khi chờ quá 200 ms. Hết chờ thì cảnh mờ dần 0,6 giây để không chớp (D-54). Có kết quả là đưa ra ngay, không bắt người dùng chờ cho hết hoạt cảnh.
- Dòng chữ đi kèm phải nói đúng việc đang diễn ra: “Ông đồ đang mài mực”, “Đang soát vần”, “Đang sửa câu 3 cho đúng luật”. Không làm thanh phần trăm giả.
- Chờ quá 10 giây thì hiện nút “Lấy câu viết sẵn”.
- Chỉ chuyển động bằng `transform` và `opacity`. Dừng khi khuất màn hình hoặc khi chuyển sang ứng dụng khác. Cảnh ông đồ tối đa 12 KB sau nén, tải trước khi người dùng cần.
- `prefers-reduced-motion`: cảnh đứng yên, vẫn có dòng chữ. Trình đọc màn hình nghe được trạng thái, không bị đọc lặp liên tục.
- “Nhà đang có tang”: không cánh hoa rơi, không lì xì, chỉ nét mực chậm và nền trầm.
- Có một trang xem thử mọi hiệu ứng ở môi trường dev để tôi duyệt từng cái, không có trên production.

## 5. Lint, test và CI

**Trên máy**, tách theo thời gian chạy: `check:fast` (typecheck, lint, format), `check:task` (thêm test liên quan), `check:full` (tất cả).

**Test:**
- Unit: giữ 13 test đang có. `src/lib` đạt độ phủ từ 90%.
- API với AI giả lập: JSON hỏng, từ kiêng, sai xưng hô, thơ sai luật, lỗi 429, quá giờ, thiếu key, sai mã mời, bấm hai lần. CI không bao giờ gọi Gemini thật và không cần key.
- Giao diện bằng Playwright trên Chromium và WebKit, cỡ 360, 390 và 1280px: viết lời chúc, đổi vùng, nhà có tang, mở thiệp, cả bốn cách lưu thiệp, Cẩm nang ba mức. Kiểm khả năng tiếp cận bằng axe.
- Test chứng minh ba điều: thơ sai luật không bao giờ hiện với tên thể thơ, tên người nhận không có trong request, key không có trong mã gửi xuống trình duyệt.

**GitHub Actions**, chạy khi mở pull request và khi vào `main`:
1. Cài đặt bằng `npm ci`, có cache, Node 22.
2. Song song: typecheck, lint, format, unit test kèm độ phủ.
3. Build production.
4. Trên bản build: Playwright, Lighthouse CI và ngưỡng dung lượng theo mục 3.
5. Quét lộ key và lỗ hổng trong gói cài đặt.

Yêu cầu thêm: hủy lượt chạy cũ khi có commit mới, quyền của workflow ở mức tối thiểu, ghim phiên bản action, lưu báo cáo khi hỏng, phần chặn merge xong trong khoảng 8 phút. Số đo Lighthouse dao động nên chạy vài lần lấy trung vị. Vercel tự deploy qua kết nối GitHub, không deploy từ CI. Tất cả nằm trong gói miễn phí.

## 6. Dùng bộ skill agent-skills

Dùng skill `planning-and-task-breakdown` để lập plan này. Trong plan, ghi rõ mỗi việc sẽ dùng skill nào. Bảng gợi ý:

| Phần việc | Skill |
|---|---|
| Ngưỡng chất lượng ở mục 3 và 5 | `constraint-driven-development` |
| CI | `ci-cd-and-automation` |
| API lời chúc, đối đáp | `api-and-interface-design`, `security-and-hardening`, `test-driven-development` |
| Giao diện, hiệu ứng chờ | `frontend-ui-engineering`, `accessibility-engineering` |
| Tra cách dùng Next.js, Gemini SDK | `source-driven-development` |
| Chạy thử trên trình duyệt | `browser-testing-with-devtools` |
| Tối ưu tốc độ | `performance-optimization` |
| Từng việc nói chung | `incremental-implementation`, `git-workflow-and-versioning` |
| Ra mắt | `shipping-and-launch` |

Các lệnh `/agent-skills:...` là do tôi gõ. Trong plan, chỉ rõ lúc nào tôi cần gõ lệnh gì, ví dụ `/agent-skills:constraints`, `/agent-skills:build`, `/agent-skills:webperf`, `/agent-skills:review`, `/agent-skills:ship`.

## 7. Plan phải có những gì

`tasks/plan.md`:
1. Tóm tắt kiến trúc và luồng dữ liệu, tối đa một trang.
2. Các quyết định kỹ thuật, mỗi cái kèm lý do và phương án đã loại.
3. Sơ đồ phụ thuộc giữa các việc.
4. Danh sách việc, chia theo giai đoạn, cắt dọc: mỗi việc ra một phần dùng được từ giao diện tới dữ liệu. Mỗi việc ghi: mục tiêu, file đụng tới (khoảng 5 file trở lại), điều kiện xong đo được, lệnh kiểm, phụ thuộc, skill dùng, cỡ S hoặc M. Việc lớn hơn M thì chia tiếp.
5. Điểm dừng sau mỗi giai đoạn để tôi thử trên điện thoại, ghi rõ tôi cần thử gì.
6. Rủi ro và cách xử lý, ít nhất gồm: hạn mức Gemini đêm giao thừa, tải ảnh trong Zalo, tỷ lệ thơ đạt luật, câu chưa duyệt.
7. Phần không làm: đấu trường, vẽ ảnh riêng bằng Cloudflare, đăng nhập, database, analytics.

`tasks/todo.md`: danh sách đánh dấu được, khớp từng việc trong plan.

Thứ tự tôi muốn: nền tảng chất lượng và CI trước, rồi Lời chúc với câu viết sẵn, AI văn xuôi kèm cảnh ông đồ, thơ, thiệp, Cẩm nang, cuối cùng là rà soát và ra mắt. Đề xuất khác thì nêu lý do. Hạn gửi link cho mọi người là 30/1/2027, bản chạy được đầu tiên càng sớm càng tốt.

## 8. Trước khi viết plan

Nếu có điểm nào mà câu trả lời làm đổi hẳn plan, hỏi tôi tối đa 5 câu, mỗi câu kèm phương án bạn nghiêng về. Còn lại tự quyết và ghi vào mục quyết định. Thấy các tài liệu mâu thuẫn nhau thì nêu ra, đừng tự chọn im lặng.

Viết plan bằng tiếng Việt. Xong thì tóm tắt trong khoảng 10 dòng, rồi dừng lại chờ tôi duyệt.
