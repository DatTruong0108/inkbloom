---
name: pre-pr
description: Kiểm tra trước khi mở pull request. Chạy test, lint, typecheck, build, gọi agent code-reviewer xem diff so với nhánh đích, sửa lỗi bắt buộc (tối đa 2 vòng) rồi báo đã sẵn sàng mở PR hay chưa. Chạy khi người dùng gõ /pre-pr hoặc nói muốn kiểm tra trước khi mở PR. Không tự push, không tự mở PR.
disable-model-invocation: true
---

Bạn đang kiểm tra nhánh hiện tại trước khi mở pull request. Mục tiêu: nhánh đạt các cổng kiểm tra của dự án và đã được review, rồi báo người dùng. Skill này KHÔNG push, KHÔNG mở PR, KHÔNG merge; những việc đó do người dùng quyết định.

Tham số người dùng đưa vào: `$ARGUMENTS` (có thể trống). Nếu là tên nhánh thì dùng làm nhánh đích. Nếu trống, nhánh đích là nhánh mặc định của repo (thử `git symbolic-ref --short refs/remotes/origin/HEAD`, bỏ tiền tố `origin/`; không xác định được thì dùng `main`). Gọi nhánh đích là `<đích>` bên dưới.

## Các bước

1. **Kiểm tra điều kiện.**
   - Chạy `git branch --show-current` và `git status --short`.
   - Đang ở `main` hoặc `master`: dừng, nhắc làm trên nhánh riêng `loại/mô-tả-ngắn`.
   - Còn thay đổi chưa commit (kể cả file mới chưa theo dõi): dừng, liệt kê chúng và hỏi người dùng muốn commit hay bỏ qua. Không tự commit, không `git stash`.
   - Chạy `git fetch`, rồi `git log origin/<đích>..HEAD --oneline`. Nếu không có commit nào, dừng và báo không có gì để mở PR. Từ đây so sánh với `origin/<đích>` (bản mới nhất từ xa), không dùng nhánh `<đích>` ở máy vì có thể cũ.

2. **Chạy các cổng kiểm tra**, theo thứ tự, ghi lại kết quả từng lệnh.
   - Lệnh nằm ở mục "Lệnh" trong `CLAUDE.md`, chi tiết ở `docs/RUNBOOK.md`.
   - Chạy `npm run check:full`: đã gồm bốn cổng dưới đây, thêm phần sàn của `CONSTRAINTS.md`, dung lượng, tốc độ và e2e.
   - `check:full` cần tắt `npm run dev` trước. Đang có máy chủ chạy thì đừng tự tắt: nhờ người dùng tắt, hoặc chạy trong một bản clone riêng.
   - Bốn cổng: **test**, **lint**, **typecheck**, **build**.
   - Không tự bịa lệnh hay cài thêm công cụ. Không nới ngưỡng trong `CONSTRAINTS.md`.
   - Nếu cả bốn đều chạy hết dù có lệnh đỏ, báo cả danh sách lỗi một lần để sửa gộp. Không làm xanh bằng cách xóa test, nới assertion hoặc tắt luật lint.

3. **Gọi `agent code-reviewer`** xem toàn bộ diff của nhánh: `git diff origin/<đích>...HEAD` (ba dấu chấm). Nói rõ với agent code-reviewer đây là diff của cả nhánh, không chỉ commit cuối, và đưa cho nó cả `git log origin/<đích>..HEAD` để thấy ý định từng commit. Dặn nó chỉ báo cáo, không tự sửa, và làm việc trong một bản clone riêng.

4. **Phân loại và sửa (tối đa 2 vòng).** Một vòng gồm: sửa, rồi chạy lại bước 2, rồi gọi lại `agent code-reviewer` ở bước 3.
   - Mục "Phải sửa" của agent code-reviewer và các cổng đỏ ở bước 2: sửa trong cùng nhánh. Mỗi sửa một commit nhỏ theo Conventional Commits, viết bằng tiếng Anh như các commit có sẵn (`fix: ...`), stage theo từng việc hoặc nhóm file thuộc cùng một việc (không dùng `git add -A` hay `git add .`). Mỗi thay đổi chức năng kèm test.
   - Mục "Nên sửa" và "Ghi chú": KHÔNG tự sửa. Liệt kê cho người dùng chọn.
   - Chỉ sửa việc agent code-reviewer hoặc cổng chỉ ra. Không nhân cơ hội refactor thêm.
   - Sau vòng 2 mà vẫn còn mục "Phải sửa" hoặc cổng đỏ: dừng, không thử vòng 3. Báo rõ còn gì, đã thử gì, và hỏi người dùng hướng xử lý.
   - Gặp vấn đề nghiêm trọng vượt phạm vi sửa nhỏ (đổi thiết kế, lộ secret, sai quyền truy cập dữ liệu): dừng ngay ở vòng đó và báo. Phát hiện secret đã commit thì dừng, báo ngay và khuyên thu hồi rồi tạo lại key. Xóa file trong commit mới không xóa được khỏi lịch sử git.

5. **Kiểm tra thêm trước khi báo xong.**
   - Gói phụ thuộc mới: xem `git diff origin/<đích>...HEAD` trên `package.json`. Liệt kê từng gói mới và nhắc người dùng ghi lý do vào mô tả PR.
   - Không có file cá nhân hoặc rác trong diff: `git diff origin/<đích>...HEAD --name-only` không được chứa `HANDOFF.md`, `CLAUDE.local.md`, `.claude/backups/`, `.claude/logs/`, `materials/`, `.env*`. File mẫu của repo này là `env.example`, được phép có.
   - Nhánh có tụt so với nhánh đích không: `git log HEAD..origin/<đích> --oneline`. Nếu tụt, báo; không tự rebase hay merge.

6. **Báo cáo ngắn** (tối đa 12 dòng) theo thứ tự:
   - **Kết luận**: "Sẵn sàng mở PR" hoặc "Chưa sẵn sàng" kèm lý do.
   - **Cổng kiểm tra**: test, lint, typecheck, build, mỗi cái xanh hoặc đỏ, kèm kết quả `check:full`; số vòng sửa đã dùng (0, 1 hoặc 2).
   - **Đã sửa**: các commit thêm trong lúc chạy skill.
   - **Còn lại cho bạn chọn**: mục "Nên sửa" và "Ghi chú" chưa xử lý.
   - **Gợi ý mô tả PR**: nói một dòng rằng bản nháp nằm ngay bên dưới báo cáo.

   Sau báo cáo, soạn **bản nháp mô tả PR** theo skill `pr-description` (đủ 7 mục, bằng tiếng Anh), dùng dữ liệu thật từ `git log origin/<đích>..HEAD` và `git diff origin/<đích>...HEAD --stat`. Chỉ ghi lệnh kiểm tra đã chạy ở bước 2 và kết quả thật của chúng. Nhắc dùng `Refs #n` nếu issue chưa xong, `Closes #n` nếu đã xong. Bản nháp không tính vào giới hạn 12 dòng của báo cáo.

Nhắc một dòng: mỗi lần push vào PR là một lượt CI tốn phút Actions, nên sửa hết các mục đã chọn ở máy rồi mới push một lần.

Kết thúc bằng việc hỏi người dùng có muốn push và mở PR không. Chỉ làm khi họ xác nhận rõ, không force push, không push lên `main`.
