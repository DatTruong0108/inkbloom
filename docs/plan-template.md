# Kế hoạch triển khai — {{Tên dự án}}, Giai đoạn {{N}}

> *Cách dùng mẫu:* thay mọi chỗ `{{...}}`, xoá các dòng trích dẫn bắt đầu bằng *Hướng dẫn*, bỏ mục nào không áp dụng.
> File này trả lời **vì sao và theo thứ tự nào**. Tiêu chí nghiệm thu và tiến độ từng việc nằm ở `todo.md`. Hai file dùng chung mã task.

- Nguồn: {{đặc tả + phiên bản}}, {{file quyết định + các mã liên quan}}, {{mã cũ hoặc tài liệu tham chiếu}}
- Ngày lập: {{YYYY-MM-DD}}
- Mốc: {{ngày, hoặc "chưa chốt"}}
- Trạng thái: **{{chờ duyệt / đã duyệt / đang làm / xong}}**. Danh sách việc để tick nằm ở [todo.md](todo.md).

---

## 1. Phạm vi đã chốt

{{Một đoạn 1–2 câu: làm ra cái gì, bằng công nghệ nào, đạt mức nào thì coi là đúng.}}

**Thuộc giai đoạn {{N}}**

1. {{Hạng mục, kèm con số hoặc ràng buộc cụ thể}}
2. {{...}}

**Không thuộc giai đoạn {{N}}:** {{liệt kê rõ những thứ dễ bị hiểu nhầm là có làm}}.

---

## 2. Hiện trạng repo (đã xác minh ngày {{YYYY-MM-DD}})

> *Hướng dẫn:* chỉ ghi điều đã kiểm bằng lệnh hoặc đọc file. Điều bất thường thì trỏ tới mã rủi ro ở mục 9.

| Mục | Trạng thái |
| --- | --- |
| Khung dự án | {{framework, ngôn ngữ, phiên bản, phần nào còn trống}} |
| Lệnh | {{typecheck / lint / test / build chạy được chưa}} |
| Môi trường chạy | {{phiên bản runtime, trình quản lý gói, hệ điều hành}} |
| Dịch vụ phụ trợ | {{Docker, DB, cổng đang bị chiếm}} |
| Biến môi trường | {{tên biến đã có; không ghi giá trị}} |
| Nhánh | {{tên nhánh, cây sạch hay không}} |

---

## 3. Những điều đã xác minh bằng cách chạy thật

> *Hướng dẫn:* thử trước các giả định rủi ro nhất rồi mới lập kế hoạch. Mỗi mục theo mẫu: kết luận, bằng chứng, hệ quả.

1. **{{Kết luận}}.** {{Đã chạy lệnh gì, kết quả ra sao}}. ⇒ {{Điều này cho phép hoặc buộc kế hoạch phải làm gì}}.
2. **{{...}}**

---

## 4. Quyết định cần ghi vào `decisions.md`

| Mã dự kiến | Nội dung | Lý do |
| --- | --- | --- |
| D-{{NNN}} | **{{Quyết định}}**, thay vì {{phương án đã loại}} | {{Lý do; đánh đổi nếu có, trỏ tới mã rủi ro}} |

Ghi vào `decisions.md` ở task {{mã task}}.

---

## 5. Quy ước code cho dự án này

- **Ngôn ngữ:** {{tài liệu, chú thích, định danh, câu chữ giao diện}}
- **Cây thư mục:**
  - `{{đường/dẫn}}` — {{chứa gì, không được chứa gì}}
- **Đặt tên / kiểu dáng:** {{quy tắc; quy tắc nào có test kiểm tự động thì ghi tên file test}}
- **Sổ đăng ký tên** (nếu chuyển đổi từ bản cũ):

  | Bản cũ | Bản mới |
  | --- | --- |
  | `{{tên cũ}}` | `{{tên mới}}` |

- **Test:** {{công cụ, mức phủ tối thiểu}}. Không làm test xanh bằng cách nới hay xoá assertion.
- **Commit:** một commit một việc, loại theo {{file quy ước}}.

---

## 6. Sơ đồ phụ thuộc

Mỗi nhánh chỉ ghi phụ thuộc chính; task có từ hai phụ thuộc trở lên được chú trong ngoặc.

