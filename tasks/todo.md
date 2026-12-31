# Danh sách việc — inkbloom (“Xuân lại lại”), Giai đoạn 1

**Kế hoạch tổng:** [plan.md](plan.md). Nguồn sự thật nghiệp vụ: `docs/KE-HOACH.md`. Yêu cầu kỹ thuật: `docs/YEU-CAU-PLAN.md`. Quyết định: `docs/decisions.md` (tạo ở G1-02).

**Trạng thái:** đã duyệt 2026-12-29. Xong phần code của giai đoạn A (G1-01 đến G1-08). Đang làm giai đoạn B trên nhánh `feat/giai-doan-b`, xong G1-09 đến G1-13, G1-14 tạm hoãn (D-35), đang ở chốt chặn B. Chốt chặn A còn phần thử `/thu-luu` trên máy thật, cần trước G1-29.

**Lệnh chung:** test `npm test` (một file: `npx vitest run <file>`), typecheck `npm run typecheck`, lint `npm run lint`, build `npm run build`, dev `npm run dev`. Từ G1-03 có thêm `check:fast`, `check:task`, `check:full`. Từ G1-06 có `npm run e2e`.

**Mã việc giữ nguyên theo `plan.md`.** Chưa qua chốt chặn của một giai đoạn thì chưa sang giai đoạn sau. Ngoại lệ duy nhất là các việc được kéo sớm ở mục 7.4 của plan: làm trên nhánh riêng, qua chốt chặn mới merge.

**Thứ tự trong file này là thứ tự thực hiện đề nghị** (41 việc, G1-14 đang tạm hoãn). Dễ quên: G1-21 làm trước G1-19; ba việc mới 39, 40, 41 nằm xen giữa các việc cũ; duyệt câu và vẽ nền là việc của bạn, chạy nền từ hôm nay.

**Một việc chỉ coi là xong khi** `npm run check:task` và e2e liên quan đều qua (trước G1-03: test, typecheck, lint, build). `check:full` chạy ở cuối giai đoạn và trong CI.

**Soát code:** `code-reviewer` xem riêng từng việc 12, 15, 18, 19, 24, 29, 30, 33, 37. Các việc khác soát chung ở cuối giai đoạn.

**Skill:** ghi ngay dưới mô tả của từng việc. Việc nào cũng dùng thêm `incremental-implementation` và `git-workflow-and-versioning`, nên không ghi lại. Việc không có lồng Skill thì không cần skill riêng. `constraint-driven-development` và `accessibility-engineering` chỉ có sau khi cập nhật plugin. *Lưu ý*: đọc skill trước khi dùng, nếu không cần dùng đến thì không dùng mà chỉ dùng skill phù hợp.

**Cách gọi ngày Tết:** viết “đêm giao thừa” (5/2/2027). Năm nay tháng Chạp chỉ có 29 ngày, nên không gọi theo số ngày 30, cả trong tài liệu lẫn trong app.

**Quy ước cập nhật file này:**

- Mục gắn nhãn **[TẠM HOÃN]** thuộc tính năng nhà có tang (D-35): giữ để làm sau, không tính khi xét việc hay chốt chặn đã xong.
- Làm xong và đã chạy phần Verification thì tick `[x]`.
- Có điều đáng nhớ thì thêm “Ghi chú thực hiện (ngày)” dưới `Estimated scope`.
- Mục cần bạn thao tác tay mà chưa làm thì để `[ ]` và ghi lý do, **không tick hộ**.
- Chốt chặn chỉ tick khi mọi điều kiện đã được kiểm.

**Chuẩn đối chiếu:** biểu mẫu, bảng xưng hô và Cẩm nang trong `docs/tham-khao/ke-hoach-goc.html`. Khác `KE-HOACH.md` thì theo `KE-HOACH.md`.

**Ràng buộc chung:** các luật trong mục “Luật không được phá” của `CLAUDE.md`. Không sửa câu hay cờ `duyet` trong `src/data`, trừ khi nạp file bạn đưa bằng `npm run kho`. Không commit khi bạn chưa yêu cầu.

---

## Giai đoạn A — Nền tảng chất lượng

## Task G1-01: Đồng bộ dữ liệu và lệnh `kho`

**Description:** Chép phần repo còn thiếu từ `materials/inkbloom.zip`: `kho.mjs`, trường `idDap`, tài liệu tham khảo. Chép có chọn lọc, giữ hai file mẫu và mọi thứ chỉ có trong repo.

**Acceptance criteria:**
- [x] `npm run kho` in được bảng, tổng 36/142 lời chúc và thơ, 10/29 câu hỏi cẩm nang đã duyệt (hoặc số mới hơn nếu bạn vừa duyệt thêm)
- [x] Chữ của mọi câu và cờ `duyet` giống hệt trước khi chép, chỉ thêm `idDap`
- [x] `docs/tham-khao/ke-hoach-goc.html` mở được, tên gói là `inkbloom` trong cả `package.json` và `package-lock.json`

**Verification:**
- [x] Tests pass: `npm test`, 13 test
- [x] Manual check: so `cam-nang.json` cũ và mới sau khi bỏ `idDap` → không khác

**Dependencies:** None

**Files likely touched:**
- `scripts/kho.mjs`, `src/data/cam-nang.json`, `src/lib/kho.ts`
- `package.json`, `package-lock.json`, `docs/tham-khao/*` (chép nguyên)

**Estimated scope:** Medium

**Ghi chú thực hiện (2026-12-29):**

- **Đã kiểm:** `npm run kho` in 36/142 và 10/29. `cam-nang.json` sau khi bỏ `idDap` giống hệt bản cũ, `kho-cau.json` không đổi. 48 mã `idDap`, không trùng. Nạp thử một file duyệt giả trên bản sao: chạy đúng, mã lạ bị bỏ qua. 13 test, typecheck, lint, build sạch.
- **Khác bản zip có chủ đích:** `package-lock.json` chỉ đổi tên gói, không lấy 6 mục `@tailwindcss/oxide-wasm32-wasi/...` mà bản zip có thêm.
- **Lưu ý khi chạy test:** `npm test` báo “Cannot read properties of undefined (reading 'config')” khi terminal mở thư mục bằng `d:` chữ thường (gặp ở Git Bash). Mở bằng `D:` hoặc PowerShell thì qua. Lỗi ở đường dẫn, không ở code.
- **Cho G1-03:** cân nhắc để các lệnh `check:*` tự chạy từ đường dẫn chuẩn, tránh lỗi trên.
- **Cho G1-05:** nếu `npm ci` trên Linux báo thiếu gói trong file khóa, xem lại 6 mục nói trên.

## Task G1-02: Đồng bộ tài liệu, gỡ mã mời mẫu

**Description:** Cho `CLAUDE.md` và `README.md` trỏ về `tasks/`, bỏ `CAC-BUOC.md` đã hết vai trò, ghi các quyết định D-01 đến D-23.

**Skill**: `documentation-and-adrs`

**Acceptance criteria:**
- [x] `CLAUDE.md` có lệnh `kho`, trỏ tới `tasks/plan.md` và `tasks/todo.md`, không còn nhắc `CAC-BUOC.md`
- [x] `env.example` để trống `MA_MOI=`. `.env.local` vẫn bị git chặn
- [x] `docs/decisions.md` có đủ D-01 đến D-23
- [x] `CLAUDE.md` ghi quy định kiểm và soát mới (mục 5 của plan), để phiên sau không chạy `check:full` và `code-reviewer` cho mọi việc

**Verification:**
- [x] Manual check: `git check-ignore .env.local` có kết quả
- [x] Manual check: `git grep -n nhadat` chỉ còn ở tài liệu tham khảo và `tasks/`

**Dependencies:** G1-01

**Files likely touched:**
- `CLAUDE.md`, `README.md`, `env.example`, `docs/decisions.md`
- Xóa `docs/CAC-BUOC.md`

**Estimated scope:** Medium

**Ghi chú thực hiện (2026-12-29):**

- **Đã kiểm:** `.env.local` bị git chặn, `env.example` thì không. `nhadat` chỉ còn ở tài liệu tham khảo và `tasks/`. Mọi đường dẫn nêu trong `README.md` và `CLAUDE.md` đều có thật. 13 test, typecheck, lint, build sạch.
- **File ngoài danh sách:** `src/app/page.tsx`, đổi một chú thích và một dòng chữ vì cả hai còn trỏ tới `CAC-BUOC.md` đã xóa.
- **Khác bản zip có chủ đích:** `README.md` viết lại, vì bản zip hướng dẫn bước lập plan đã xong.
- **Cho G1-18:** `env.example` đã ghi “để trống `MA_MOI` thì app không gọi AI”, code phải làm đúng như vậy.

## Task G1-03: Lệnh kiểm trên máy

**Description:** Tách lệnh kiểm theo thời gian chạy. Thêm Prettier. Lần format đầu tiên tách thành commit riêng để dễ xem diff.


**Acceptance criteria:**
- [x] `check:fast` chạy typecheck, lint, format; `check:task` thêm test liên quan; `check:full` chạy tất cả
- [x] Prettier bỏ qua `src/data`, `docs`, `.claude`, `tasks`, `AGENTS.md`
- [x] `.nvmrc` là 22 và `engines` khớp

**Verification:**
- [x] `npm run check:fast` và `npm run check:full` xanh
- [x] Manual check (đột biến): thêm một biến sai kiểu → `check:fast` đỏ; hoàn tác
- [x] Manual check: commit format không đổi hành vi, 13 test vẫn qua

**Dependencies:** G1-01

**Files likely touched:**
- `package.json`, `.prettierrc.json`, `.prettierignore`, `.nvmrc`

**Estimated scope:** Medium, tách 2 commit: cấu hình, rồi format

**Bạn cần làm trước:** cập nhật plugin agent-skills và gõ `/agent-skills:constraints`.

**Ghi chú thực hiện (2026-12-29):**

- **Đã kiểm:** `check:fast`, `check:task`, `check:full` xanh. Đột biến sai kiểu và test hỏng đều làm lệnh thoát mã 1. Sau format, so mã đã biên dịch của 14 file: chỉ khác dấu nháy quanh hai tên khóa, prompt và bảng `kho` ra giống hệt trước.
- **Cách chạy:** `scripts/kiem.mjs` chạy typecheck, lint, format cùng lúc, và tự sửa lỗi ổ đĩa `d:` nêu ở G1-01.
- **`check:task` chạy mọi unit test**, vì cả bộ chưa tới 1 giây. Thêm tên thì chỉ chạy file test có tên đó; tên không khớp file nào thì chạy hết, để không báo đạt khi chưa kiểm gì.
- **Format:** rộng 160 ký tự để ít đổi code đang có. Bỏ qua thêm mọi file `.md`, `public`, `materials`.
- **`engines` là `22.x`** để Vercel không tự chọn bản mới hơn CI. Máy đang dùng Node 26 nên npm sẽ cảnh báo.
- **File ngoài danh sách:** `scripts/kiem.mjs`, `package-lock.json`, `README.md`, `CLAUDE.md`. npm tự thêm 6 mục `@tailwindcss/oxide-wasm32-wasi/...` vào file khóa.
- **Chưa làm:** `CONSTRAINTS.md`. File này do lệnh `/agent-skills:constraints` tạo, cần bạn cập nhật plugin rồi gõ.
- **Cho G1-04, 06, 07:** thêm độ phủ, e2e, đo tốc độ vào mức `full` của `scripts/kiem.mjs`.

## Task G1-04: Độ phủ `src/lib` từ 90%

**Description:** Bật đo độ phủ và viết test cho nhánh còn thiếu. Không đụng code trong `src/lib` nếu test không lộ lỗi thật.

**Skill**: `test-driven-development`

**Acceptance criteria:**
- [x] `npm run test:phu` in độ phủ, dưới 90% dòng, nhánh hoặc hàm thì báo lỗi
- [x] 13 test cũ giữ nguyên nội dung
- [x] Có test cho `layCauSan` khi `NODE_ENV` là production: không bao giờ trả câu chưa duyệt

**Verification:**
- [x] Tests pass: `npm run test:phu`
- [x] Manual check (đột biến): bỏ lọc `duyet` trong `loc()` → test đỏ; hoàn tác

**Dependencies:** G1-03

**Files likely touched:**
- `vitest.config.mts`, `src/lib/lib.test.ts`, `package.json`

**Estimated scope:** Small

**Ghi chú thực hiện (2026-12-29):**

- **Kết quả:** nhánh từ 80,1% lên 98,7%, hàm từ 86,2% lên 100%, dòng từ 95,9% lên 99,3%. Có 47 test, 13 test cũ giữ nguyên. Test không lộ lỗi nào trong `src/lib` nên không sửa code ở đó.
- **Đã kiểm:** bỏ lọc `duyet` làm 3 test đỏ. Thử 16 đột biến khác nhau, bắt được 15; đột biến còn lại (bỏ dòng xét vần `ưa`) không đổi kết quả của hàm. Chạy thiếu test thì cả bốn ngưỡng 90% đều báo lỗi.
- **Test câu chưa duyệt** dùng câu giả thêm vào kho, nên vẫn có nghĩa khi bạn đã duyệt hết câu thật.
- **Cổng:** độ phủ nằm trong `check:full`, không nằm trong `check:task`. `CONSTRAINTS.md` đã chuyển dòng này sang “Đang chặn”.
- **File ngoài danh sách:** `scripts/kiem.mjs`, `CONSTRAINTS.md`, `README.md`, `CLAUDE.md`, `eslint.config.mjs` (bỏ qua báo cáo trong `coverage/`, nếu không lần kiểm sau sẽ đỏ oan).
- **Cho G1-05:** phần sàn so với `origin/main`, nên CI phải tải đủ lịch sử git (`fetch-depth: 0`). Bạn đã ghi cần hướng dẫn từng bước khóa nhánh `main`.

## Task G1-05: CI nền

**Description:** GitHub Actions chạy khi mở pull request và khi vào `main`. Không deploy từ CI, không cần key Gemini.

**Skill**: `ci-cd-and-automation`

**Acceptance criteria:**
- [x] `npm ci` có cache, Node 22. Typecheck, lint, format và test kèm độ phủ chạy song song, xong mới build
- [x] Hủy lượt cũ khi có commit mới, `permissions: contents: read`, mọi action ghim theo SHA, có thời hạn cho từng job
- [x] Quét lộ key trên lịch sử git và `npm audit` mức cao. Báo cáo được lưu khi hỏng

**Verification:**
- [x] Manual check: mở PR thử → mọi bước xanh
- [x] Manual check (đột biến): đẩy một lỗi kiểu lên nhánh thử → CI đỏ; bỏ nhánh thử
- [x] Manual check: `grep GEMINI .github/workflows/ci.yml` không có kết quả

**Dependencies:** G1-03, G1-04

**Files likely touched:**
- `.github/workflows/ci.yml`, `.github/dependabot.yml`

**Estimated scope:** Small

**Bạn cần làm (hãy hướng dẫn tôi các bước):** bật bảo vệ nhánh `main`, bắt buộc CI xanh mới merge.

**Các bước khóa nhánh `main`** (làm bằng tài khoản chủ repo `DatTruong0108`):

1. Đẩy nhánh và mở pull request `giai-doan-a` vào `main`. Đợi CI chạy xong một lần, vì GitHub chỉ cho chọn mục kiểm đã từng chạy.
2. Trên GitHub vào repo, chọn **Settings** → **Rules** → **Rulesets** → **New ruleset** → **New branch ruleset**.
3. **Ruleset Name**: `Khóa main`. **Enforcement status**: chọn **Active**. Để trống **Bypass list**.
4. **Target branches** → **Add target** → **Include default branch**.
5. Trong **Branch rules**, giữ **Restrict deletions** và **Block force pushes**.
6. Tick **Require a pull request before merging**, để **Required approvals** là 0, vì bạn không tự duyệt được pull request của mình.
7. Tick **Require status checks to pass** → **Add checks** → gõ `CI passed` → chọn mục trong danh sách gợi ý. Tên phải giống hệt tên job, sai một chữ là pull request chờ mãi. Không cần chọn mục nào khác.
8. Bấm **Create**. Thử lại: trong pull request đang có CI đỏ, nút merge phải bị khóa.

**Ghi chú thực hiện (2026-12-29):**

