# Danh sách việc — {{Tên dự án}}, Giai đoạn {{N}}

> *Cách dùng mẫu:* thay mọi chỗ `{{...}}`, xoá các dòng trích dẫn bắt đầu bằng *Hướng dẫn*. Chép khối task mẫu cho từng việc.

**Kế hoạch tổng:** `docs/plan.md`. Nguồn sự thật nghiệp vụ: {{đặc tả + phiên bản}}. Quyết định kiến trúc: `docs/decisions.md`.

**Lệnh chung:** test `{{lệnh}}` (một file: `{{lệnh}}`), typecheck `{{lệnh}}`, lint `{{lệnh}}`, build `{{lệnh}}`, dev `{{lệnh}}`.

**Mã task giữ nguyên theo `plan.md`** để tham chiếu chéo. Chưa qua Chốt chặn của một giai đoạn thì chưa sang giai đoạn sau.

**Thứ tự trình bày trong file này là thứ tự thực hiện đề nghị** ({{số}} task). Điểm hay quên: {{task cần khởi động sớm, phụ thuộc dễ bỏ sót}}.

**Một task chỉ coi là xong khi** `{{lint && typecheck && test && build}}` đều qua, và {{người hoặc công cụ review}} đã xem diff.

**Quy ước cập nhật file này:**

- Làm xong và đã chạy các mục Verification thì tick `[x]` ở Acceptance criteria và Verification của task đó.
- Có điều đáng nhớ (lệch kế hoạch, file ngoài danh sách phải sửa, việc để lại) thì thêm "Ghi chú thực hiện (ngày)" ngay dưới `Estimated scope`.
- Mục nào cần người dùng thao tác tay mà chưa kiểm được thì để `[ ]` và ghi lý do, **không tick hộ**.
- Chốt chặn chỉ tick khi mọi điều kiện của nó đã được kiểm.

**Chuẩn đối chiếu:** {{so với cái gì để biết là đúng: bản cũ, thiết kế, dữ liệu mẫu; cách dựng lại chuẩn đó}}.

**Ràng buộc chung:** {{điều áp dụng cho mọi task, ví dụ câu chữ không được đổi}}.

---

## Giai đoạn A — {{Tên}}

> **Cách làm chung cho cả giai đoạn** (nếu có): {{...}}

## Task G{{N}}-01: {{Tên task}}

**Description:** {{Làm gì, dựa trên mục nào của đặc tả, chỗ nào dễ sai, phần nào cố ý không làm.}}

**Acceptance criteria:**
- [ ] {{Kết quả quan sát được, có con số hoặc câu chữ chính xác}}
- [ ] {{Trường hợp lỗi hoặc dữ liệu thiếu}}

**Verification:**
- [ ] Tests pass: `{{lệnh chạy đúng file test}}` — {{test phải phủ ca nào}}
- [ ] Build succeeds: `{{lệnh}}`
- [ ] Manual check: {{thao tác}} → {{kết quả mong đợi}}
- [ ] Manual check (đột biến): cố ý sửa sai {{công thức hoặc luật}} → test đỏ; hoàn tác

**Dependencies:** {{Task G..-.., hoặc None}}

**Files likely touched:**
- `{{đường/dẫn}}`

**Estimated scope:** {{Small / Medium / Large — Large thì ghi cách tách commit}}

**Điểm cần bạn quyết khi làm task này** (nếu có): {{câu hỏi}}. Mặc định: {{lựa chọn}}.

**Ghi chú thực hiện ({{YYYY-MM-DD}}):**

> *Hướng dẫn:* chỉ thêm sau khi làm xong, chỉ giữ những dòng có nội dung.

- **Đã chốt với {{ai}}:** {{quyết định phát sinh, ngày}}
- **Khác kế hoạch hoặc bản cũ có chủ đích:** {{khác gì, vì sao, đã duyệt chưa}}
- **Đã kiểm:** {{cách kiểm và kết quả, có số liệu}}
- **Chưa kiểm được:** {{mục nào, vì sao}}
- **File ngoài danh sách:** {{đường dẫn, lý do}}
- **Cho G{{N}}-{{XX}}:** {{điều task sau cần biết hoặc phải làm tiếp}}

### Chốt chặn A — {{Tên}}

- [ ] {{Điều kiện về kết quả của cả giai đoạn, kiểm được bằng lệnh hoặc thao tác}}
- [ ] {{Ràng buộc kiến trúc}}: kiểm bằng `{{lệnh grep}}`
- [ ] Không test nào đang bị `skip`
- [ ] `{{lint && typecheck && test && build}}` xanh
- [ ] {{Người hoặc công cụ review}} đã xem diff, không còn blocker

**Ghi chú kiểm ({{YYYY-MM-DD}}):** {{đã kiểm thế nào, mục nào để `[ ]` có chủ đích và vì sao}}

---

## Giai đoạn B — {{Tên}}

{{Lặp lại: các khối task, rồi một chốt chặn.}}

---

## Giai đoạn cuối — Hoàn thiện

## Task G{{N}}-{{XX}}: Rà soát cuối và cập nhật tài liệu

**Description:** Ghi các quyết định còn thiếu vào `decisions.md` (chỉ thêm, không sửa mục cũ), cập nhật `STATUS.md` và tài liệu kiến trúc cho khớp mã thật, dọn mã thừa.

**Acceptance criteria:**
- [ ] `decisions.md` có đủ {{D-NNN đến D-NNN}}, không mục cũ nào bị sửa
- [ ] `STATUS.md` phản ánh đúng trạng thái và nêu việc còn lại của giai đoạn sau
- [ ] Không còn mã gỡ lỗi, hay `TODO` không ghi lý do

**Verification:**
- [ ] Manual check: `{{lệnh grep mã gỡ lỗi và TODO}}`
- [ ] Tests pass và build succeeds: `{{lệnh}}`

**Dependencies:** {{task cuối của giai đoạn trước}}

**Files likely touched:**
- `docs/decisions.md`, `STATUS.md`, `docs/architecture.md`

**Estimated scope:** Small

### Chốt chặn cuối — Giai đoạn {{N}}

- [ ] {{Các luồng chính}} chạy trọn vẹn với dữ liệu thật
- [ ] Mọi mục trong đặc tả có ít nhất một test (đối chiếu từng mục, không ước lượng)
- [ ] {{Đối chiếu với chuẩn ở đầu file}} đã làm, kết quả đã ghi
- [ ] Không có secret trong mã, log hay lịch sử git
- [ ] `{{lint && typecheck && test && build}}` xanh
- [ ] {{Người hoặc công cụ review}} đã xem diff cả nhánh, không còn blocker
- [ ] `STATUS.md` và `decisions.md` đã cập nhật

---

## Việc tồn ngoài phạm vi code

Không chặn việc code, nhưng nên dọn:

- [ ] {{Việc}} — {{vì sao để lại, khi nào phải làm}}
- [x] ({{ngày, mã task}}: {{kết quả}}) {{Việc đã xong}}
