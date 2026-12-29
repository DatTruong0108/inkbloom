// npm run kho                 xem còn bao nhiêu câu chưa duyệt
// npm run kho -- duyet.json   nạp JSON chép từ trang duyệt ("Chép câu đã duyệt")
import { readFileSync, writeFileSync } from "node:fs";

const doc = (p) => JSON.parse(readFileSync(p, "utf8"));
const ghi = (p, d) => writeFileSync(p, "[\n" + d.map((x) => "  " + JSON.stringify(x)).join(",\n") + "\n]\n");
const KHO = "src/data/kho-cau.json";
const CAM = "src/data/cam-nang.json";
const kho = doc(KHO);
const cam = doc(CAM);

const file = process.argv[2];
if (file) {
  const da = new Map(
    doc(file)
      .flatMap((g) => g.cau)
      .map((c) => [c.id, c.chu]),
  );
  const biet = new Set([...kho.map((c) => c.id), ...cam.flatMap((c) => c.idDap)]);
  const la = [...da.keys()].filter((id) => !biet.has(id));
  for (const c of kho) if (da.has(c.id)) Object.assign(c, { chu: da.get(c.id), duyet: true });
  // Một câu hỏi chỉ dùng được khi mọi câu đáp của nó đã duyệt, vì mỗi mức cần đủ giọng.
  for (const c of cam.filter((c) => c.idDap.length)) {
    c.dap = c.dap.map((d, i) => da.get(c.idDap[i]) ?? d);
    if (c.idDap.every((id) => da.has(id))) c.duyet = true;
  }
  ghi(KHO, kho);
  ghi(CAM, cam);
  console.log(`Đã nạp ${da.size - la.length} câu.${la.length ? ` Bỏ qua mã lạ: ${la.join(", ")}` : ""} Chạy npm test để soi lại.`);
}
const dem = {};
for (const c of kho) (dem[`${c.the === "van-xuoi" ? c.nhom : c.the}`] ??= [0, 0]).forEach((_, i, a) => (a[i] += i ? 1 : +c.duyet));
for (const c of cam) (dem[`cẩm nang mức ${c.muc}`] ??= [0, 0]).forEach((_, i, a) => (a[i] += i ? 1 : +c.duyet));
console.table(Object.fromEntries(Object.entries(dem).map(([k, [d, t]]) => [k, { "đã duyệt": d, tổng: t }])));