- **Đã kiểm trên máy:** chạy đủ mọi bước trong WSL Ubuntu với Node 22.24 và npm 10.9, tất cả xanh, cộng lại chưa tới 30 giây. Lỗi kiểu làm typecheck và build đỏ. Key đã xóa khỏi code vẫn bị bắt trong lịch sử, báo cáo không chứa giá trị key. `actionlint` sạch.
- **Đã kiểm trên GitHub:** PR #1 xanh cả 7 mục, khoảng 1 phút. PR #2 cố ý sai kiểu: Typecheck đỏ, Build bị bỏ qua, “CI passed” đỏ. Đã đóng PR #2 và xóa nhánh thử.
- **Đã khóa nhánh `main`** với mục bắt buộc `CI passed`. PR #1 đã merge.
- **`npm ci --ignore-scripts`:** gói cài đặt không được tự chạy script trong CI. Build và test không cần script nào.
- **Phiên bản gitleaks và các action** ghi tay trong workflow. Đã bỏ `.github/dependabot.yml` ngày 2026-12-29 (D-29), nên không còn tự nâng.
- **File ngoài danh sách:** `CONSTRAINTS.md` (hai dòng chuyển sang “Đang chặn”), `docs/decisions.md` (D-24, D-25).
- **Cho G1-06, 07:** thêm job mới vào `needs` của `ci-dat`, không cần sửa ruleset.

## Task G1-06: Playwright và axe

**Description:** Dựng khung test giao diện chạy trên bản build production. Trang tạm là đối tượng thử đầu tiên.

**Skill**: `browser-testing-with-devtools`, `accessibility-engineering`

**Acceptance criteria:**
- [x] Chạy trên Chromium và WebKit ở 360, 390 và 1280px
- [x] Có hàm dùng chung: kiểm axe, kiểm không cuộn ngang, chặn mọi request ra ngoài máy
- [x] Trong CI chạy song song theo trình duyệt, hỏng thì lưu trace và ảnh chụp

**Verification:**
- [x] `npm run e2e` xanh trên máy và trong CI
- [x] Manual check (đột biến): thêm một khối rộng 500px → test cuộn ngang đỏ ở 360px; hoàn tác

**Dependencies:** G1-05

**Files likely touched:**
- `playwright.config.ts`, `e2e/trang-chu.spec.ts`, `e2e/ho-tro.ts`, `.github/workflows/ci.yml`, `package.json`

**Estimated scope:** Medium

**Ghi chú thực hiện (2026-12-29):**

- **Đã kiểm:** 24/24 test xanh trên Chromium và WebKit, ba cỡ màn hình, khoảng 20 giây kể cả build. Khối 500px làm test cuộn ngang đỏ ở 360 và 390px. Gọi mạng ngoài, lỗi JavaScript, chữ mờ, ảnh thiếu `alt` đều làm test đỏ trên cả hai trình duyệt.
- **Đã thử đường chạy của CI** trên Linux với Node 22.24: WebKit 12/12 xanh. Chromium trên Linux chưa thử, chờ lần push kế tiếp.
- **Không chạy cả bộ e2e bên trong WSL của máy này:** mạng WSL để chế độ `mirrored`, dò cổng đóng bị treo. `npm run e2e` từ Windows không bị ảnh hưởng.
- **Không gọi Gemini thật:** test ép `GEMINI_API_KEY` và `MA_MOI` về rỗng, kể cả khi máy có `.env.local`.
- **WebKit trên Windows** bị Smart App Control chặn, nên chạy trong WSL (D-27). Đã cài thư viện cho WebKit vào Ubuntu của WSL.
- **File ngoài danh sách:** `scripts/e2e.mjs`, `scripts/kiem.mjs`, `vitest.config.mts` (không chạy nhầm file e2e), các file bỏ qua báo cáo, `CONSTRAINTS.md`, `docs/decisions.md`, `README.md`, `CLAUDE.md`.
- **Cách push từ nay:** commit ở máy, push một lần khi hết giai đoạn A.
- **Cho các việc giao diện:** import `test`, `expect` từ `e2e/ho-tro.ts`. Test có gọi AI thì chặn `/api/loi-chuc` bằng `page.route`.

## Task G1-07: Ngưỡng tốc độ và dung lượng

**Description:** Biến bảng ngưỡng ở mục 3 `YEU-CAU-PLAN.md` thành cửa chặn. Cách đo JavaScript: gzip từng file script trong HTML trang chủ, bỏ file `nomodule`. Mốc hiện tại 140,1 KB.

**Skill**: `constraint-driven-development`, `performance-optimization`

**Acceptance criteria:**
- [x] CI đỏ khi: Performance, Accessibility hoặc Best Practices dưới 95; LCP trên 2,0 giây; CLS trên 0,05; TBT trên 150 ms; JavaScript trên 175 KB
- [x] Lighthouse chạy 3 lần cấu hình mobile, lấy trung vị, lưu báo cáo
- [x] Phần chặn merge xong trong khoảng 8 phút

**Verification:**
- [x] `npm run do:js` và `npm run do:lighthouse` in số đo và kết luận
- [x] Manual check (đột biến): đặt ngưỡng JavaScript 100 KB → lệnh báo lỗi; hoàn tác
- [x] Ghi số đo trên máy của GitHub. Ngưỡng nào không đạt thì báo bạn, không tự hạ

**Dependencies:** G1-06

**Files likely touched:**
- `lighthouserc.json`, `scripts/do-js.mjs`, `.github/workflows/ci.yml`, `package.json`

**Estimated scope:** Medium

**Ghi chú thực hiện (2026-12-29):**