```
G{{N}}-01 {{tên ngắn}}
└── G{{N}}-02 {{tên ngắn}}
    ├── G{{N}}-03 {{tên ngắn}}
    │   └── G{{N}}-05 {{tên ngắn}}        (cần thêm G{{N}}-04)
    └── G{{N}}-04 {{tên ngắn}}

G{{N}}-06 {{tên ngắn}} — không phụ thuộc gì
```

---

## 7. Thứ tự thực hiện và cơ hội song song

{{Số người làm, và "song song" nghĩa là gì với số người đó.}}

### 7.1 Bảng phân loại

| Task | Phụ thuộc cứng | Đợt | Song song được với | Loại |
| --- | --- | --- | --- | --- |
| G{{N}}-01 {{tên}} | — | 0 | {{mã task}} | {{Mở màn / Nút thắt / Song song / Liền mạch với X / Tuần tự}} |

### 7.2 Những mạch nên làm liền, không nên ngắt

| Mạch | Vì sao |
| --- | --- |
| **G{{N}}-{{a}} → {{b}}** | {{chung file, chung bối cảnh}} |

### 7.3 Cơ hội song song đáng giá nhất

1. **{{Task hoặc nhóm task}}** — {{vì sao tách được, lợi gì}}

### 7.4 Những chỗ bắt buộc tuần tự

1. **{{Task}}** — {{vì sao là cổ chai}}

### 7.5 Tranh chấp file khi chạy song song

| File | Task đụng tới | Cách tránh |
| --- | --- | --- |
| `{{đường/dẫn}}` | {{mã task}} | {{ai được ghi, ghi lúc nào, ghi phần nào}} |

### 7.6 Vì sao tách hoặc gộp task (nếu có)

{{Task nào được tách, phụ thuộc giả nào được gỡ, tổng số task sau khi tách.}}

### 7.7 Thứ tự đề nghị

```
{{Task chạy nền, nếu có}}
  → G{{N}}-01 → G{{N}}-02
  ── Chốt chặn A ──
  → ...
```

**Đường găng:** `{{chuỗi task}}`, dài {{số}} bước. {{Số}} task còn lại ({{liệt kê}}) nằm ngoài đường găng.

> *Hướng dẫn:* đếm lại cho khớp: số task trên đường găng + số task còn lại = tổng số task.

---

## 8. Danh sách việc

Bản rút gọn kèm file dự kiến và cách cắt commit. Tiêu chí nghiệm thu và cách kiểm nằm ở [todo.md](todo.md). Thứ tự trình bày là thứ tự ở mục 7.7.

### Giai đoạn A — {{Tên}}

#### G{{N}}-01 — {{Tên task}}

**Kết quả:** {{thứ dùng được sau khi task xong, không phải việc đã làm}}

**File:** `{{đường/dẫn}}` ({{tạo / sửa}} — {{phần nào}})

**Phụ thuộc:** {{mã task, hoặc "không"}}. **Commit:** `{{loại}}: {{nội dung}}` · `{{loại}}: {{nội dung}}`.

> **Chốt chặn A** — xem [todo.md](todo.md).

### Giai đoạn B — {{Tên}}

{{Lặp lại khối task như trên. Mỗi giai đoạn kết thúc bằng một chốt chặn.}}

---

## 9. Rủi ro

| Mã | Rủi ro | Mức | Cách giảm |
| --- | --- | --- | --- |
| R-01 | {{Điều gì có thể hỏng, trong điều kiện nào}} | **Cao** / Trung bình / Thấp | {{Việc làm cụ thể, kiểm ở task nào, phương án dự phòng}} |

> *Hướng dẫn:* khi rủi ro đã được xử lý, ghi thêm ngày và mã quyết định vào cột cuối, không xoá dòng.

---

## 10. Điểm còn mở (không chặn việc code)

1. {{Câu hỏi}} — **cần {{ai}} quyết ở {{mã task}}**. Mặc định: {{làm gì nếu chưa có trả lời}}.
2. ~~{{Nhận định cũ bị sai}}~~ **Đính chính ({{ngày}}, {{mã task}}):** {{nội dung đúng}}.
