// npm run kho                 xem còn bao nhiêu câu chưa duyệt
// npm run kho -- duyet.json   nạp JSON chép từ trang duyệt ("Chép câu đã duyệt")
// npm run kho -- --chan       xem nhóm và thể nào chưa đủ câu đã duyệt. npm run build tự chạy lệnh này
// npm run kho -- --chan --chat   như trên, nhưng báo lỗi khi còn nhóm văn xuôi chưa đủ
import { readFileSync, writeFileSync } from "node:fs";
import { NGUONG_MO, TEN_NHOM, demDung } from "../src/lib/dem-cau.ts";
import { NHA_CO_TANG } from "../src/lib/tinh-nang.ts";

/** Nhóm của tính năng đang tạm ẩn (D-35): vẫn đếm, nhưng không tính là thiếu câu. */
const tamAn = (nhom) => nhom === "tg" && !NHA_CO_TANG;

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

const thamSo = process.argv.slice(2);
const coLa = thamSo.filter((t) => t.startsWith("--") && !["--chan", "--chat"].includes(t));
if (coLa.length || (thamSo.includes("--chat") && !thamSo.includes("--chan"))) {
  console.error(`Không hiểu: ${thamSo.join(" ")}. Xem cách dùng ở đầu scripts/kho.mjs.`);
  process.exit(1);
}
if (thamSo.includes("--chan")) {
  const THE = { "van-xuoi": "văn xuôi", "luc-bat": "lục bát", "tu-tuyet": "tứ tuyệt" };
  const bang = Object.entries(TEN_NHOM)
    .filter(([nhom]) => !tamAn(nhom))
    .map(([nhom, ten]) => ({
      ten,
      dem: Object.keys(THE).map((the) => (nhom === "tg" && the !== "van-xuoi" ? null : demDung(kho, nhom, the))),
    }));
  console.log(`Câu đã duyệt dùng được, tính cả câu mượn. Cần ít nhất ${NGUONG_MO}.`);
  console.table(Object.fromEntries(bang.map(({ ten, dem }) => [ten, Object.fromEntries(Object.values(THE).map((t, i) => [t, dem[i] ?? "không dùng"]))])));
  Object.values(THE).forEach((t, i) => {
    const thieu = bang.filter(({ dem }) => dem[i] !== null && dem[i] < NGUONG_MO).map(({ ten }) => ten);
    if (thieu.length) console.warn(`CẢNH BÁO: chưa đủ ${t} cho ${thieu.join(", ")}. ${i ? "App bù văn xuôi." : "App hiện “sắp có”."}`);
  });
  process.exit(thamSo.includes("--chat") && bang.some(({ dem }) => dem[0] < NGUONG_MO) ? 1 : 0);
}

const [file] = thamSo;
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
for (const c of kho)
  (dem[`${c.the === "van-xuoi" ? c.nhom + (tamAn(c.nhom) ? " (tạm ẩn)" : "") : c.the}`] ??= [0, 0]).forEach((_, i, a) => (a[i] += i ? 1 : +c.duyet));
for (const c of cam) (dem[`cẩm nang mức ${c.muc}`] ??= [0, 0]).forEach((_, i, a) => (a[i] += i ? 1 : +c.duyet));
console.table(Object.fromEntries(Object.entries(dem).map(([k, [d, t]]) => [k, { "đã duyệt": d, tổng: t }])));