- **Số đo trên máy này, trang tạm:** JavaScript 140,1 KB. Lighthouse 100/100/100, LCP 758 ms, CLS 0,004, TBT 40 ms. Lighthouse cũng thấy đúng 6 file script, khớp với `do:js`.
- **Đã kiểm:** hạ ngưỡng JavaScript xuống 100 KB thì lệnh báo hỏng. Đặt ngưỡng LCP giữa lần tốt nhất và trung vị thì cổng đỏ, chứng tỏ chấm đúng trung vị; mặc định của LHCI với cùng ngưỡng đó lại xanh.
- **Trên máy của GitHub (PR #6):** trung vị Performance 100, LCP 763 ms, CLS 0, TBT 89 ms, JavaScript 140,1 KB. Một trong ba lần đo ra Performance 92 và TBT 347 ms, nên lấy trung vị là cần thiết. Cả lượt CI mất 2 phút 33 giây.
- **`do:lighthouse` chạy `scripts/do-lighthouse.mjs`**, vì LHCI không in số nào khi đạt.
- **`check:full` giờ mất khoảng 40 giây**, phần lớn là 3 lần đo Lighthouse.
- **File ngoài danh sách:** `scripts/do-lighthouse.mjs`, `scripts/kiem.mjs`, các file bỏ qua báo cáo, `CONSTRAINTS.md`, `README.md`, `CLAUDE.md`.
- **Cho G1-09, 27, 32:** thêm trang mới vào `TRANG` trong `scripts/do-js.mjs` và `url` trong `lighthouserc.json`.

## Task G1-08: Đưa lên Vercel

**Description:** Chuẩn bị cấu hình để Vercel tự deploy qua kết nối GitHub. Làm sớm để thử lưu ảnh trong Zalo bằng route thiệp đã có.

**Skill**: `shipping-and-launch`, `security-and-hardening`

**Acceptance criteria:**
- [x] `vercel.json` đặt vùng `sin1`, hàm chạy đúng vùng đó
- [x] Trang có `noindex`, header chặn nhúng khung, đoán kiểu file, và không gửi `?m=` sang trang khác (`Referrer-Policy`). Không dùng `robots.txt` để chặn
- [x] Link chính mở được không cần đăng nhập, thiệp mẫu vẽ đúng dấu tiếng Việt

**Verification:**
- [x] Manual check: `curl -I <link>` thấy header, `x-vercel-id` có `sin1` ở route thiệp
- [x] Build succeeds: `npm run build` và bản build trên Vercel

**Dependencies:** G1-05

**Files likely touched:**
- `vercel.json`, `next.config.ts`, `src/app/layout.tsx`

**Estimated scope:** Medium

**Bạn cần làm:** nối repo với Vercel (đã xong 2026-12-29), tự điền 4 biến môi trường trên Vercel, đặt một mã mời mới.

**Ghi chú thực hiện (2026-12-29):**

- **Link chính:** https://inkbloom-tora.vercel.app. Mở được không cần đăng nhập, thiệp mẫu đúng dấu tiếng Việt, `?tai=1` có lệnh tải về.
- **Đổi domain ngày 2026-12-29** sang địa chỉ trên. Các lần kiểm trên link thật ghi ở đây làm với domain cũ.
- **Trước khi sửa:** hàm chạy ở `iad1` (Mỹ), chưa có `noindex` và header bảo vệ.
- **Đã kiểm trên máy:** 18 test header, `noindex`, mã mời xanh trên cả hai trình duyệt. Đổi `Referrer-Policy` thành `unsafe-url` thì test mã mời đỏ.
- **Đã kiểm trên link thật sau khi merge (2026-12-29):** trang chủ và ảnh thiệp có đủ header, `x-vercel-id` của route thiệp có `sin1`.
- **`noindex` có cả thẻ và header**, vì ảnh thiệp là PNG, không chứa thẻ được.
- **Trên Vercel hiện Node 22.x kèm dấu cảnh báo:** đúng ý, `engines` trong `package.json` ghi đè mặc định 26.x.
- **Link xem thử của pull request cần đăng nhập Vercel** (Standard Protection). Thử trên điện thoại thì dùng link chính.

### Chốt chặn A — Nền tảng

- [x] CI xanh trên `main`, nhánh `main` đã khóa
- [x] Bạn thử thiệp mẫu trong Zalo trên iPhone: nhấn giữ lưu ảnh, mở link `?tai=1` → ghi cách nào được
  - iPhone 17 Pro Max, iOS 27.2.1 (2026-12-29): trong Zalo nhấn giữ **không được**, tải thẳng **không được**. Mở bằng Safari rồi lưu **được**.
- [x] Bạn mở `/thu-luu` trong Zalo trên iPhone, thử đủ 6 cách, bấm xác nhận dưới từng cách, rồi gửi lại phần “Chép kết quả”
- [ ] Bạn thử tương tự trên Android (chưa có máy, thử sau, không chặn giai đoạn B)
- [x] Bạn chạy `npm run kiem-tra-key`: cả hai model chạy được. Ghi hạn mức mỗi ngày và mỗi phút xem trong AI Studio
  - Xem ngày 2026-12-29, gói miễn phí: Gemini 3.5 Flash Lite và 3.1 Flash Lite, **mỗi model** 15 lượt/phút, 250.000 token/phút, 500 lượt/ngày. Các model Flash khác chỉ 20 lượt/ngày, nên chỉ làm dự phòng cho thơ (D-41, D-42).
- [x] Không test nào bị `skip`, `npm run check:full` xanh
- [x] Đã review cả nhánh, không còn lỗi chặn

---

## Giai đoạn B — Lời chúc với câu viết sẵn

> **Cách làm chung:** mỗi việc có test Playwright ở cả ba cỡ màn hình, kiểm axe, và chạy lại `npm run do:js`.

## Task G1-09: Khung app và font

**Description:** Thay trang tạm bằng khung thật có hai tab. Chuyển font sang `next/font/local`, đọc tài liệu font đi kèm Next trước khi làm.

**Skill**: `frontend-ui-engineering`, `ui-ux-pro-max`

**Acceptance criteria:**
- [x] Tab nằm dưới cùng trên điện thoại, trên đầu trang ở máy tính, cao ít nhất 44px, chừa vùng an toàn của iPhone
- [x] Tắt JavaScript vẫn thấy tiêu đề và tab (phần biểu mẫu chuyển sang G1-10, chủ dự án duyệt 2026-12-29)
- [x] Chỉ tải Be Vietnam Pro 400, 700 và Phudu 800. CLS tối đa 0,05
- [x] Bộ `vietnamese` và `latin` là hai họ font, khai `unicode-range` bằng `declarations`. Bộ `vietnamese` đặt `adjustFontFallback: false`

**Verification:**
- [x] Tests pass: `npm run e2e -- khung`, có ca tắt JavaScript
- [x] Tests pass: chữ không dấu (“Xuan”) và có dấu (“Xuân lại lại, đỏ”) cùng ra Be Vietnam Pro, kiểm bằng font trình duyệt thật sự dùng để vẽ, không chỉ đọc `font-family`
- [x] Manual check (đột biến): bỏ `adjustFontFallback: false` → test font đỏ; hoàn tác
- [x] Manual check: thẻ Network chỉ có các file font đã chọn, dấu tiếng Việt không lẫn font

**Dependencies:** G1-03

**Files likely touched:**
- `src/app/layout.tsx`, `src/app/font.ts`, `src/app/components/ThanhTab.tsx`, `src/app/(khung)/`, `src/app/globals.css`
- Test: `e2e/khung.spec.ts`

**Estimated scope:** Medium

**Ghi chú thực hiện (2026-12-29):**

- **Hai tab nằm trong nhóm `src/app/(khung)/`** (D-30). Trang thiệp và `/thu-luu` nằm ngoài nên không có thanh tab.
- **Tựa trang ngắt dòng cố định, cỡ 30px trên điện thoại.** Trước đó máy không có Arial thì tựa xuống dòng khác đi khi font về, trang nhảy 45px. Thêm trang mới thì dùng `DauTrang`.
- **Đột biến:** bỏ `adjustFontFallback: false` thì cả 6 test font đỏ. Font được kiểm bằng test đọc các request, thay cho xem tay thẻ Network.
- **WebKit không cho biết font thật và không đo `layout-shift`**, nên ở đó so bề rộng chữ và vị trí đoạn đầu trang.
- **Link “Xem thiệp chạy thử” đã bỏ** cùng trang tạm. Test dùng `LINK_THIEP_MAU` trong `e2e/ho-tro.ts`.
- **JavaScript:** 138,4 KB ở cả hai trang.

## Task G1-10: Chọn vùng, người nhận, xưng hô

**Description:** Phần đầu biểu mẫu, dùng `NGUOI_NHAN` và `macDinh` có sẵn. Dữ liệu nhớ trên máy phải kiểm lại khi đọc, vì có thể cũ hoặc hỏng.

**Skill**: `frontend-ui-engineering`

**Acceptance criteria:**
- [x] Mặc định miền Nam. Đổi vùng hoặc người nhận thì “Tôi xưng” và “Gọi là” đổi theo, sửa tay được, tối đa 30 ký tự
- [x] Tải lại trang vẫn còn lựa chọn, không nhấp nháy giá trị cũ. Dữ liệu hỏng thì về mặc định
- [x] Có dòng xem trước, ví dụ “Con chúc cô Ba năm mới bình an!”
- [x] Tắt JavaScript vẫn thấy biểu mẫu, thêm ca vào `e2e/khung.spec.ts` (chuyển từ G1-09)

**Verification:**
- [x] Tests pass: `npm run e2e -- bieu-mau`, có ca `localStorage` bị chặn và bị hỏng
- [x] Manual check: chọn “Chị của ba” ở Bắc, Trung, Nam → bác, o, cô

**Dependencies:** G1-09

**Files likely touched:**
- `src/app/(khung)/page.tsx`, `src/app/features/loi-chuc/BieuMau.tsx`, `ChonNguoi.tsx`, `use-lua-chon.ts`, `src/lib/lua-chon.ts`
- `e2e/bieu-mau.spec.ts`, `src/lib/lib.test.ts`

**Estimated scope:** Medium

**Ghi chú thực hiện (2026-12-29):**

- **Đổi vùng hoặc người nhận thì luôn điền lại theo bảng**, kể cả ô đã sửa tay. App chỉ nhớ lựa chọn cuối cùng (chủ dự án duyệt).
- **Rời ô mà bỏ trống thì điền lại mặc định**, nên lời chúc không bao giờ thiếu xưng hô.
- **Chống nhấp nháy:** script nhỏ đầu biểu mẫu giấu các ô khi máy đã nhớ lựa chọn, nạp xong thì hiện, chậm nhất 3 giây. Bỏ dòng giấu thì test đỏ. G1-11 thêm ô mới vào trong thẻ `form` là được giấu cùng.
- **“Chị của ba” ở ba vùng** được kiểm bằng test thay cho xem tay.
- **Khóa trên máy:** `lua-chon`. JavaScript trang chủ 140,9 KB.

## Task G1-11: Kể chuyện, giọng, thể

**Description:** Hoàn tất biểu mẫu. Ô tên người nhận tách riêng và ghi rõ chỉ nằm trên máy.

**Skill**: `frontend-ui-engineering`, `accessibility-engineering`

**Acceptance criteria:**
- [x] Đếm bằng `demTu`. Dưới 10 từ nút “Viết lời chúc” chưa bấm được và nói còn thiếu mấy từ. Tối đa 600 ký tự
- [x] Bốn câu mồi đúng xưng hô, bấm là thêm vào ô và đưa con trỏ về cuối
- [x] Dưới ô có dòng “Đừng ghi tên thật, số điện thoại hay chuyện quá riêng”. Ô nhập chữ 16px

**Verification:**
- [x] Tests pass: `npm run e2e -- bieu-mau`, có ca 9 từ, 10 từ, 601 ký tự
- [x] Manual check: gõ tiếng Việt có dấu bằng bàn phím điện thoại không bị nhảy chữ

**Dependencies:** G1-10

**Files likely touched:**
- `src/app/features/loi-chuc/KeChuyen.tsx`, `ChonGiong.tsx`, `BieuMau.tsx`, `use-lua-chon.ts`, `NhomNut.tsx`, `src/lib/lua-chon.ts`
- `e2e/bieu-mau.spec.ts`

**Estimated scope:** Medium

**Ghi chú thực hiện (2026-12-29):**

- **Giọng và thể nhớ lâu dài, chuyện và tên chỉ nhớ trong phiên** (`sessionStorage`, khóa `chuyen-dang-ke`). Đổi người nhận thì xóa tên, giữ chuyện (chủ dự án duyệt).
- **Những gì gõ hoặc chọn trước khi JavaScript tải xong được nhận lại** bằng `nhanBieuMau`, gồm cả vùng, người nhận, xưng hô, giọng và thể (phần chọn sửa ở chốt chặn B).
- **Mặc định:** ấm áp, văn xuôi. Từ trong câu mồi cũng được đếm vào 10 từ.
- **Nút “Viết lời chúc” chưa làm gì** cho tới G1-12. **Ô tên** chưa có tác dụng cho tới G1-19, vì câu viết sẵn không dùng `{ten}`.
- **JavaScript trang chủ:** 142,6 KB.
- **Mọi ô trong biểu mẫu không dùng `value` hay `checked` của React** (sửa ở nhánh `fix/giai-doan-b`). CI trên `main` đỏ một lần, nhiều khả năng do câu lấy sẵn về đúng lúc chữ vừa vào ô, React vẽ lại bằng state cũ và xóa chữ. Ép đúng thời điểm thì lần nào cũng lỗi, còn chạy tự nhiên khoảng 1.900 lượt không gặp. Nếu CI còn đỏ y hệt thì xem Playwright có đưa được chữ vào ô không. Ô chữ mới thì dùng `OChu`, nút chọn dùng `NhomNut`. Test “trang vẽ lại đúng lúc” trong `e2e/loi-chuc.spec.ts` ép đúng thời điểm đó.

## Task G1-12: Nhận 3 câu viết sẵn

**Description:** Luồng trọn vẹn đầu tiên. Server bọc `layCauSan`: lấy 20 câu, ưu tiên đúng giọng, trả tối đa 9 mẫu còn mã `{t}` `{g}`. Trình duyệt bỏ thơ ghi cứng cách gọi không khớp, gọi `dien()` rồi lấy 3.

**Skill**: `api-and-interface-design`, `test-driven-development`

**Acceptance criteria:**
- [x] Bấm nút ra 3 thẻ khác nhau, đúng xưng hô và từ vùng miền, có nút Sao chép. Bấm lại ra câu khác nếu còn
- [x] Gọi sếp là “chị” thì không bao giờ ra bài “Chúc anh chân bước…”. Vùng Bắc không ra bài có “ba má”
- [x] API trả mẫu chưa thay, đặt `Cache-Control: no-store`, không nhận xưng hô. Sửa xưng hô sau khi đã lấy sẵn thì thẻ vẫn đúng
- [x] Đổi người nhận, giọng, thể thì lấy lại. Phản hồi cũ về muộn bị bỏ
- [ ] [TẠM HOÃN] Phần công tắc tang kiểm ở G1-14
- [x] Câu được lấy sẵn khi chọn xong người nhận, tắt mạng rồi bấm vẫn ra 3 thẻ. Thơ thiếu thì bù văn xuôi và ghi rõ

**Verification:**
- [x] Tests pass: `npm run check:task -- cau-san`, quét mọi nhóm, vùng và thể
- [x] Tests pass: `npm run e2e -- loi-chuc`, có ca tắt mạng, ca sửa “anh” thành “chị” sau khi lấy sẵn, và ca trình duyệt chặn bộ nhớ tạm
- [x] Manual check: phản hồi của production không có câu `duyet: false`

**Dependencies:** G1-11

**Files likely touched:**
- `src/lib/chon-cau-san.ts`, `src/app/api/cau-san/route.ts`, `src/app/features/loi-chuc/KetQua.tsx`, `TheLoiChuc.tsx`, `use-cau-san.ts`, `src/lib/mau-san.ts`
- `src/lib/chon-cau-san.test.ts`, `e2e/loi-chuc.spec.ts`

**Estimated scope:** Medium

**Ghi chú thực hiện (2026-12-29):**

- **`chon-cau-san.ts` chạy ở trình duyệt nên không import `kho.ts`**, để kho câu không lọt vào JavaScript. Phần server nằm ở `mau-san.ts`.
- **Lấy hết câu của nhóm rồi mới xếp theo giọng**, thay cho 20 câu ngẫu nhiên: cắt trước thì câu đúng giọng có thể bị loại oan.
- **Thơ chỉ dùng khi mọi tiếng xưng hô trong bài khớp hẳn hai ô đang điền.** Bài có “em” luôn bị bỏ vì không biết chỉ ai.
- **Bạn thân** (D-31): thiếu giọng thì bù câu dí dỏm, không mượn câu trang trọng.
- **Sửa xưng hô hoặc vùng thì thẻ đang hiện đổi theo.** Đổi người nhận, giọng hoặc thể thì ẩn thẻ, bấm lại mới ra.
- **Production mới có câu cho sếp, đồng nghiệp, bạn thân.** Người khác báo “Chưa có câu viết sẵn”, G1-13 đổi thành “Sắp có”. Chưa bài thơ nào được duyệt nên chọn thơ luôn ra văn xuôi.
- **`code-reviewer` đã soát riêng:** không có lỗi phải sửa, 5 điểm nên sửa đã sửa hết.
- **Khi duyệt thơ:** lb02 và lb12 có chữ “vô” cứng trong câu, vẫn ra ở vùng Bắc.

## Task G1-13: Chốt chặn câu chưa duyệt

**Description:** Ngưỡng đã chốt: 3 câu đã duyệt, tính cả câu mượn. Bạn duyệt 20 câu trước chốt chặn B, việc này vẫn cần cho lúc chưa nạp và cho kho sau này. Nhóm khác tự mở khi bạn nạp thêm câu, không phải sửa code.

**Skill**: `test-driven-development`

**Acceptance criteria:**
- [x] `npm run build` in cảnh báo rõ từng nhóm và thể dưới 3 câu đã duyệt, vẫn build tiếp. `--chat` thì dừng với mã lỗi khi còn nhóm văn xuôi nào chưa đủ
- [x] Nhóm chưa đủ câu hiện “Sắp có” và không chọn được. Lựa chọn cũ trên máy trỏ vào nhóm đó thì về nhóm đầu tiên dùng được
- [x] Duyệt đủ nhóm “Dùng cho ai cũng được” thì các nhóm mượn được đều mở
- [x] [TẠM HOÃN] Nhà có tang không bao giờ mượn

**Verification:**
- [x] Tests pass: `npm run check:task -- kho`, có kho giả đủ và thiếu
- [x] Manual check: `npm run kho -- --chan` khớp bảng của `npm run kho`

**Dependencies:** G1-01, G1-12

**Files likely touched:**
- `scripts/kho.mjs`, `package.json`, `src/lib/kho.ts`, `src/app/features/loi-chuc/ChonNguoi.tsx`, `BieuMauThu.tsx`, `src/lib/dem-cau.ts`, `dem-cau.test.ts`, `src/data/kho-cau.json`, `e2e/sap-co.spec.ts`

**Estimated scope:** Medium

**Ghi chú thực hiện (2026-12-29):**

- **Đã nạp câu chủ dự án duyệt trên trang duyệt:** 11 câu “Dùng cho ai cũng được”, 5 câu “Nhà có tang”. Bốn câu bị bỏ (ch12, tg03, tg05, tg07) đã xóa khỏi kho. Mọi nhóm văn xuôi đủ câu, `--chan --chat` qua. Chưa bài thơ nào được duyệt.
- **Luật mượn câu và ngưỡng nằm ở `src/lib/dem-cau.ts`**, app và `scripts/kho.mjs` dùng chung. Node chạy thẳng file này nên không dùng `@/` trong đó. Đã chạy thử trên Node 22.
- **Nhóm mở được tính lúc build.** Nạp câu xong phải deploy lại.
- **Lựa chọn cũ trỏ vào nhóm khóa** thì chỉ đổi lúc hiện, không ghi đè lên máy.
- **Bảng thử khi chạy dev** (`BieuMauThu.tsx`): chỉ dùng câu đã duyệt, khóa nhóm, giả lập mạng chậm, lỗi, không có câu. Không có trong bản production, có test kiểm.
- **`e2e/sap-co.spec.ts` sửa danh sách nhóm trong HTML tải về**, nên không phụ thuộc hôm nay đã duyệt nhóm nào.

## Task G1-14: Nhà có tang — TẠM HOÃN

> **TẠM HOÃN từ 2026-12-29 (D-35).** Chưa viết code. Tính năng bị ẩn bằng cờ `NHA_CO_TANG` trong `src/lib/tinh-nang.ts`. Nội dung dưới đây giữ nguyên để làm sau, không việc nào chờ việc này.

**Description:** Công tắc riêng, đổi cả lời lẫn không khí trang. Khi nhóm tang chưa đủ 3 câu thì công tắc hiện “Sắp có”.

**Skill**: `frontend-ui-engineering`

**Acceptance criteria:**
- [ ] Bật lên: nền trầm, không đỏ rực, không hoa rơi. Ẩn thể thơ và giọng, đổi chữ nút thành “Viết lời hỏi thăm”
- [ ] Chỉ ra câu nhóm tang, không mượn câu vui
- [ ] Tắt đi thì trả lại giọng và thể đã chọn trước đó
- [ ] Bật hoặc tắt thì ẩn thẻ cũ và lấy lại câu (chuyển từ G1-12). `useCauSan` đã tách dữ liệu theo nhóm, chỉ cần truyền nhóm `tg`

**Verification:**
- [ ] Tests pass: `npm run e2e -- nha-co-tang`, có ca bật và ca “Sắp có”
- [ ] Manual check: độ tương phản chữ trên nền trầm đạt ở cả sáng và tối

**Dependencies:** G1-13

**Files likely touched:**
- `src/app/features/loi-chuc/CongTacTang.tsx`, `BieuMau.tsx`, `src/app/globals.css`, `e2e/nha-co-tang.spec.ts`

**Estimated scope:** Medium

### Chốt chặn B — Bản chạy được đầu tiên

- [x] Bạn mở link trong Zalo, viết cho sếp, đồng nghiệp, bạn thân, sao chép và dán thử
- [x] Bạn đổi vùng, sửa xưng hô, tải lại trang, xem chế độ tối
- [x] Bạn đã duyệt các câu “Dùng cho ai cũng được”, đã nạp bằng `npm run kho`. `npm run kho -- --chan` báo mọi nhóm văn xuôi đủ câu
- [x] [TẠM HOÃN] Bạn đã duyệt các câu “Nhà có tang”, đã nạp bằng `npm run kho`
- [ ] [TẠM HOÃN] Bạn bật công tắc nhà có tang, đọc cả 3 lời hỏi thăm
- [x] Nhóm nào còn thiếu thì hiện “Sắp có”, không có màn hình trống
- [x] Không test nào bị `skip`, `npm run check:full` xanh, JavaScript dưới 175 KB
- [x] Đã review cả nhánh, không còn lỗi chặn
  - Soát hai lượt (2026-12-29). Lỗi chặn duy nhất và các điểm nên sửa đã sửa hết. Lần sửa cuối trong `nhanBieuMau` chỉ kiểm bằng unit test và e2e, chưa soát lại.

---

## Giai đoạn C — AI văn xuôi và cảnh ông đồ

> **Cách làm chung:** test không bao giờ gọi Gemini thật. Script gọi thật do bạn chạy trên máy có `.env.local`.

## Task G1-15: Lớp gọi Gemini

**Description:** Một file duy nhất được phép dùng `@google/genai`. Nhận prompt và dạng JSON, trả chữ dần. Mỗi lượt gọi tự chọn JSON Schema, mức suy nghĩ cho từng model và thời hạn (D-33, D-36, D-37). Chỉ có stream, việc nào cần cả câu trả lời thì gom chữ lại. SDK mặc định không tự thử lại; vẫn ghi rõ `attempts: 1`, vì truyền `retryOptions` mà thiếu trường này thì thành 5 lần. File mở đầu bằng `import "server-only"`.

**Skill**: `source-driven-development`, `test-driven-development`

**Acceptance criteria:**
- [x] Model chính lỗi, 429 hoặc quá hạn thì sang dự phòng. Cả hai hỏng thì báo lỗi có kiểu rõ ràng
- [x] Key sai hoặc bị từ chối quyền thì không gọi dự phòng, log có mã riêng `KEY_BI_TU_CHOI`
- [x] `GEMINI_MODEL` trống thì báo `THIEU_MODEL`. `GEMINI_MODEL_DU_PHONG` trống hoặc trùng model chính thì coi như không có dự phòng
- [x] Người dùng rời trang thì lượt gọi bị hủy và không gọi model dự phòng
- [x] Dạng JSON truyền qua `responseJsonSchema`, kèm `responseMimeType: "application/json"`. Mức suy nghĩ truyền qua `thinkingConfig.thinkingLevel`, giá trị lấy từ enum `ThinkingLevel` của SDK. Văn xuôi không gửi `thinkingConfig`, để model dùng mức mặc định
- [x] Mức suy nghĩ đặt riêng cho model chính và dự phòng. Có bảng ghi model nào nhận mức nào, `gemini-3.1-flash-lite` không có trong bảng. Model không nhận mức đó, hoặc không có trong bảng, thì bỏ `thinkingConfig` và vẫn gọi bình thường. Không gọi thử rồi chờ lỗi 400, vì mất một lượt
- [x] Không đặt giới hạn token ra quá thấp: phần suy nghĩ cũng tính vào đó, chạm trần thì JSON bị cắt
- [x] Thiếu key không làm sập server. Log và `LoiGoiAi` chỉ có mã lỗi, tên model, số ms và mã HTTP. Không giữ lỗi gốc của SDK, không có chuyện, chữ AI hay key

**Verification:**
- [x] Tests pass: `npm run check:task -- goi-ai` — 429, 500, quá giờ, hủy, thiếu key
- [x] Tests pass: máy chủ giả luôn trả 429 nhận đúng 1 request cho mỗi model
- [x] Tests pass: in toàn bộ lỗi ra chuỗi, kể cả stack, không thấy chữ AI, prompt hay key
- [x] Tests pass: đọc request máy chủ giả nhận được từ cả hai model. Văn xuôi không có mức suy nghĩ, thơ có đúng mức, model dự phòng không hỗ trợ thì không có và chỉ tốn 1 request
- [x] Manual check (đột biến): bỏ `attempts`, chỉ để `retryOptions` → test đếm đỏ; hoàn tác
- [x] Manual check: import file này từ component trình duyệt → build báo lỗi; hoàn tác

**Dependencies:** G1-03

**Files likely touched:**
- `src/app/server/goi-ai.ts`, `src/app/server/goi-ai.test.ts`
- `vitest.config.mts`: alias `server-only` tới `node_modules/next/dist/compiled/server-only/empty.js`, vì Vitest không tìm thấy gói này còn Next thì tự hiểu

**Estimated scope:** Medium

**Ghi chú thực hiện (2026-12-29):**
- **Nơi gọi phải xử lý sự kiện `bat-dau`:** gặp nó thì xóa phần JSON đang đọc dở, giữ các bản đã đạt. Đếm nó để biết số lượt gọi đã dùng.
- **Đột biến:** bỏ `attempts` thì 9 test đỏ. Import từ `ThanhTab.tsx` thì build báo “'server-only' cannot be imported from a Client Component module”. Đã hoàn tác cả hai.
- **Chạy một file test thì dùng `npm run check:task -- <tên>`.** `npx vitest run` hỏng khi terminal mở bằng `d:` chữ thường.
- **Chưa gọi Gemini thật qua lớp này.** Lần đầu là lúc bạn chạy `npm run thu-tho` ở G1-16.

**Làm thêm: nhiều model trên một key (2026-12-29, D-38 đến D-42).** Thay cho các tiêu chí về model chính và dự phòng ở trên.
- [x] `goiAi` nhận `nhom` là danh sách nhóm theo thứ tự chạy, đọc `GEMINI_MODEL_NHANH` và `GEMINI_MODEL_MANH`. Các nhóm được chọn đều trống thì báo `THIEU_MODEL`
- [x] 429 thì sang model kế và nghỉ 1 phút, bị lại thì 15 phút, trừ khi vẫn có lượt khác chạy được. Mọi model đang nghỉ thì báo `HET_LUOT`, không gửi request
- [x] Đổi model vì chậm tối đa một lần. Key bị từ chối, người dùng rời trang hoặc hết hạn tổng thì dừng hẳn
- [x] Tests pass: `npm run check:task -- goi-ai`
- [x] Bạn chạy `npm run kiem-tra-key` với key dành cho Vercel: 3/7 model chạy được, chi tiết ở D-41
- [ ] Bạn chạy lại vào giờ khác (tốn 6 lượt), model mạnh nào vẫn treo thì bỏ khỏi danh sách
- [ ] Trên Vercel: điền key riêng cho người dùng thật và hai biến mới

- **Nơi gọi đếm lượt thơ:** số `bat-dau` trừ số `het-luot`.
- **Muốn đo riêng một model:** truyền `chiModel`, thay cho `duPhong: false`.

## Task G1-41: Vòng sửa thơ

**Description:** Hàm thuần nhận sẵn cách gọi AI, để G1-16 đo và G1-24 chạy thật dùng chung một code. Chọn cách **ghép câu** (D-32): AI đưa nhiều phương án cho từng câu sai, code thử các cách ghép rồi chấm lại cả bài. Chép `khung-van.ts`, `ghep-cau.ts`, `tho-ai.test.ts` từ `materials/inkbloom-tho.zip` vào `src/lib`, sửa các chỗ hở nêu dưới đây, rồi viết `vong-tho.ts`.

**Skill**: `test-driven-development`

**Acceptance criteria:**

*Vòng sửa*
- [x] Lượt đầu xin 6 bài. Mỗi vòng sửa đúng 1 lượt gọi, tối đa 2 vòng. Cả lần bấm tối đa 3 lượt, tính cả lượt gọi model kế tiếp. Lượt bị 429 không tính (D-39). Gặp `bat-dau` vượt mức thì dừng đọc ngay, lúc đó request chưa gửi
- [x] Mỗi vòng gửi tối đa 3 bài ít lỗi nhất, xin 6 phương án cho mỗi câu sai. Đủ 3 bài đạt thì dừng ngay, không gọi thêm
- [x] `ghepCau` chấm cả bài bằng luật thơ lẫn `kiemLoiChuc`, ưu tiên giữ nhiều câu gốc nhất. Không cách ghép nào đạt thì bài đó vẫn là hỏng
- [x] Vòng 2 chọn lại 3 bài ít lỗi nhất trong các bài còn hỏng. Bài đã sửa ở vòng 1 thì dùng cả phương án cũ lẫn mới, nên nâng mức cắt trong `ghepCau` từ 8 lên 12 phương án mỗi câu
- [x] Lượt đầu nhận được cả prompt thường lẫn khung vần, và mức suy nghĩ, để G1-16 so ba cách. Prompt thường cần dạng JSON riêng không có `van`

*Prompt và dữ liệu trả về*
- [x] Prompt xin phương án gộp được 3 bài trong một lượt, kèm luật thơ, cặp xưng hô và từ kiêng. `promptPhuongAn` trong zip chỉ nhận 1 bài và chưa có các phần này
- [x] JSON trả về ghi rõ số bài và số câu. Ghép theo số đó, không theo thứ tự. AI trả thiếu, thừa, đảo thứ tự hoặc số lạ đều không làm nhầm bài. Prompt đếm từ 1, `ghepCau` đếm từ 0
- [x] `promptLoiChuc` đổi “Viết 4 bài thơ” thành 6, và bỏ “Mỗi câu thơ một dòng” vì mỗi câu là một phần tử JSON. Phần văn xuôi không đổi
- [x] Xóa `promptSuaTho`, vì ghép câu đã thay (chủ dự án duyệt 2026-12-29). Test của nó trong `lib.test.ts` chuyển thành test cho prompt xin phương án: có câu gốc, từng lỗi, đúng luật của thể. Không bớt `expect` trong file, vì `CONSTRAINTS.md` cấm và `check:fast` sẽ báo. Sửa dòng nhắc “prompt sửa thơ” trong `CLAUDE.md` và ghi thêm các file mới

*Chỗ hở của code mẫu, đã chạy thử ngày 2026-12-29*
- [x] Tứ tuyệt sai vần ở câu 4 thì xin phương án cho câu 2 và 4. `cauCanSua` hiện trả câu 3 và 4, trong khi câu 4 vần với câu 2
- [x] Bài có câu sai số tiếng thì xin phương án cho cả 4 câu và xếp sau các bài khác. `tuTuyet` dừng ở lỗi số tiếng, `lucBat` bỏ qua câu đó, nên lỗi còn lại bị che và bài trông ít lỗi hơn thật
- [x] Bài đúng luật thơ nhưng dính `kiemLoiChuc` thì chấm từng câu để tìm câu có lỗi. Không tìm ra câu nào thì xin cả 4. `cauCanSua` hiện trả danh sách rỗng
- [x] Bài không đủ đúng 4 câu, hoặc một câu có xuống dòng, thì loại trước khi sửa. `lucBat` chấp nhận cả bài 2 câu và 6 câu
- [x] Phương án có xuống dòng bị loại, nếu không bài ghép thành 6 câu vẫn lọt luật lục bát
- [x] Thơ không dùng mã `{ten}`, vòng sửa chỉ gọi nhóm nhanh, `MEDIUM` chỉ gửi cho hai model Lite (D-43)

**Verification:**
- [x] Tests pass: `npm run check:task -- tho-ai` — đạt ngay, đạt ở vòng 1, vòng 2, hỏng hết, model chính lỗi giữa chừng. Mỗi ca đếm số lượt gọi
- [x] Tests pass: 6 test có sẵn trong `tho-ai.test.ts` giữ nguyên mọi `expect`, chỉ đổi dòng gọi `promptPhuongAn` sang dạng nhiều bài (chủ dự án duyệt 2026-12-29). Mỗi chỗ hở ở trên có test riêng
- [x] Tests pass: ghép 12 phương án cho cả 4 câu, kèm `kiemLoiChuc`, dưới 2 giây
- [x] Manual check (đột biến): bỏ bước chấm sau khi ghép → test đỏ; hoàn tác

**Dependencies:** G1-03

**Files likely touched:**
- `src/lib/vong-tho.ts`, `src/lib/ghep-cau.ts`, `src/lib/khung-van.ts`, `src/lib/tho-ai.test.ts`, `src/lib/prompt.ts`
- `src/app/server/goi-tho.ts`, `goi-tho.test.ts`: nối vòng thơ với `goiAi`
- Dọn `promptSuaTho`: `src/lib/lib.test.ts`, `CLAUDE.md`
- `khung-van.ts` và `ghep-cau.ts` chưa đúng Prettier của dự án: chạy format sau khi chép

**Estimated scope:** Medium

**Ghi chú thực hiện (2026-12-29):**
- **Cách dùng cho G1-16 và G1-24:** `vongTho(yeuCau, congThuc, { khungVan, suyNghi }, taoGoiTho({ huy, chiModel }))`. Sự kiện `bai` là bài đạt kèm số vòng, `sua` là các câu đang sửa (đếm từ 1), `xong` có số lượt đã tính, các bài hỏng và lỗi gọi AI nếu có.
- **Lỗi gọi AI không ném ra ngoài** mà nằm trong `loi` của `xong`, để bài đã đạt không bị mất.
- **Bài đạt ra sau khi xong từng lượt gọi**, chưa đọc dần trong lúc AI đang viết. Hàm đọc dần có ở G1-17.
- **Số request thật có thể hơn 3** vì lượt bị 429 không tính. Với 6 model thì tối đa 9.
- **Đột biến:** bỏ bước chấm luật thơ hoặc `kiemLoiChuc` sau khi ghép, bỏ chặn lượt thứ tư, tính cả lượt 429, bỏ lọc xuống dòng, cho vòng sửa dùng nhóm mạnh: đều có test đỏ. Đã hoàn tác.

## Task G1-16: Đo thơ: đúng luật, có nghĩa, đủ nhanh — TẠM DỪNG

> **Tạm dừng từ 2026-12-30, chủ dự án quyết:** Google đang quá tải (HTTP 503), nên số đo chưa tin được. Phần code đã xong. Việc này chỉ chặn G1-24 và G1-25. G1-17, 39, 18, 21, 19, 20, 22, 23 vẫn làm được.
>
> **Khi quay lại:** đọc “Kết quả lần đo 2” ở phần ghi chú, xử lý các điểm ghi ở đó, rồi đo lại vào giờ vắng theo `docs/RUNBOOK.md`.

**Description:** Script gọi thật, làm sớm để biết thơ có khả thi không và chọn cách viết lượt đầu (D-34, D-44). Gọi thẳng `vong-tho.ts` nên đo đúng code sẽ chạy thật. Lần thử đầu ngày 2026-12-30: thơ đúng luật nhưng tối nghĩa, nên thêm cách d theo `materials/THO-HAY-HON.md` và phần chấm nghĩa do chủ dự án làm. Cách chạy: `docs/RUNBOOK.md`.

| Cách | Prompt lượt đầu | Mức suy nghĩ lượt đầu |
| --- | --- | --- |
| a | Thường | Mặc định của model |
| c | Khung vần | Cao hơn |
| d | Ý trước, vần sau, đề bài riêng cho thơ | Mặc định của model |
| d-cao | Như d | Cao hơn, app không dùng nữa (D-46) |

**Skill**: `source-driven-development`

**Acceptance criteria:**

*Script đo*
- [x] Chọn được cách, thể, số câu chuyện, model. Đo riêng từng model bằng `chiModel`
- [x] 5 câu chuyện tự đặt ra, 5 người nhận khác nhau, không trùng bài mẫu trong prompt
- [x] In tỷ lệ đạt ngay và sau từng vòng, thời gian ra bài đầu, số lần quá 40 giây, thời gian tới chữ đầu tiên, lỗi hay gặp, số câu chép bài mẫu
- [x] Mỗi lượt gọi ghi mã HTTP, `finishReason`, `blockReason`, số token suy nghĩ và số mảnh nhận được. Không ghi message của SDK
- [x] Model Lite tối đa 30 lượt mỗi lần chạy lệnh, 15 lượt mỗi phút. Model mạnh tối đa 9 lượt, 5 lượt mỗi phút. Thời gian nghỉ không lẫn vào số đo
- [x] Kết quả ghi ra `do-tho/`, thư mục này nằm trong `.gitignore`. Không chạy trong CI và `npm test`

*Cách d*
- [x] Mỗi bài có JSON theo thứ tự `y`, `van`, `cau`, `dienXuoi`, `roNghia`, và một khung vần riêng. Dùng 10 nhóm vần mới
- [x] Prompt riêng cho thơ: không hình ảnh ngẫu nhiên, không cách mở, không bắt nhắc năm Đinh Mùi. Có 2 bài mẫu khác quan hệ với người nhận, luật hai tiếng cuối câu 4 và hai cặp trước/sau của chủ dự án. Văn xuôi không đổi
- [x] Bài `roNghia` là `toi` bị loại, không gửi đi sửa. Vòng sửa của cách d gửi kèm ý từng câu và luật về nghĩa
- [x] Chỉ có cho lục bát. Tứ tuyệt để sau

*Chấm nghĩa*
- [x] `cham.md` xáo thứ tự bài, không ghi cách viết. Mỗi bài hỏi “Hiểu ngay?” (c/k) và “Muốn gửi?” (gửi, sửa, bỏ)
- [x] `npm run thu-tho -- --cham <thư mục>` tính tỷ lệ theo cách, tách bài AI viết nguyên và bài đã ghép câu. Không gọi AI

**Verification:**
- [x] Bạn tìm nguyên nhân `AI_HONG` (2026-12-30): cả 7 lượt đều là HTTP 503, Google quá tải
- [x] Bạn đo d và d-cao, thử `gemini-3.8-flash`, chấm 12 bài (2026-12-30). Kết quả ở phần ghi chú
- [x] Bạn chạy `npm run thu-tho`, so cách a với d trên cùng 5 câu chuyện, và chấm 3 bài đạt (2026-12-30)
- [ ] [TẠM DỪNG] Đo lại khi Google hết quá tải, để có đủ số liệu chọn cách
- [x] Manual check: `npm test` không gọi mạng. `git status` không thấy `do-tho/`

**Dependencies:** G1-15, G1-41

**Files likely touched:**
- `scripts/thu-tho.mjs` (đọc tùy chọn), `scripts/thu-tho.thu.ts`, `scripts/cham-tho.mjs`, `vitest.thu.config.mts`, `package.json`, `.gitignore`, `docs/RUNBOOK.md`
- `src/app/server/goi-ai.ts`, `goi-tho.ts`: hàm `khiXong` tùy chọn để lấy số liệu
- `src/lib/prompt.ts`, `khung-van.ts`, `ghep-cau.ts`, `vong-tho.ts`

**Estimated scope:** Medium

**Ghi chú thực hiện (2026-12-30):**
- **Lần thử đầu, 4 lượt gọi:** cách a đạt 1/6 bài, cách c đạt 6/6 bài nhưng chữ đầu tiên ra sau 19,5 giây. Hai lượt mức `MEDIUM` bị `AI_HONG` sau 8,5 và 11,6 giây, chưa nhận được chữ nào. Lúc đó chưa ghi mã HTTP nên chưa biết nguyên nhân.
- **Đo thật và chấm nghĩa, 31 lượt gọi.** Trước khi có D-46:

  | Cách | Bài đúng luật ngay | Lần có bài trong 40 giây, tính cả lần 503 | Bài đã chấm | Gửi ngay | Sửa rồi gửi | Bỏ |
  | --- | --- | --- | --- | --- | --- | --- |
  | a | 2/12 | 1/2 | 3 | 3 | 0 | 0 |
  | d | 0/24 | 2/5 | 2 | 1 | 1 | 0 |
  | d-cao | 3/24 | 3/5 | 7 | 3 | 2 | 2 |

  Cả 3 bài của cách a đều từ một câu chuyện, nên chưa kết luận được. Vì vậy đo lại a và d trên cùng 5 chuyện.
- **Kết quả lần đo 2, sau D-46, 21 lượt gọi, 6 lượt bị 503:**

  | Cách | Bài đúng luật ngay | Lần có bài trong 40 giây, tính cả lần 503 | Bài đã chấm | Gửi ngay | Sửa rồi gửi | Bỏ |
  | --- | --- | --- | --- | --- | --- | --- |
  | a | 0/18 | 0/5 | 0 | 0 | 0 | 0 |
  | d | 2/18 | 2/5 | 3 | 2 | 1 | 0 |

  - Cách d đang hơn cách a, nhưng mỗi cách chỉ có 2 lần chạy trọn vẹn nên chưa chọn.
  - Cách a có 12/18 bài viết câu 1 chỉ 5 tiếng, tức là sai hẳn thể thơ.
  - Cách d hay sai vần câu 3 và thanh ở tiếng 2. AI chỉ đặt đúng mọi tiếng đã chọn vào câu ở 3/18 bài.
  - Bạn chê “đậm đà tình thâm”, muốn lời chúc nhẹ nhàng hơn, kiểu khỏe mạnh, vui với con cháu. Cụm “đậm đà tình thân” đang là ví dụ sửa trong prompt, nên AI dễ bắt chước.
  - Bỏ mức `MEDIUM` có tác dụng: chữ đầu tiên chậm nhất 6,5 giây, không lần nào quá 40 giây.
- **AI tự chấm nghĩa không có tác dụng:** 0/48 bài bị ghi `toi`, kể cả bài có “qua đời”.
- **`gemini-3.8-flash` không ra bài nào:** một lần 503, hai lần treo đủ 240 giây. Chưa biết thơ dở do model hay do đề bài.
- **Script đã thử với máy chủ Gemini giả:** chạy đủ, lỗi 503, lỗi trả rỗng, chấm điểm, tùy chọn sai.
- **JSON Schema của cách d chạy được với Gemini thật**, `van` luôn đứng trước `cau`. Nhưng AI ít đặt đúng tiếng đã chọn vào câu: d 1/24 bài, d-cao 6/24.
- **Không đo lại cách c** để giữ trong 45 lượt. Nhóm vần đã đổi nên số của cách c lần đầu chỉ để tham khảo.

**Điểm cần bạn quyết sau khi đo:**
- Chọn cách viết, và thơ có nên chạy nhóm mạnh trước không, ghi vào `docs/decisions.md`. Không có mặc định, G1-24 chờ quyết định này.
- Nếu ở cách tốt nhất, sau sửa vẫn dưới 80% lần chạy lục bát có ít nhất 1 bài đạt thì dừng để bàn. Mặc định: không làm tiếp G1-24 khi chưa bàn.
- Đo tứ tuyệt lúc nào.

## Task G1-17: Đọc dần và chọn bản

**Description:** Các hàm thuần. Một hàm lấy từng bản từ JSON đang chảy về. Một hàm quyết định giữ hay bỏ, theo D-05.

**Skill**: `test-driven-development`

**Acceptance criteria:**
- [x] JSON bị cắt ở bất kỳ ký tự nào, kể cả giữa dấu thoát hoặc chữ có dấu, vẫn lấy đúng các bản đã trọn
- [x] Bản có lỗi `kiemLoiChuc`, trùng ý, hoặc là bản thứ hai có câu quen thì bị bỏ
- [x] Dừng ở 3 bản
- [ ] [TẠM HOÃN] Nhà có tang có thêm hàm kiểm riêng: loại câu chúc mừng, câu quen, lời đùa, tiếng cười, pháo hoa, lì xì, tài lộc. Cả 8 câu nhóm tang trong kho phải qua được, kể cả “Không cần vui vội đâu”

**Verification:**
- [x] Tests pass: `npm run test:phu`, có test cắt JSON ở mọi vị trí
- [x] Manual check (đột biến): bỏ kiểm câu quen → test đỏ; hoàn tác

**Dependencies:** G1-03

**Files likely touched:**
- `src/lib/doc-dan.ts`, `src/lib/chon-ban.ts`, `src/lib/kiem-tra.ts`, `src/lib/lib.test.ts`

**Estimated scope:** Medium

**Ghi chú thực hiện (2026-12-30):**
- **Cách dùng cho G1-18:** `const doc = taoBoDoc("ban")`, mỗi mảnh chữ gọi `doc(manh)` để lấy các bản vừa trọn, rồi đưa vào `chon.nhan(ban)`. Trả `null` là bản bị bỏ. `chon.du()` là đủ 3 bản.
- **Gặp `bat-dau` thì tạo bộ đọc mới nhưng giữ nguyên bộ chọn**, vì model sau viết lại từ đầu còn các bản đã hiện thì vẫn ở đó.
- **Trùng ý tính theo bản ngắn hơn** (chủ dự án duyệt): quá nửa số cụm hai tiếng của nó có trong bản kia thì bỏ. Đúng một nửa thì giữ.
- **Đọc được cả mảng bài thơ** bằng `taoBoDoc("bai")`, để G1-24 hiện bài đạt sớm hơn.
- **Đột biến:** bỏ kiểm câu quen, bỏ `kiemLoiChuc`, bỏ so trùng ý, bỏ xử lý dấu thoát đều có test đỏ. Đã hoàn tác.

## Task G1-39: Dò chuyện bạo lực hoặc tuyệt vọng

**Description:** Hàm thuần dùng chung cho `/api/loi-chuc` và `/api/doi-dap`, cùng khung hiện lời nhắn. Trúng thì không gọi AI và không đưa câu đùa nào. Dò theo cụm từ, không theo từ đơn.

**Skill**: `test-driven-development`, `security-and-hardening`

**Acceptance criteria:**
- [x] Bắt được: bị đánh, đánh đập, bạo hành, bị đe dọa, không muốn sống nữa, tự tử, tự làm đau mình. Có hoặc không có dấu đều bắt được
- [x] Không bắt nhầm: “đánh bài”, “đánh thức”, “cười muốn chết”, “mệt muốn chết”, “đánh đàn”
- [x] Khung lời nhắn dùng đúng chữ bạn đã duyệt, các số 113, 117, 111, 115 bấm gọi được. Không hoa, không màu đỏ rực, không hiệu ứng

**Verification:**
- [x] Tests pass: `npm run check:task -- do-nang`, có danh sách câu phải bắt và câu không được bắt
- [x] Bạn duyệt lời nhắn (D-47)
- [ ] Bạn đọc danh sách câu mẫu ở đầu `src/lib/do-nang.test.ts`: `PHAI_BAT` là phải bắt, `KHONG_BAT` là không được bắt

**Dependencies:** G1-03

**Files likely touched:**
- `src/lib/do-nang.ts`, `do-nang.test.ts`, `src/app/components/LoiNhan.tsx`, `LoiNhan.test.tsx`

**Estimated scope:** Medium

**Ghi chú thực hiện (2026-12-30):**
- **Cách dùng:** `laChuyenNang(chuyen)` trả `true` thì không gọi AI. Giao diện hiện `<LoiNhan />`.
- **Gõ không dấu vẫn dò được.** Vài cụm bỏ dấu thì trùng cụm thường ngày, như “tự tử” với “từ từ”, nên có luật riêng.
- **Danh sách cụm từ không bao giờ đủ.** Thử 8 câu nặng mới sau lần sửa thứ hai thì sót 6, đã thêm các kiểu đó. Gặp câu sót ngoài thực tế thì thêm vào `PHAI_BAT` rồi mới sửa luật.
- **Lời nhắn chưa xem trên màn hình thật**, vì chưa có trang nào dùng. Xem ở G1-18, G1-19.

**Điểm cần bạn quyết:**
- “Bị ba đánh đòn” có thể là chuyện vui hồi nhỏ, cũng có thể là chuyện nặng. Mặc định: vẫn hiện lời nhắn.

## Task G1-18: API văn xuôi

**Description:** `POST /api/loi-chuc` trả NDJSON theo bảng sự kiện trong plan. Route mỏng, luật nằm ở `src/lib`. Dạng dữ liệu để trong `su-kien.ts` cho cả hai phía. Gọi `goiAi` với `nhom: ["nhanh"]` (D-42).

**Skill**: `api-and-interface-design`, `security-and-hardening`

**Acceptance criteria:**
- [x] Prompt cho bạn thân giữ giọng thân thiết, hài hước, không sến, dù chọn giọng nào (D-31)
- [x] Bản đạt được gửi ngay, không chờ bản sau. Thiếu thì bù câu viết sẵn cho đủ 3, `nguon` ghi đúng `ai` hoặc `san`
- [x] zod chặn: chuyện dưới 10 từ hoặc trên 600 ký tự, xưng hô trên 30 ký tự, nhóm lạ, trường lạ (kể cả tên người nhận)
- [x] Chuyện nặng (G1-39) trả sự kiện `loi-nhan`, số lượt gọi AI là 0. Dò trước cả độ dài và mã mời. AI báo `nang` là `co` thì cũng trả `loi-nhan` (D-48)
- [x] Quá 10 lần mỗi phút trên một địa chỉ mạng thì trả 429, chỉ nhớ trong từng máy chủ
- [x] Chuyện người dùng kể có nhắc người mới qua đời thì server lặng lẽ ép giọng ấm áp và loại câu đùa. Giao diện không hiện gì khác, không nhắc chữ “tang”. Có test
- [ ] [TẠM HOÃN] Nhà có tang: luôn là văn xuôi dù yêu cầu ghi thể thơ, mọi bản qua hàm kiểm nhà có tang, thiếu thì chỉ bù bằng câu nhóm tang
- [x] Mã mời so ở server, sai trả 403. `MA_MOI` trống, toàn khoảng trắng hoặc chưa đặt thì từ chối mọi yêu cầu gọi AI, kể cả khi mã gửi lên cũng trống. Mã yêu cầu trùng không gọi AI lần hai. Quá 15 giây thì kết thúc bằng câu viết sẵn
- [x] Rời trang thì lượt gọi Gemini dừng cả trên Vercel: bật `supportsCancellation` trong `vercel.json` cho route gọi AI, truyền `request.signal` vào `goiAi`. Tài liệu: https://vercel.com/docs/functions/functions-api-reference

**Verification:**
- [x] Tests pass: `npm run check:task -- loi-chuc` — JSON hỏng, từ kiêng, sai xưng hô, 429, quá giờ, thiếu key, sai mã mời, `MA_MOI` trống, gọi trùng, chuyện nặng
- [ ] [TẠM HOÃN] Tests pass: nhà có tang, AI giả lập trả toàn câu vui → ra đủ 3 câu nhóm tang, không câu vui nào lọt
- [ ] Manual check: trên link Vercel thật, so thời gian chạy của hàm trong trang Logs giữa một lượt rời trang sớm và một lượt để chạy hết. Lượt rời sớm phải ngắn hơn rõ rệt. Không dựa vào log `DA_HUY`, vì Vercel có thể tắt hàm trước khi kịp ghi, và không viết thêm code chỉ để giữ dòng log này
- [x] Manual check (đột biến): bỏ qua `kiemLoiChuc` trong route → test đỏ; hoàn tác

**Dependencies:** G1-15, G1-17, G1-39

**Files likely touched:**
- `src/app/api/loi-chuc/route.ts`, `route.test.ts`, `src/app/server/viet-van-xuoi.ts`, `kiem-moi.ts`, `src/lib/su-kien.ts`, `vercel.json`

**Estimated scope:** Medium

**Ghi chú thực hiện (2026-12-30):**
- **Dòng cuối luôn là `xong` hoặc `loi-nhan`.** Thiếu cả hai là đứt giữa chừng, trình duyệt tự lấy câu viết sẵn. `loi-nhan` thay cho mọi bản đã hiện.
- **Lỗi thật đã sửa:** hàm trả về xong thì Node có thể dọn `Request`, làm mất tín hiệu hủy, Gemini vẫn chạy. Vì vậy `traDong` giữ `req` sống tới khi viết xong.
- **Thử trên bản build với máy chủ Gemini giả:** từng bản ra dần, rời trang thì request tới Gemini đứt ngay. Trên Vercel thì chưa thử.
- **Đột biến:** bỏ `kiemLoiChuc`, dò nặng sau mã mời, bỏ lớp dò AI, `MA_MOI` trống vẫn so, chuyện buồn vẫn lấy câu đùa, bỏ hai đường hủy: đều có test đỏ. Đã hoàn tác.
- **Chưa gọi Gemini thật với prompt mới.** Bạn thử ở chốt chặn C.

## Task G1-21: Khung chờ và trang xem thử

**Description:** Làm trước G1-19. Bộ quy tắc chung cho mọi hiệu ứng: khi nào hiện, khi nào dừng, đọc gì cho trình đọc màn hình. Cảnh tạm là một hình đứng yên.

**Skill**: `accessibility-engineering`

**Acceptance criteria:**
- [x] Chờ dưới 200 ms thì không hiện. Đã hiện thì giữ ít nhất 500 ms, nhưng kết quả vẫn ra ngay, cảnh thu lại ở nền
- [x] Dừng chuyển động khi khuất màn hình hoặc chuyển ứng dụng. Trạng thái chỉ được đọc khi đổi, không lặp
- [x] Trang `/xem-thu` có mọi hiệu ứng và các nút: giảm chuyển động, sáng tối. Bản production trả 404 và không có file của trang này
- [ ] [TẠM HOÃN] Trang `/xem-thu` có thêm nút nhà có tang

**Verification:**
- [x] Playwright có project `xem-thu` chạy bằng `next dev` ở cổng riêng, chỉ nhận test trong `e2e/xem-thu/`. Các project cũ vẫn chạy trên bản build production và bỏ qua thư mục này. Có cả trong CI
- [x] Tests pass: `npm run check:task -- cho`, dùng đồng hồ giả ở 199, 201, 499 và 501 ms
- [x] Manual check: sau `npm run build`, tìm “xem-thu” trong `.next` không có trang nào

**Dependencies:** G1-09

**Files likely touched:**
- `src/app/features/cho/KhungCho.tsx`, `use-cho.ts`, `use-cho.test.ts`
- `src/app/xem-thu/page.dev.tsx`, `XemThu.tsx`, `next.config.ts`, `playwright.config.ts`, `scripts/e2e.mjs`, `ci.yml`, `e2e/xem-thu/khung-cho.spec.ts`

**Estimated scope:** Medium

**Ghi chú thực hiện (2026-12-30):**
- **Cách dùng ở G1-19:** luôn đặt `<KhungCho dangCho chu />` trong trang, chỉ đổi `dangCho`. Hiện kết quả ngay bên dưới, không cần chờ khung chờ tắt.
- **Đổi ở G1-22 (D-54):** `KhungCho` không nhận hình từ ngoài nữa mà nhận `viec`, và cảnh luôn mờ 600 ms thay cho “hiện ít nhất 500 ms”. Hai hình tạm ở `/xem-thu` đã bỏ.
- **Khung chờ thu lại nằm sau kết quả** (`-z-10`). Khối cha có màu nền thì phải thêm `isolate`, không thì khung bị nền che mất.
- **Hiệu ứng mới** chỉ dùng animation CSS thì tự dừng khi khuất. Thêm một dòng vào `HIEU_UNG` trong `XemThu.tsx` là có đủ nút thử.
- **Thử bằng điện thoại:** `next.config.ts` cho phép địa chỉ mạng nội bộ của máy, chỉ khi chạy dev. Đã thử qua địa chỉ Wi-Fi bằng trình duyệt giả lập điện thoại, chưa thử trên máy thật.
- **`npm run e2e` cần tắt `npm run dev` trước**, vì Next không cho mở hai bản dev. Chạy riêng một file không thuộc `e2e/xem-thu` thì không cần tắt.
- **Đột biến:** bỏ dừng khi khuất, để khung chờ đẩy kết quả xuống: đều có test đỏ. Đã hoàn tác.
- **Lỗi có sẵn đã sửa:** mở `/` ở dev thì Next báo “Could not validate `instant`”. Do `page.tsx` nạp bảng thử `BieuMauThu` từ phía server. Nay nạp trong `ChonBieuMau.tsx` ở phía trình duyệt, `e2e/xem-thu/trang-dev.spec.ts` canh lỗi này. Bản production không bị ảnh hưởng.
- **Chưa nghe bằng trình đọc màn hình thật.** Test chỉ xác nhận dòng trạng thái không bị ghi lặp.

## Task G1-19: Nối giao diện với AI

**Description:** Hook đọc dòng sự kiện, thay `{ten}` ngay trên máy. Mã mời lấy từ `?m=`, nhớ trên máy và **giữ nguyên trên địa chỉ**, vì Zalo không dùng chung bộ nhớ với Safari hay Chrome.

**Skill**: `frontend-ui-engineering`, `security-and-hardening`

**Acceptance criteria:**
- [x] Trình duyệt tự dò bằng `laChuyenNang` trước khi hiện **bất kỳ** câu nào, kể cả câu viết sẵn, chuyện dưới 10 từ (lúc nút còn khóa) và lúc mất mạng. Trúng thì hiện `<LoiNhan />` (D-48)
- [x] Chuyện có người mất (`coNguoiMat`) mà phải dùng câu viết sẵn ở trình duyệt thì chỉ lấy câu giọng ấm áp
- [x] Thẻ hiện dần theo từng bản. Bấm hai lần chỉ có một request. Rời trang hoặc chuyển tab thì hủy
- [x] Không có mã mời thì dùng câu viết sẵn, không báo lỗi. Phần hỏi đủ 18 tuổi đã bỏ (D-49)
- [x] Mở link mời, chuyển tab, tải lại: địa chỉ trang chủ vẫn còn `?m=`. Mở địa chỉ đó ở trình duyệt chưa có dữ liệu thì AI vẫn dùng được
- [ ] [TẠM HOÃN] Nhà có tang: thẻ và chữ chờ là lời hỏi thăm, không hiệu ứng vui
- [x] Chuyện nặng: hiện lời nhắn, không có thẻ nào, giữ nguyên chuyện để sửa lại
- [x] Quá 10 giây hiện nút “Lấy câu viết sẵn”. Mất mạng giữa chừng thì giữ bản đã có và bù cho đủ 3

**Verification:**
- [x] Tests pass: `npm run e2e -- ai`. Test đọc toàn bộ request và khẳng định **không có tên người nhận**. Có ca chuyện nặng
- [ ] [TẠM HOÃN] Tests pass: `npm run e2e -- ai` có ca nhà có tang
- [ ] Manual check: với key thật, bản đầu tiên trong khoảng 4 giây, ghi số đo

**Dependencies:** G1-12, G1-18, G1-21

**Files likely touched:**
- `src/app/features/loi-chuc/use-loi-chuc.ts`, `KetQua.tsx`, `BieuMau.tsx`
- `e2e/ai.spec.ts`

**Estimated scope:** Medium

**Ghi chú thực hiện (2026-12-30):**
- **Ghép hai nguồn:** `use-loi-chuc.ts` giữ bản từ API, `use-cau-san.ts` giữ câu lấy sẵn. Lượt AI kết thúc mà chưa đủ 3 bản, vì bất kỳ lý do gì, thì bù bằng câu lấy sẵn.
- **Chọn thơ thì chưa gọi AI**, vẫn dùng câu viết sẵn như cũ. G1-25 mở phần này trong hàm `bamViet` của `BieuMau.tsx`.
- **Tên người nhận** được che trong chuyện và trong ô xưng hô bằng `src/lib/ten-nguoi.ts` (D-50). G1-20 dùng lại `giauTen` cho danh sách tránh.
- **Mã mời:** `GiuMaMoi.tsx` gắn lại `?m=` khi địa chỉ trang chủ mất mã, kể cả khi bấm tab “Lời chúc” lúc đang ở trang chủ.
- **Câu nặng bị sót đã thêm:** “cũng nhậu say rồi đánh tui”, “uống say là đánh má”. Gặp khi viết test cho việc này.
- **Đột biến:** bỏ che tên, bỏ chặn bấm hai lần, bỏ hủy khi rời trang, vẫn vẽ thẻ khi chuyện nặng, bỏ lọc câu ấm áp, bỏ gắn lại mã mời: đều có test đỏ. Đã hoàn tác.
- **`code-reviewer` tìm và sửa 4 lỗi:** tên lọt qua ô xưng hô, che tên làm mất dấu chuyện có người mất, con trỏ bị giật khi đang gõ, bấm lại không đưa tới kết quả.
- **Đang sửa chuyện trong lúc chờ** thì thẻ đầu tiên không kéo con trỏ đi. Bấm xong mà không đụng vào biểu mẫu thì vẫn được đưa tới kết quả.
- **Còn hai chỗ hở hiếm gặp, cần thêm trường vào `su-kien.ts`:** (1) bạn thân có chuyện người mất, mà tên người nhận trùng chữ trong câu như “Năm”, thì prompt vẫn dặn hài hước dù giọng đã là ấm áp. (2) Gemini chặn vì an toàn mà server trả chưa đủ 3 bản, thì trình duyệt bù theo giọng đã chọn.
- **Chủ dự án đã thử với key thật và chạy được.** Chưa ghi số giây tới bản đầu tiên, đo ở chốt chặn C. Chưa thử bằng trình đọc màn hình thật.

## Task G1-20: Sửa chữ, gạch cụm, viết lại

**Description:** Tách lời chúc thành cụm để chạm. Chạm vào văn xuôi hay thơ đều hiện bảng hỏi “Sửa hay bỏ?”, người dùng chọn gì thì làm theo đó (D-45). Danh sách tránh gửi kèm lần viết sau và nhớ trên máy.

**Skill**: `frontend-ui-engineering`, `test-driven-development`

**Acceptance criteria:**
- [x] Chạm hoặc bấm phím vào chữ thì hiện bảng nhỏ “Bạn muốn sửa hay bỏ?”. Đóng được bằng phím Esc, focus quay lại chỗ vừa chạm
- [x] **Sửa:** gõ chữ tại chỗ, không gọi AI. Bản sao chép và thiệp dùng chữ đã sửa
- [ ] **Sửa thơ (làm sau G1-25, vì trước đó chưa có thơ trên giao diện):** sửa cả câu, gõ xong thì `lucBat` chấm lại ngay và báo lỗi bằng lời dễ hiểu. Người dùng vẫn giữ được câu sai luật, lúc đó bỏ nhãn “lục bát”
- [x] **Bỏ:** gạch cụm, chạm lại để bỏ gạch. Vùng chạm đủ lớn trên điện thoại
- [x] Bản mới có cụm đã gạch thì bị server loại, không chỉ nhờ prompt
- [x] Xem và xóa được danh sách tránh. Tối đa 20 cụm, mỗi cụm 60 ký tự. Tên người nhận nằm trong cụm thì đổi lại thành `{ten}` trước khi gửi

**Verification:**
- [x] Tests pass: `npm run e2e -- viet-lai` và phần tách cụm trong `lib.test.ts`
- [ ] Tests pass: sửa chữ không tạo request nào. Sửa câu thơ thành sai luật thì hiện lỗi và mất nhãn “lục bát”, sửa đúng lại thì nhãn hiện lại
- [ ] Manual check: trình đọc màn hình đọc được trạng thái “đã gạch”

**Dependencies:** G1-19. Riêng phần sửa thơ cần thêm G1-25

**Files likely touched:**
- `src/lib/tach-cum.ts`, `src/app/features/loi-chuc/TheLoiChuc.tsx`, `use-loi-chuc.ts`
- `src/lib/lib.test.ts`, `e2e/viet-lai.spec.ts`

**Estimated scope:** Medium

**Ghi chú thực hiện (2026-12-30):**
- **Phần thơ để tới G1-25.** Test “sửa chữ không tạo request nào” đã có, còn ca sửa câu thơ sai luật thì chưa.
- **Bản sửa tay nằm trong `KetQua.tsx`**, chỉ nhớ tới khi đóng trang. G1-28 làm thiệp thì lấy chữ ở đây, đừng lấy bản gốc.
- **Cụm là `span role="button"`, không phải `<button>`**, vì chữ trong nút không bôi đen được trên iPhone, mà nhấn giữ để chép là đường lui trong Zalo.
- **Cụm để tránh bỏ phần mở đầu chung**, nên gạch “Em chúc anh một năm điện thoại chỉ reo” thì chỉ nhớ “điện thoại chỉ reo”.
- **Danh sách tránh chỉ áp dụng cho lần bấm sau.** Thẻ đang hiện không tự biến mất khi gạch.
- **Bàn phím ảo (D-53):** test giả lập cả hai kiểu, iPhone và Zalo trên Android. Chưa thử trên máy thật.

## Task G1-22: Cảnh ông đồ mài mực

**Description:** Cảnh chính, làm kỹ nhất. Vẽ lại bằng SVG theo 3 hình mẫu đã duyệt trong `materials/ong-do/` (không commit, không nhúng ảnh, không dò nét tự động). Làm hai bước: vẽ tĩnh 3 tư thế rồi dừng cho bạn duyệt, sau đó mới làm chuyển động. Tải trước khi người dùng đặt con trỏ vào ô kể chuyện.

**Skill**: `frontend-ui-engineering`, `performance-optimization`

**Acceptance criteria:**
- [x] **Bước 1, hình tĩnh:** giống mẫu ở mặt tròn cười hiền, mắt cong, má hồng, tóc râu bạc, khăn đóng nhiều nếp, áo dài xanh chàm, nền tròn vàng nhạt, bàn gỗ, nghiên tròn, giấy đỏ, gác bút. Mài mực và chấm bút dùng chung một bàn tay. Tư thế viết có cánh tay riêng theo `3-viet.png`: khuỷu chống ra ngoài, thấy mu bàn tay, các ngón trước cán bút, ngón cái sau. Bút giống hệt bút lúc chấm
- [x] Màu phẳng, không gradient, mỗi mảng lớn tối đa một mảng bóng, áo 2 đến 3 nếp. Nghiên luôn có mực. Một mẫu mai 5 cánh tròn lặp bằng `<use>`: 4 đến 5 bông đứng yên phía sau, 6 đến 8 cánh rời
- [ ] Thứ tự lớp từ sau ra trước: nền tròn, hoa và cánh phía sau, thân, đầu và râu, bàn, giấy và nét mực, nghiên, tay áo, lòng bàn tay, bút hoặc thỏi mực, đầu ngón tay, cánh rơi phía trước. Riêng tư thế viết: tay áo, ngón cái, bút, mu bàn tay và các ngón. Cánh phía trước không bay qua mặt, tay, nghiên
- [x] Bạn duyệt hình tĩnh ở bề ngang 160px và 320px, nền sáng và tối, trước khi làm bước 2
  - [x] Mài mực, chấm bút, số lượng hoa
  - [x] Tư thế viết, vẽ lại lần 2
- [x] **Bước 2, mài mực:** dùng bản chuyển động chủ dự án đưa (D-54), 4 giây một chu kỳ gồm hai vòng mài. Thân ngả theo tay, đầu nghiêng theo thân. 7 cánh mai rơi chậm, 5 bông đứng yên
- [x] **Bước 2, chấm bút viết lại:** 10 giây một vòng. Bắt đầu bằng giấy trống, chấm nghiên, sang giấy viết chữ “Xuân”, ngắm một nhịp rồi chữ mờ hết trong lúc tay về nghiên. Chữ viết xuôi theo phía ông đồ, người xem thấy ngược là đúng ý. Mỗi chấm mực hiện khi ngòi đi qua, cách ngòi không quá 2 đơn vị
- [x] **Bước 2, cánh tay:** bắp tay, khuỷu, cẳng tay, miệng tay áo nối nhau. Vai gắn thân và bàn tay gắn cổ tay lệch không quá 0,5 đơn vị, chỗ nối hở không quá 3, đo cả giữa hai mốc. Bàn tay lật quanh cán bút lúc bút ở trên không
- [x] Mọi nơi hiện cảnh chờ dùng `CanhCho` qua `KhungCho`. Hết chờ thì cảnh mờ 0,6 giây rồi gỡ, lời chúc hiện dần cùng lúc trong cùng ô, trang không nhảy. Đang mờ mà bị khuất vẫn gỡ được
- [x] Cả SVG, CSS và code của cảnh tối đa 12 KB nén. Vượt thì bỏ bớt nếp áo và bóng trước, không bớt khuôn mặt và bàn tay. Hiện 10,9 KB. Chỉ dùng `transform` và `opacity`
- [x] Giảm chuyển động: đứng yên ở tư thế mài mực, vẫn có chữ
- [x] Cảnh tải riêng lúc trình duyệt rảnh, không nằm trong HTML từ server và không tính vào JavaScript lần đầu. Không tải được thì vẫn còn dòng chữ
- [ ] [TẠM HOÃN] Nhà có tang: không hoa rơi, nét mực chậm, nền trầm

**Verification:**
- [x] `npm run do:canh` in dung lượng và báo lỗi khi vượt 12 KB
- [x] Tests pass: `npm run e2e -- --project=xem-thu`, kiểm giảm chuyển động và dừng khi khuất. Test chạy trên dev, vì `/xem-thu` không có ở production
- [x] Chụp 8 thời điểm cảnh mài và 16 thời điểm cảnh viết để kiểm chồng lớp
- [x] Bạn duyệt cảnh ở `/xem-thu` trên điện thoại

**Dependencies:** G1-21

**Files likely touched:**
- `src/app/features/cho/OngDo.tsx`, `ong-do-nhip.ts` (tính keyframes), `CanhCho.tsx`, `KhungCho.tsx`, `use-cho.ts`, `src/app/features/loi-chuc/KetQua.tsx`, `src/app/xem-thu/XemThu.tsx`, `scripts/do-canh.mjs`
- `e2e/xem-thu/chuyen-dong.spec.ts`, `khung-cho.spec.ts`, `e2e/ai.spec.ts`

**Estimated scope:** Medium, tách 2 commit: hình vẽ, rồi chuyển động

**Ghi chú thực hiện (2026-12-31):**
- **Lỗi còn trong `OngDo.tsx`, chờ bạn quyết:** tắt chuyển động thì cảnh `viet` mất bàn tay cầm bút. Hiện né bằng cách `KhungCho` luôn dùng cảnh `mai` khi máy bật giảm chuyển động. Dùng thẳng `CanhCho viec="viet"` ở chỗ khác thì vẫn gặp.
- **Bản cũ có ba nét ~ và đổi tay trong một khung hình** đã bỏ hẳn, cả code lẫn test.
- **Chưa thử trên iPhone thật.** `npm run e2e` có WebKit nhưng test của `/xem-thu` chỉ chạy bằng Chromium.

## Task G1-23: Nét mực nở hoa, giấy đỏ

**Description:** Mỗi thẻ lời chúc mở đầu bằng một nét mực kéo dọc viền trên, đuôi vươn thành cành và nở hoa như logo, rồi cánh hoa rơi nhẹ mãi phía sau chữ. Chuyển tab chậm thì hiện khung giấy đỏ. Hình, màu và nhịp lấy từ bản chủ dự án đã duyệt (`materials/net-muc-giay-do.zip`, không commit).

**Skill**: `frontend-ui-engineering`, `ui-ux-pro-max`

**Acceptance criteria:**
- [x] Mỗi thẻ một nét mực và một cành hoa khác nhau. Chữ và nút Sao chép dùng được ngay, không chờ hết nét
- [x] Bản AI ra tới đâu chạy nét tới đó. Câu viết sẵn ra cùng lúc thì nét chạy lần lượt, cách nhau 180 ms
- [x] Nét mực chỉ vẽ một lần. Bấm Sao chép, chuyển tab rồi quay lại, hay thẻ đã sửa được dời lên trên thì chỉ còn cánh hoa rơi
- [x] Hoa nở xong thì cánh hoa rơi mãi, nằm sau chữ, không chặn bấm nút. Thẻ khuất màn hình thì dừng, thẻ chưa cuộn tới thì nét mực đợi
- [x] Không gây nhảy trang, không cuộn ngang ở 320px và 390px
- [x] Giảm chuyển động: cành và hoa có sẵn, đứng yên, không có cánh rơi
- [x] Chuyển tab chậm thì hiện khung giấy đỏ khi chờ quá 200 ms, thanh tab vẫn bấm được, mở nhanh thì không chớp. Không có vòng xoay nào trong app
- [ ] [TẠM HOÃN] Nhà có tang: nét mực không nở hoa

**Verification:**
- [x] Tests pass: `npm run e2e -- --project=xem-thu` cho hiệu ứng, `npm run e2e -- loi-chuc ai viet-lai khung` cho thẻ kết quả và chuyển tab trên bản production
- [x] Bạn duyệt ở `/xem-thu` trên điện thoại

**Dependencies:** G1-12, G1-22

**Files likely touched:**
- `src/app/features/cho/NetMuc.tsx`, `KhungGiay.tsx` (CSS nằm sẵn trong file), `src/app/globals.css`
- `src/app/features/loi-chuc/TheLoiChuc.tsx`, `KetQua.tsx`, `src/app/(khung)/cam-nang/loading.tsx`, `src/app/xem-thu/XemThu.tsx`
- `src/app/components/ThanhTab.tsx`
- `e2e/khung.spec.ts`, `loi-chuc.spec.ts`, `ai.spec.ts`, `viet-lai.spec.ts`, `e2e/xem-thu/net-muc.spec.ts`

**Estimated scope:** Medium

**Ghi chú thực hiện (2026-12-31):**
- **Khung giấy đỏ hiện nhờ `ThanhTab`, không phải `loading.tsx` (D-55).** Trang Cẩm nang là trang tĩnh, Next tải trước cả trang. Bấm khi chưa tải xong thì Next giữ nguyên trang cũ, không đưa `loading.tsx` ra. `ThanhTab` dùng `useLinkStatus` để phủ khung lên lúc đó. `loading.tsx` để sẵn cho khi trang có dữ liệu động
- **Khung giấy không giữ ít nhất 500 ms.** Có trang là gỡ ngay, để không làm chậm người dùng
- **Hai chỗ `NetMuc` và `KhungGiay` chưa lo khi giảm chuyển động**, đã bù trong `globals.css`: ẩn cánh rơi, và vẫn chờ 200 ms mới hiện khung giấy.

### Chốt chặn C — AI văn xuôi

- [x] Bạn viết bằng key thật, 5 lần thay vì 10 (bạn chọn). Ghi thời gian ra bản đầu tiên và số bản bị loại
- [x] Bạn duyệt cảnh ông đồ và nét mực trên điện thoại
- [ ] Bạn khóa màn hình giữa lúc chờ rồi mở lại, tắt mạng rồi bấm viết: vẫn có kết quả
- [ ] [TẠM HOÃN] Bạn viết cho nhà có tang bằng key thật: không có câu vui nào
- [ ] Bạn mở link mời trong Zalo rồi chọn “Mở bằng trình duyệt”: AI vẫn dùng được
- [x] Lời nhắn cho chuyện nặng đã được bạn duyệt (D-47)
- [x] Key không có trong mã gửi xuống trình duyệt: tìm tên biến và giá trị giả trong `.next/static`
- [ ] Kết quả `npm run thu-tho` đã xem, đã chọn cách viết, quyết định đi tiếp giai đoạn D
- [ ] Không test nào bị `skip`, `npm run check:full` xanh, đã review cả nhánh

**Ghi chú soát cả nhánh (2026-12-31):**
- **Đã sửa:** dò chuyện nặng bắt thêm “đập”, “đạp”. Mã AI viết sai như `{tên}`, `[tên]` bị loại. Tên “An” thì cụm gạch “bình an” vẫn có tác dụng. Xóa trắng ô sửa thì không còn sót một chữ cái. Bấm “Xong” không trượt khi bàn phím đóng. Khung giấy đỏ báo cho trình đọc màn hình qua vùng trạng thái có sẵn.
- **Giữ nguyên theo chủ dự án:** tiếng lẻ của tên viết thường không bị che (D-56). Nhập sai mã mời chưa bị giới hạn số lần.

**Đo bằng key thật (2026-12-31, 5 lần, trên máy phát triển):**

| Lần | Bản đầu (giây) | Xong (giây) | Bản AI | Bản viết sẵn bù vào |
| --- | --- | --- | --- | --- |
| 1 | 2,5 | 3,1 | 3 | 0 |
| 2 | 0,9 | 2,3 | 3 | 0 |
| 3 | 4,2 | 5,3 | 2 | 1 |
| 4 | 4,3 | 4,6 | 3 | 0 |
| 5 | 2,9 | 3,8 | 2 | 1 |

- **Bản đầu tiên:** trung vị 2,9 giây, chậm nhất 4,3 giây. **Viết xong:** trung vị 3,8 giây, chậm nhất 5,3 giây.
- **13/15 thẻ do AI viết**, 2 lần phải bù một câu viết sẵn. Chưa đếm được chính xác số bản bị loại và lý do, vì app không ghi lại.


---

## Giai đoạn D — Thơ

## Task G1-24: API thơ

**Description:** Thêm lục bát và tứ tuyệt vào route có sẵn. Vòng ghép câu đã có ở G1-41. Lượt đầu dùng cách bạn chọn sau khi đo ở G1-16. Việc này nối vào dòng sự kiện: bài đạt gửi ngay, bài sai đang sửa thì báo đúng câu.

**Skill**: `test-driven-development`, `api-and-interface-design`

**Acceptance criteria:**
- [ ] Chạy đúng cách và mức suy nghĩ đã ghi trong `docs/decisions.md` sau G1-16. Chưa có quyết định thì chưa làm việc này
- [ ] Mọi bài đều qua `kiemLoiChuc` và luật thơ, kể cả bài vừa ghép câu, và bài AI viết phải đủ 4 câu. Tối đa 2 vòng sửa, 3 lượt gọi, tổng không quá 40 giây. Gọi `goiAi` với `nhom: ["nhanh", "manh"]` (D-41), trừ khi G1-16 cho kết quả khác. Sau 8 giây chưa nhận được chữ nào thì sang model kế (D-46), lượt đó vẫn tính vào 3 lượt. Lượt bị 429 thì không tính (D-39)
- [ ] Tứ tuyệt hỏng thì trả `goiY: "luc-bat"`. Lục bát hỏng thì trả văn xuôi với `the` là `van-xuoi`
- [ ] **Bài sai luật không bao giờ được gửi với `the` là `luc-bat` hoặc `tu-tuyet`**

**Verification:**
- [ ] Tests pass: `npm run check:task -- loi-chuc`. AI giả lập trả bài sai ở mọi vòng, rồi đạt ở vòng 1 và vòng 2. Đếm không quá 3 lượt gọi
- [ ] Manual check (đột biến): bỏ bước chấm sau khi sửa → test đỏ; hoàn tác

**Dependencies:** G1-16 (gồm cả quyết định chọn cách), G1-18

**Files likely touched:**
- `src/app/api/loi-chuc/route.ts`, `route.test.ts`, `src/lib/su-kien.ts`

**Estimated scope:** Medium

## Task G1-25: Giao diện thơ

**Description:** Hiện thơ theo dòng, nối trạng thái thật với cảnh ông đồ.

**Skill**: `frontend-ui-engineering`, `accessibility-engineering`

**Acceptance criteria:**
- [ ] Dòng chữ đi theo sự kiện từ server: “Ông đồ đang mài mực”, “Đang soát vần”, “Đang sửa câu 3 cho đúng luật”. Không có phần trăm
- [ ] Đang sửa thì ông đồ đổi sang chấm bút và viết lại. Bài đã đạt vẫn hiện trong lúc đó
- [ ] Tứ tuyệt hỏng có nút “Đổi sang lục bát”. Thơ dài không vỡ dòng ở 360px

**Verification:**
- [ ] Tests pass: `npm run e2e -- tho`, có đủ ba kết cục: đạt ngay, đạt sau sửa, hỏng
- [ ] Làm nốt phần sửa thơ của G1-20
- [ ] Manual check: bảng “Sửa hay bỏ?” và viết lại dùng được với thơ

**Dependencies:** G1-19, G1-22, G1-24

**Files likely touched:**
- `src/app/features/loi-chuc/KetQua.tsx`, `use-loi-chuc.ts`, `src/app/features/cho/OngDo.tsx`
- `e2e/tho.spec.ts`

**Estimated scope:** Medium

### Chốt chặn D — Thơ

- [ ] Bạn đọc to 5 bài lục bát và 5 bài tứ tuyệt, ghi bài nào trúc trắc
- [ ] Chạy lại `npm run thu-tho` riêng cách đã chọn, tối đa 30 lượt gọi, so với kết quả ở G1-16
- [ ] Ghi thời gian ra bài đầu tiên. Quá 8 giây thì báo số thật và đề xuất
- [ ] Không test nào bị `skip`, `npm run check:full` xanh, đã review cả nhánh

---

## Giai đoạn E — Thiệp

## Task G1-26: Nền và chữ trên thiệp

**Description:** Mở rộng route vẽ ảnh có sẵn, giữ nguyên cách mã hóa link. Chưa có nền cắt giấy thì dùng nền đỏ hiện tại. [TẠM HOÃN] Thêm một nền trầm vẽ bằng code.

**Skill**: `source-driven-development`, `performance-optimization`

**Acceptance criteria:**
- [ ] `nen.json` có mã, mô tả, vùng. Thêm nền chỉ cần thêm file và một dòng. Mã lạ thì về nền mặc định
- [ ] [TẠM HOÃN] `nen.json` ghi nền hợp nhà có tang hay không
- [ ] Nền chỉ nhận `.jpg`, `.jpeg`, `.png`. Next vẽ WebP ra ảnh trắng mà vẫn trả 200
- [ ] Tiêu đề Phudu, lời văn xuôi Be Vietnam Pro. Dấu tiếng Việt đủ, emoji bị bỏ. Be Vietnam Pro là file TTF lấy từ kho Google Fonts, kèm `OFL.txt`
- [ ] Nội dung dài nhất mà `thiep.ts` cho phép vẫn nằm trong khung. Mỗi nền tối đa 200 KB
- [ ] `outputFileTracingIncludes` có `public/nen` và font TTF, thiệp trên Vercel vẽ được nền chứ không chỉ trên máy

**Verification:**
- [ ] Tests pass: `npm run check:task -- anh`, gồm thiệp dài nhất, link hỏng, nền lạ, đúng header cache và `?tai=1`
- [ ] Tests pass: đọc điểm ảnh ở vài chỗ không có chữ, so với màu của nền mẫu, cho cả JPG và PNG
- [ ] Tests pass: `nen.json` có đuôi khác hoặc trỏ tới file không tồn tại → test đỏ
- [ ] Đo dung lượng PNG với nền thật đầu tiên. Quá 1,5 MB thì báo bạn kèm đề xuất
- [ ] Manual check: xem ảnh thật của thiệp ngắn, dài, thơ
- [ ] [TẠM HOÃN] Manual check: xem ảnh thật của thiệp nền trầm

**Dependencies:** G1-03

**Files likely touched:**
- `src/app/thiep/[ma]/anh/route.tsx`, `src/data/nen.json`, `src/lib/nen.ts`, `next.config.ts`
- `src/app/thiep/[ma]/anh/route.test.ts`, `package.json` (khai báo `sharp` cho test)
- `assets/fonts/BeVietnamPro-Regular.ttf`, `BeVietnamPro-Bold.ttf`, giấy phép (chép nguyên)

**Estimated scope:** Medium

## Task G1-27: Trang xem thiệp

**Description:** Trang người nhận thấy khi mở link. Phải chạy khi không có mã mời.

**Skill**: `frontend-ui-engineering`, `accessibility-engineering`

**Acceptance criteria:**
- [ ] Phong bao rung, chạm thì mở ra và thiệp trượt lên. Giảm chuyển động thì hiện thiệp luôn
- [ ] [TẠM HOÃN] Thiệp tang không có phong bao đỏ
- [ ] Trang vẫn `noindex`, mở được khi không có mã mời. Nút về trang chủ không mang theo mã
- [ ] Link hỏng hiện trang báo nhẹ nhàng, có nút về trang chủ. Lời chúc có dạng chữ cho trình đọc màn hình

**Verification:**
- [ ] Tests pass: `npm run e2e -- thiep`, gồm link hỏng, link bị sửa, giảm chuyển động
- [ ] Tests pass: `npm run e2e -- --project=xem-thu` cho phong bao
- [ ] Manual check: mở link thiệp trên điện thoại chưa từng vào app

**Dependencies:** G1-21, G1-26

**Files likely touched:**
- `src/app/thiep/[ma]/page.tsx`, `not-found.tsx`, `src/app/features/thiep/PhongBao.tsx`, `phong-bao.css`
- `e2e/thiep.spec.ts`

**Estimated scope:** Medium

## Task G1-40: Ảnh xem trước 1200×630

**Description:** Ảnh ngang riêng cho thẻ Open Graph. Ảnh dọc 1080×1920 sẽ bị cắt mất chữ khi hiện trong khung chat. Tách khỏi G1-27 để mỗi việc không quá 5 file.

**Skill**: `source-driven-development`

**Acceptance criteria:**
- [ ] `/thiep/[ma]/xem-truoc` trả PNG đúng 1200×630, có tiêu đề và nền của thiệp, không đưa cả lời chúc ra khung chat. Cache dài hạn như ảnh thiệp
- [ ] Thẻ Open Graph có địa chỉ đầy đủ `https`, kèm chiều rộng, chiều cao và mô tả. Không chứa mã mời
- [ ] Không ghi cứng domain trong code. Địa chỉ gốc cho thẻ Open Graph lấy từ biến `VERCEL_PROJECT_PRODUCTION_URL` do Vercel tự đặt, chạy trên máy thì dùng `localhost`. Biến này không có sẵn `https://`, phải tự thêm
- [ ] Link hỏng dùng ảnh mặc định của app
- [ ] [TẠM HOÃN] Nhà có tang dùng nền trầm và không ghi “Chúc mừng”

**Verification:**
- [ ] Tests pass: `npm run check:task -- xem-truoc` — kích thước, header, link hỏng
- [ ] [TẠM HOÃN] Tests pass: `npm run check:task -- xem-truoc` có ca nhà có tang
- [ ] Tests pass: có `VERCEL_PROJECT_PRODUCTION_URL` thì địa chỉ ảnh trong thẻ Open Graph là `https` đầy đủ, đúng domain đó. Không có biến thì ra `localhost`
- [ ] Bạn dán link vào công cụ kiểm link của Zalo (https://developers.zalo.me/tools/debug-sharing), rồi gửi thử trong Zalo và Messenger

**Dependencies:** G1-27

**Files likely touched:**
- `src/app/thiep/[ma]/xem-truoc/route.tsx`, `route.test.ts`, `src/app/thiep/[ma]/page.tsx`, `next.config.ts`

**Estimated scope:** Medium

## Task G1-28: Tạo thiệp từ lời chúc

**Description:** Từ một thẻ kết quả tới link thiệp. Đến đây tên người nhận vào link, nên phải nói rõ ai có link đều đọc được.

**Skill**: `frontend-ui-engineering`

**Acceptance criteria:**
- [ ] Nút “Làm thiệp” ở mỗi thẻ. Sửa được tiêu đề và chữ ký, chọn nền đúng vùng
- [ ] [TẠM HOÃN] Nhà có tang chỉ thấy nền trầm
- [ ] Xem trước là ảnh thật. Lúc chờ vẽ có bao lì xì rung
- [ ] [TẠM HOÃN] Lúc chờ vẽ, nhà có tang thay bao lì xì bằng nét mực
- [ ] Nội dung quá dài báo ngay tại ô, không tạo link hỏng
- [ ] Link thiệp không bao giờ có `m=`, kể cả khi trang chủ đang mở bằng link mời
- [ ] Link thiệp lấy domain từ trang đang mở, không ghi cứng

**Verification:**
- [ ] Tests pass: `npm run e2e -- thiep`, đi trọn từ viết lời chúc tới mở link. Có ca mở app bằng `?m=` rồi kiểm link copy, link chia sẻ, link ảnh và thẻ Open Graph đều không có mã
- [ ] Bạn duyệt bao lì xì và phong bao ở `/xem-thu`

**Dependencies:** G1-12, G1-27

**Files likely touched:**
- `src/app/features/thiep/TaoThiep.tsx`, `ChonNen.tsx`, `src/app/features/cho/BaoLiXi.tsx`
- `src/app/features/loi-chuc/KetQua.tsx`, `e2e/thiep.spec.ts`

**Estimated scope:** Medium

## Task G1-29: Bốn cách lưu thiệp

**Description:** Theo đúng thứ tự trong `KE-HOACH.md`, nhưng bỏ qua cách không chạy trên máy đang dùng. Kết quả ở chốt chặn A: trong Zalo trên iPhone, tải thẳng và nhấn giữ đều không được, chỉ mở Safari mới lưu được.

**Skill**: `frontend-ui-engineering`, `browser-testing-with-devtools`

**Acceptance criteria:**
- [ ] Thứ tự: chia sẻ kèm file ảnh, tải qua `?tai=1`, ảnh toàn màn hình để nhấn giữ, copy link kèm “Mở bằng trình duyệt”
- [ ] File ảnh được tải trước để iPhone không chặn bảng chia sẻ. Người dùng đóng bảng chia sẻ thì không coi là lỗi
- [ ] Cách nào không dùng được thì ẩn hoặc mời cách kế tiếp. Lúc nào cũng còn ít nhất một cách
- [ ] Trong Zalo trên iPhone: không đưa ra tải thẳng và nhấn giữ. Bảng chia sẻ không chạy thì mời ngay “Mở bằng Safari”, có hình chỉ chỗ bấm và nút copy link
- [ ] Link mở trình duyệt ngoài giữ nguyên phần `?m=`, cả trên iPhone lẫn Android. Đóng bảng chia sẻ (`AbortError`) không tính là lỗi
- [ ] Link copy và link chia sẻ lấy domain từ trang đang mở, không ghi cứng
- [ ] Đã xóa trang thử tạm: `src/app/thu-luu/` và `e2e/thu-luu.spec.ts`

**Verification:**
- [ ] Tests pass: `npm run e2e -- luu-thiep`, đủ bốn cách trên Chromium và WebKit, có ca máy không hỗ trợ chia sẻ
- [ ] Manual check: Zalo, Messenger, Safari, Chrome Android ở chốt chặn E

**Dependencies:** G1-28

**Files likely touched:**
- `src/app/features/thiep/LuuThiep.tsx`, `use-luu-thiep.ts`, `XemToanManHinh.tsx`
- `e2e/luu-thiep.spec.ts`

**Estimated scope:** Medium

## Task G1-30: AI chọn nền và sticker

**Description:** AI trả mã nền và tối đa 2 mã sticker trong cùng lượt viết lời chúc, không tốn thêm lượt. Sticker là SVG vẽ mới.

**Skill**: `api-and-interface-design`, `test-driven-development`

**Acceptance criteria:**
- [ ] Mã không có trong danh sách, hoặc sai vùng thì bị bỏ. Người dùng đổi lại được
- [ ] [TẠM HOÃN] Mã không hợp nhà có tang thì bị bỏ
- [ ] Link thiệp tạo trước việc này vẫn mở đúng. `giaiMa` chặn mã sticker lạ
- [ ] Nền tới chậm hoặc không có thì không làm chậm lời chúc

**Verification:**
- [ ] Tests pass: `npm run check:task -- thiep`, có link cũ lưu sẵn làm mẫu
- [ ] Manual check: kể chuyện bánh tét → sticker hợp chuyện, không che chữ

**Dependencies:** G1-18, G1-28

**Files likely touched:**
- `src/lib/prompt.ts`, `src/lib/thiep.ts`, `src/lib/sticker.tsx`, `src/app/api/loi-chuc/route.ts`, `src/lib/lib.test.ts`
- Nối thêm một dòng ở route vẽ ảnh và `TaoThiep.tsx`

**Estimated scope:** Medium, tách 2 commit: dữ liệu và luật, rồi hình vẽ

**Đã chốt:** 8 sticker ở D-22.

## Task G1-31: Viết sẵn cho giao thừa

**Description:** Cách giảm tải chính cho đêm giao thừa. Thiệp để dành chỉ nằm trên máy, nên phải nói rõ là đổi máy sẽ không thấy. Safari còn có thể xóa bộ nhớ sau 7 ngày có dùng Safari mà không chạm vào trang.

**Skill**: `frontend-ui-engineering`

**Acceptance criteria:**
- [ ] Nút “Viết sẵn cho giao thừa” lưu thiệp. Danh sách có tên người nhận, gửi, đánh dấu đã gửi, xóa
- [ ] Lưu xong hiện ngay lời mời copy link hoặc gửi cho chính mình. Mỗi thiệp hiện ngày lưu
- [ ] Trên iPhone nói rõ: “Đừng chỉ dựa vào danh sách này, iPhone có thể tự xóa. Nhớ copy link hoặc gửi cho chính mình.”
- [ ] Mở lại và gửi được mà không gọi AI
- [ ] Máy chặn hoặc đầy bộ nhớ thì báo và mời copy link

**Verification:**
- [ ] Tests pass: `npm run e2e -- giao-thua`, có ca bộ nhớ bị chặn, ca WebKit hiện lời nhắc cho iPhone, và ca bộ nhớ đã bị xóa sạch nhưng link đã copy vẫn mở được

**Dependencies:** G1-28, G1-29

**Files likely touched:**
- `src/app/features/thiep/ThiepDeDanh.tsx`, `use-de-danh.ts`, `LuuThiep.tsx`
- `e2e/giao-thua.spec.ts`

**Estimated scope:** Medium

### Chốt chặn E — Thiệp

- [ ] Bạn thử đủ 4 cách lưu trong Zalo, Messenger, Safari, Chrome Android, ghi bảng kết quả
- [ ] Bạn gửi link cho một người không có mã mời, người đó xem và lưu được thiệp
- [ ] Link dài nhất gửi qua Zalo và Messenger không bị cắt
- [ ] Công cụ kiểm link của Zalo thấy ảnh ngang 1200×630, khung chat hiện đúng ảnh
- [ ] Trong `public/nen/` có ít nhất 6 nền bất kỳ. Chưa đủ thì ghi số hiện có
- [ ] [TẠM HOÃN] Trong 6 nền có 2 nền trầm
- [ ] Không test nào bị `skip`, `npm run check:full` xanh, đã review cả nhánh

---

## Giai đoạn F — Cẩm nang

## Task G1-32: Câu hỏi có sẵn, ba mức

**Description:** Dùng `camNangDung`, `GIONG_THEO_MUC`, `dien`. Trang render ở server, chỉ gửi câu đã duyệt xuống máy.

**Skill**: `frontend-ui-engineering`

**Acceptance criteria:**
- [ ] Bấm câu hỏi ra câu đáp ngay, không gọi mạng. Có nút sao chép
- [ ] Mức 0 có ba giọng, mức 1 bỏ “Xéo xắt”, mức 2 chỉ có “Đáp nhẹ” và “Giữ ranh giới”
- [ ] Chọn được người hỏi trong họ hàng, mặc định “bác”. Từ vùng miền đổi theo, ví dụ mập và béo

**Verification:**
- [ ] Tests pass: `npm run e2e -- cam-nang`, đủ ba mức và ba vùng
- [ ] Manual check: HTML của production chỉ có câu `duyet: true`

**Dependencies:** G1-10

**Files likely touched:**
- `src/app/(khung)/cam-nang/page.tsx`, `src/app/features/cam-nang/DanhSachHoi.tsx`, `CauDap.tsx`, `ChonNguoiHoi.tsx`
- `e2e/cam-nang.spec.ts`

**Estimated scope:** Medium

## Task G1-33: API đối đáp

**Description:** `POST /api/doi-dap`. `doMuc` chấm trước, AI chấm trong cùng lượt gọi, `mucCuoi` lấy mức cao hơn. Phần nhạy cảm nhất của app, viết test trước.

**Skill**: `api-and-interface-design`, `security-and-hardening`, `test-driven-development`

**Acceptance criteria:**
- [ ] AI chấm mức thấp hơn code thì vẫn theo code. Mức cuối là 2 thì câu đùa AI viết bị bỏ. Công tắc “không muốn đùa” luôn cho mức 2
- [ ] Câu đáp bịa tin (sắp cưới, có bầu) hoặc nhắc lại chuyện riêng vừa kể thì bị loại
- [ ] Dùng chung hàm dò ở G1-39. Trúng thì trả `loi-nhan`, số lượt gọi AI là 0
- [ ] Mã mời dùng chung `kiem-moi.ts`, `MA_MOI` trống thì từ chối gọi AI

**Verification:**
- [ ] Tests pass: `npm run check:task -- doi-dap` — con cái, ly hôn, bệnh, người đã mất, bạo lực, AI chấm sai mức, 429, sai mã mời
- [ ] Manual check (đột biến): lấy mức của AI thay cho mức cao hơn → test đỏ; hoàn tác

**Dependencies:** G1-18, G1-39

**Files likely touched:**
- `src/app/api/doi-dap/route.ts`, `route.test.ts`, `src/lib/kiem-doi-dap.ts`, `src/lib/prompt.ts`, `src/lib/lib.test.ts`

**Estimated scope:** Medium

## Task G1-34: Tự gõ câu hỏi

**Description:** Ô nhập ở đầu tab Cẩm nang, dùng chung khung chờ và cách kiểm mã mời, tuổi với Lời chúc.

**Skill**: `frontend-ui-engineering`, `accessibility-engineering`

**Acceptance criteria:**
- [ ] Có công tắc “Chuyện này mình không muốn đùa”. Bấm hai lần chỉ một request
- [ ] AI lỗi, hết lượt hoặc không có mã mời thì gợi ý tối đa 3 câu có sẵn gần nhất, không bao giờ ở mức nhẹ hơn mức của câu vừa gõ
- [ ] Không tìm được câu gần thì nói rõ và mời xem danh sách

**Verification:**
- [ ] Tests pass: `npm run e2e -- cam-nang` và phần câu gần nhất trong `lib.test.ts`

**Dependencies:** G1-21, G1-32, G1-33

**Files likely touched:**
- `src/app/features/cam-nang/TuGo.tsx`, `use-doi-dap.ts`, `src/lib/cau-gan-nhat.ts`
- `src/lib/lib.test.ts`, `e2e/cam-nang.spec.ts`

**Estimated scope:** Medium

### Chốt chặn F — Cẩm nang

- [ ] Bạn gõ mỗi mức 3 câu, nhất là chuyện con cái, ly hôn, bệnh, người đã mất. Không có câu nào vô duyên hoặc làm đau
- [ ] Bạn gõ thử một câu về bạo lực: chỉ hiện lời nhắn đã duyệt
- [ ] Không test nào bị `skip`, `npm run check:full` xanh, đã review cả nhánh

---

## Giai đoạn G — Rà soát và ra mắt

> Lỗi nào cần sửa quá 5 file thì tách thành việc riêng và báo bạn.

## Task G1-35: Tiếp cận và cỡ màn hình

**Description:** Rà toàn app như người dùng thật, kể cả khi chỉ dùng bàn phím hoặc trình đọc màn hình.

**Skill**: `accessibility-engineering`

**Acceptance criteria:**
- [ ] 360, 390, 768 và 1280px, sáng và tối: không cuộn ngang, nút ít nhất 44px, chữ phóng 200% vẫn dùng được
- [ ] Làm trọn Lời chúc, Thiệp, Cẩm nang chỉ bằng bàn phím. Hộp thoại giữ và trả lại vị trí con trỏ
- [ ] Axe không còn lỗi ở mọi trang và trạng thái, kể cả đang chờ
- [ ] [TẠM HOÃN] Axe không còn lỗi ở trạng thái nhà có tang

**Verification:**
- [ ] Tests pass: `npm run e2e`
- [ ] Bạn thử VoiceOver hoặc TalkBack: nghe được trạng thái chờ, không bị đọc lặp

**Dependencies:** G1-20, G1-23, G1-25, G1-29, G1-30, G1-31, G1-34, G1-40

**Files likely touched:**
- `e2e/tiep-can.spec.ts`, các file có lỗi

**Estimated scope:** Medium

## Task G1-36: Tốc độ trên máy thật

**Description:** Đo bản hoàn chỉnh trên Vercel, đối chiếu từng ngưỡng ở mục 3 của yêu cầu.

**Skill**: `performance-optimization`, `browser-testing-with-devtools`

**Acceptance criteria:**
- [ ] Mọi ngưỡng đạt ở trang chủ, Cẩm nang và trang xem thiệp. Ngưỡng nào không đạt thì có số đo và đề xuất
- [ ] INP trên điện thoại tầm trung tối đa 200 ms khi gõ chuyện, đổi vùng, gạch cụm
- [ ] Có bảng: thời gian ra bản đầu tiên của văn xuôi và thơ, 10 lần mỗi loại, trung vị và lần chậm nhất

**Verification:**
- [ ] `npm run do:js` và `npm run do:lighthouse` xanh
- [ ] Bạn cắm Android vào máy tính để đo INP bằng Chrome DevTools

**Dependencies:** G1-35

**Files likely touched:**
- `docs/do-toc-do.md`, các file cần sửa

**Estimated scope:** Medium

## Task G1-37: Bảo mật và luật dự án

**Description:** Chứng minh từng dòng trong “Luật không được phá” bằng test hoặc lệnh, không đọc bằng mắt. Giả lập đêm giao thừa.

**Skill**: `security-and-hardening`, `code-review-and-quality`

**Acceptance criteria:**
- [ ] Ba điều có test: thơ sai luật không ra với tên thể thơ, tên người nhận không có trong request (kể cả khi viết lại), key không có trong mã gửi xuống trình duyệt
- [ ] Giả lập 50 yêu cầu cùng lúc khi mọi lượt gọi đều 429: ai cũng nhận đủ kết quả, không request nào treo
- [ ] `MA_MOI` trống thì không ai gọi được AI, và link thiệp không bao giờ chứa mã mời
- [ ] Chuyện chứa lệnh cho AI, thẻ HTML hoặc mã link thiệp bị sửa không gây hại. Log không có chuyện người dùng

**Verification:**
- [ ] Tests pass: `npm run check:full`
- [ ] Manual check: quét key trên toàn bộ lịch sử git, không có kết quả
- [ ] Bảng đối chiếu từng luật và bằng chứng, ghi vào ghi chú

**Dependencies:** G1-30, G1-34

**Files likely touched:**
- `e2e/rieng-tu.spec.ts`, `src/app/api/loi-chuc/tai-nang.test.ts`, các file cần sửa

**Estimated scope:** Medium

## Task G1-38: Ra mắt

**Description:** Bật chốt chặn chặt cho câu viết sẵn, hoàn tất tài liệu, chuẩn bị cách quay lại bản trước.

**Skill**: `shipping-and-launch`, `documentation-and-adrs`

**Acceptance criteria:**
- [ ] `npm run kho -- --chan --chat` qua: mọi nhóm văn xuôi có ít nhất 3 câu dùng được. Nhóm nào bạn chủ ý để “Sắp có” thì ghi vào `docs/decisions.md`
- [ ] [TẠM HOÃN] Nhà có tang cũng có ít nhất 3 câu dùng được
- [ ] `README.md` có cách chạy, tên các biến môi trường trên Vercel, cách đổi mã mời, cách nạp câu và thêm nền
- [ ] Kiểm lại bốn số 113, 117, 111, 115 với nguồn chính thức, ghi nguồn và ngày kiểm vào `docs/decisions.md`
- [ ] Đã thử quay về bản deploy trước trên Vercel. `docs/decisions.md` khớp code, không còn code gỡ lỗi
- [ ] Domain đã chốt trước khi gửi link cho mọi người, sau đó không đổi nữa. Đổi domain thì link mời và link thiệp đã gửi có thể hỏng, dữ liệu nhớ trên máy người dùng cũng không theo sang

**Verification:**
- [ ] `npm run check:full` xanh, `git grep -nE "console\.log|TODO"` trong `src` không có mục nào thiếu lý do
- [ ] Manual check: mở link có mã mời trên máy chưa từng vào → viết được bằng AI

**Dependencies:** G1-08, G1-13, G1-36, G1-37

**Files likely touched:**
- `README.md`, `docs/decisions.md`, `package.json`

**Estimated scope:** Medium

### Chốt chặn cuối — Giai đoạn 1

- [ ] 5 người nhà dùng thử link thật trên máy của họ, góp ý nặng đã sửa
- [ ] Mọi mục trong `KE-HOACH.md` có ít nhất một test hoặc một lần thử tay, đối chiếu từng mục
- [ ] Giao diện đã so với bản kế hoạch gốc
- [ ] Không có key trong mã, log hay lịch sử git
- [ ] `npm run check:full` và CI xanh, đã review toàn bộ
- [ ] Bạn đồng ý gửi link, chậm nhất 30/1/2027

---

## Việc của bạn, ngoài phần code

- [ ] Duyệt plan này
- [ ] Cập nhật plugin agent-skills, gõ `/agent-skills:constraints` — trước G1-03
- [ ] Tạo `.env.local` từ `env.example` và tự điền key — trước chốt chặn A. Không dán key vào Claude Code
- [ ] Không gắn thẻ thanh toán vào dự án Google Cloud
- [ ] Nối repo với Vercel, đặt mã mời mới, khóa nhánh `main` — giai đoạn A
- [x] Duyệt câu bắt buộc: “Dùng cho ai cũng được” (12) — trước chốt chặn B, 5/1
- [x] [TẠM HOÃN] Duyệt câu “Nhà có tang” (8)
- [x] (2026-12-29: chấp nhận, D-23) Quyết về điều khoản Gemini
- [ ] Bật Dependabot alerts và Dependabot security updates trong **Settings** của repo — trước khi ra mắt
- [ ] Duyệt lời nhắn cho chuyện bạo lực hoặc tuyệt vọng — Claude sẽ nhắc khi bắt đầu G1-39
- [ ] Duyệt phần còn lại: Crush, Ông bà, Ba má, Họ hàng, thơ, cẩm nang — càng nhiều càng tốt trước 27/1
- [ ] Vẽ nền cắt giấy, ưu tiên 6 tấm đầu — trước 20/1
- [ ] [TẠM HOÃN] Trong 6 tấm đầu có 2 nền trầm
- [ ] Nhắn mọi người viết sẵn thiệp trước đêm giao thừa — khi gửi link
