// Tính điểm nghĩa từ phiếu cham.md chủ dự án đã điền. Không gọi AI.
import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const HIEU = { c: "co", có: "co", co: "co", k: "khong", không: "khong", khong: "khong" };
const GUI = { gửi: "gui", gui: "gui", g: "gui", sửa: "sua", sua: "sua", s: "sua", bỏ: "bo", bo: "bo", b: "bo" };
const ty = (a, b) => (b ? `${a}/${b} (${Math.round((a / b) * 100)}%)` : "–");

export function chamTho(thuMuc) {
  const phieu = join(thuMuc, "cham.md");
  const soLieu = join(thuMuc, "ket-qua.jsonl");
  for (const f of [phieu, soLieu]) if (!existsSync(f)) throw new Error(`Không thấy ${f}`);

  const bai = new Map();
  for (const dong of readFileSync(soLieu, "utf8").split("\n").filter(Boolean)) {
    const k = JSON.parse(dong);
    for (const d of k.dat) if (d.ma) bai.set(d.ma, { cach: k.cach, ghep: d.vong > 0 });
  }
  const thieu = [];
  const diem = [];
  const ghiChu = [];
  for (const khoi of readFileSync(phieu, "utf8")
    .normalize("NFC")
    .split(/^## Bài /m)
    .slice(1)) {
    const ma = khoi.match(/^\w+/)?.[0];
    // Chỉ xét chữ đầu tiên, phần sau là ghi chú: "sửa (hai câu cuối không vần)".
    const doc = (nhan, bang) => {
      const [, chu, ghi] = khoi.match(new RegExp(`^- ${nhan}[^:\\n]*:[ \\t]*(\\p{L}+)?(.*)$`, "mu")) ?? [];
      if (ghi?.trim()) ghiChu.push(`- **${ma}**: ${ghi.trim()}`);
      return bang[chu?.toLowerCase()];
    };
    const hieu = doc("Hiểu ngay", HIEU);
    const gui = doc("Muốn gửi", GUI);
    if (!bai.has(ma)) throw new Error(`Bài ${ma} trong cham.md không có trong ket-qua.jsonl`);
    if (hieu && gui) diem.push({ ...bai.get(ma), hieu, gui });
    else thieu.push(ma);
  }

  const dong = ["# Kết quả chấm nghĩa", "", "| Cách | Bài | Số bài | Hiểu ngay | Gửi ngay | Sửa rồi gửi | Bỏ |", "| --- | --- | --- | --- | --- | --- | --- |"];
  for (const cach of [...new Set(diem.map((d) => d.cach))].sort())
    for (const [ten, loc] of [
      ["Tất cả", () => true],
      ["AI viết nguyên bài", (d) => !d.ghep],
      ["Đã ghép câu", (d) => d.ghep],
    ]) {
      const ds = diem.filter((d) => d.cach === cach && loc(d));
      const dem = (k, v) => ty(ds.filter((d) => d[k] === v).length, ds.length);
      dong.push(`| ${[cach, ten, ds.length, dem("hieu", "co"), dem("gui", "gui"), dem("gui", "sua"), dem("gui", "bo")].join(" | ")} |`);
    }
  if (ghiChu.length) dong.push("", "Ghi chú của bạn:", "", ...ghiChu);
  if (thieu.length) dong.push("", `**Chưa tính ${thieu.length} bài** vì còn trống hoặc điền khác các chữ cho sẵn: ${thieu.join(", ")}`);
  const ra = dong.join("\n") + "\n";
  writeFileSync(join(thuMuc, "cham-ket-qua.md"), ra);
  return ra;
}
