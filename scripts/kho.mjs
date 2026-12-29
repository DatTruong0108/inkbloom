// npm run kho                 xem còn bao nhiêu câu chưa duyệt
// npm run kho -- duyet.json   nạp JSON chép từ trang duyệt ("Chép câu đã duyệt")
import { readFileSync, writeFileSync } from "node:fs";

const doc = (p) => JSON.parse(readFileSync(p, "utf8"));
// Ghi đúng kiểu có khoảng trắng của file hiện tại, để diff chỉ còn câu thật sự đổi.
const gon = (v) =>
  Array.isArray(v)
    ? `[${v.map(gon).join(", ")}]`
    : v && typeof v === "object"
      ? `{${Object.entries(v)
          .map(([k, x]) => `${JSON.stringify(k)}: ${gon(x)}`)
          .join(", ")}}`
      : JSON.stringify(v);
const ghi = (p, d) => writeFileSync(p, "[\n" + d.map((x) => "  " + gon(x)).join(",\n") + "\n]\n");
const KHO = "src/data/kho-cau.json";
const CAM = "src/data/cam-nang.json";
const kho = doc(KHO);
const cam = doc(CAM);

const file = process.argv[2];
if (file) {
  const cau = doc(file).flatMap((g) => g.cau);
  const hong = cau.filter((c) => !c?.id || typeof c.chu !== "string" || !c.chu.trim());
  if (hong.length) {
    console.error(`Không nạp gì: ${hong.length} câu thiếu mã hoặc thiếu chữ (${hong.map((c) => c?.id ?? "không mã").join(", ")}).`);
    process.exit(1);
  }
  const da = new Map(cau.map((c) => [c.id, c.chu]));
  const biet = new Set([...kho.map((c) => c.id), ...cam.flatMap((c) => c.idDap)]);
  const la = [...da.keys()].filter((id) => !biet.has(id));
  for (const c of kho) if (da.has(c.id)) Object.assign(c, { chu: da.get(c.id), duyet: true });
  // Một câu hỏi chỉ dùng được khi mọi câu đáp của nó đã duyệt, vì mỗi mức cần đủ giọng.
  for (const c of cam.filter((c) => c.idDap.length)) {
    c.dap = c.dap.map((d, i) => da.get(c.idDap[i]) ?? d);
    const thieu = c.idDap.filter((id) => !da.has(id));
    if (!thieu.length) c.duyet = true;
    else if (!c.duyet && thieu.length < c.idDap.length) console.log(`Chưa mở câu hỏi “${c.hoi}”: file này còn thiếu câu đáp ${thieu.join(", ")}.`);
  }
  ghi(KHO, kho);
  ghi(CAM, cam);
  console.log(`Đã nạp ${da.size - la.length} câu.${la.length ? ` Bỏ qua mã lạ: ${la.join(", ")}` : ""} Chạy npm test để soi lại.`);
}
const dem = {};
for (const c of kho) (dem[`${c.the === "van-xuoi" ? c.nhom : c.the}`] ??= [0, 0]).forEach((_, i, a) => (a[i] += i ? 1 : +c.duyet));
for (const c of cam) (dem[`cẩm nang mức ${c.muc}`] ??= [0, 0]).forEach((_, i, a) => (a[i] += i ? 1 : +c.duyet));
console.table(Object.fromEntries(Object.entries(dem).map(([k, [d, t]]) => [k, { "đã duyệt": d, tổng: t }])));
