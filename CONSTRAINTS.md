# Ngưỡng chất lượng

Xem lại lần cuối: 2026-12-29, lập từ `docs/YEU-CAU-PLAN.md` mục 3 và 5. Chủ dự án giữ file này.

Đọc trước khi viết code. Code chưa đạt thì sửa code, không nới ngưỡng. Muốn nới phải hỏi chủ dự án, kèm số đo.

## Sàn, luôn áp dụng

Kiểm bằng `node scripts/kiem-san.mjs`, đã nằm trong `npm run check:fast`. So mọi thay đổi với `main`, kể cả phần chưa commit.

- Không tắt công cụ kiểm: `@ts-ignore`, `@ts-expect-error`, `eslint-disable`, `prettier-ignore`, `v8 ignore` và tương tự
- Không bỏ qua, xóa hay bớt test: `.skip`, `.only`, `.todo`, xóa file test, bớt `expect`
- Không để code dở: hàm chưa làm, `catch` rỗng, `TODO` không ghi lý do. Có lý do thì viết `TODO(lý do):`
- Không để lộ key hay mã mời: trong code, tài liệu, test, hoặc file `.env*`
- Không nới file này để cho qua
- Số trong cấu hình các cổng phải khớp bảng dưới: `scripts/do-js.mjs`, `scripts/do-canh.mjs`, `lighthouserc.json`, `vitest.config.mts`

## Đang chặn

| Mục | Ngưỡng | Lệnh kiểm | Chạy lúc | Vì sao |
| --- | --- | --- | --- | --- |
| Kiểu dữ liệu | Tối đa 0 lỗi, strict | `npm run typecheck` | `check:fast` | Bắt lỗi trước khi chạy |
| Lint | Tối đa 0 lỗi và cảnh báo | `npm run lint -- --max-warnings=0` | `check:fast` | Luật của Next và React do bên ngoài viết, cảnh báo để lại thì không ai đọc |
| Format | Tối đa 0 file lệch | `npx prettier --check .` | `check:fast` | Diff chỉ còn thay đổi thật |
| Sàn | Tối đa 0 vi phạm | `node scripts/kiem-san.mjs` | `check:fast` | Chặn cách đi tắt cho xanh |
| Unit test | Tối đa 0 test hỏng | `npm test` | `check:task` | Giữ luật thơ, từ kiêng, xưng hô, link thiệp |
| Độ phủ `src/lib` | Từ 90% dòng, nhánh, hàm và câu lệnh | `npm run test:phu` | `check:full` | Luật thơ và từ kiêng nằm ở đây, sai là hiện chữ sai cho người dùng |
| Build production | Build xong, không lỗi | `npm run build` | `check:full` | Vercel dùng đúng lệnh này |
| Quét key trong lịch sử git | Tối đa 0 key | `gitleaks git --redact --no-banner .` | CI | Repo công khai, xóa file rồi key vẫn còn trong lịch sử |
| Lỗ hổng trong gói | Tối đa 0 lỗi mức cao trở lên | `npm audit --audit-level=high` | CI | Mức thấp hơn phần lớn là nhiễu |
| Tiếp cận theo axe | Tối đa 0 lỗi, gồm cả nhóm khuyến nghị | `npm run e2e` | `check:full`, CI | Người lớn tuổi cũng dùng app |
| Giao diện trên Chromium và WebKit | Tối đa 0 test hỏng ở 360, 390 và 1280px | `npm run e2e` | `check:full`, CI | Người dùng mở trên cả iPhone lẫn Android |
| Lighthouse Performance | Từ 95 | `npm run do:lighthouse` | `check:full`, CI | Phần lớn mở trong Zalo, máy tầm trung, mạng 4G |
| Lighthouse Accessibility | Từ 95 | `npm run do:lighthouse` | `check:full`, CI | Cùng bộ đo với Performance |
| Lighthouse Best Practices | Từ 95 | `npm run do:lighthouse` | `check:full`, CI | Cùng bộ đo với Performance |
| LCP | Tối đa 2,0 giây | `npm run do:lighthouse` | `check:full`, CI | Người mở link trong Zalo thoát nhanh nếu trang trống |
| CLS | Tối đa 0,05 | `npm run do:lighthouse` | `check:full`, CI | Tránh nhảy chữ khi font tải xong |
| TBT | Tối đa 150 ms | `npm run do:lighthouse` | `check:full`, CI | Thay cho INP khi đo trong lab |
| JavaScript lần đầu | Tối đa 175 KB gzip, không tính polyfill | `npm run do:js` | `check:full`, CI | React và Next đã chiếm phần lớn, giữ chỗ còn lại cho app |
| Cảnh ông đồ | Tối đa 12 KB nén | `npm run do:canh` | `check:full`, CI | Phải tải xong trước khi người dùng cần |

`check:fast` chạy sau mỗi lần sửa. `check:task` chạy khi xong một việc. `check:full` chạy cuối giai đoạn và trong CI. Kiểm hỏng thì dừng, không chỉ cảnh báo.

Lighthouse đo 3 lần, cấu hình mobile, chấm theo **trung vị**. Mặc định của LHCI là lấy lần đẹp nhất, nên `lighthouserc.json` phải ghi rõ `median` ở từng dòng. Phần sàn kiểm các số đó khớp với bảng này.

## Đã chốt ngưỡng, chờ cổng

Các dòng này **chưa được kiểm tự động**. Làm xong việc ghi ở cột “Cổng” thì chuyển dòng lên bảng trên, giữ nguyên tên mục, kèm lệnh kiểm.

| Mục | Ngưỡng | Công cụ dự kiến | Cổng | Vì sao |
| --- | --- | --- | --- | --- |
| INP trên máy thật | Tối đa 200 ms | Đo tay bằng Chrome DevTools | G1-36 | Không dùng analytics nên không đo tự động được |

## Số đo hiện tại, chưa chặn

| Số đo | Hôm nay | Hướng |
| --- | --- | --- |
| JavaScript của trang tạm | 140,1 KB gzip | theo dõi, ngưỡng ở bảng trên |

Đo ngày 2026-12-29 trên trang tạm, tại máy phát triển. Cùng lúc đó Lighthouse cho 100/100/100, LCP 758 ms, CLS 0,004, TBT 40 ms. Số trên máy của GitHub chậm hơn, chưa đo.

## Ngoại lệ

Chỉ chủ dự án được thêm. Mã bắt đầu bằng `N`, phải có người duyệt và ngày hết hạn.

Ngoại lệ luôn làm CI đỏ, đó là chủ ý: không phiên làm việc nào tự cấp ngoại lệ được. Cách cho qua:

1. Trong cùng một pull request, để cả chỗ vi phạm lẫn dòng ngoại lệ ở bảng dưới.
2. Chủ dự án đọc, rồi vào **Settings → Rules → Rulesets → Khóa main**, đổi **Enforcement status** thành **Disabled**, merge, và đổi lại **Active** ngay.
3. Lượt CI trên `main` ngay sau khi merge vẫn đỏ một lần. Từ pull request kế tiếp, phần sàn chỉ xét thay đổi mới nên hết đỏ. Riêng số trong cấu hình thì luôn phải khớp bảng.

| Mã | Luật | File | Lý do | Người duyệt | Hết hạn |
| --- | --- | --- | --- | --- | --- |
