// Tên người nhận chỉ nằm ở trình duyệt. File này đổi tên thành {ten} trước khi gửi, và đổi lại sau khi nhận (D-50).
import { TOI_THIEU_TU, demTu } from "./kiem-tra";
import { CHUYEN_TOI_DA } from "./lua-chon";
import { NGUOI_NHAN, type XungHo, hoa } from "./xung-ho";

const gon = (s: string) => s.normalize("NFC").trim().replace(/\s+/g, " ");
const thoat = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&").replaceAll(" ", "\\s+");
/** Đứng riêng thành chữ, để tên "An" không khớp trong "Anh". */
const rieng = (s: string, co: string) => new RegExp(`(?<![\\p{L}\\p{M}\\p{N}])${thoat(s)}(?![\\p{L}\\p{M}\\p{N}])`, co);

/** Tiếng gọi đứng đầu tên, như "anh" trong "anh Nam". */
const TIENG_GOI = new Set([
  ...NGUOI_NHAN.flatMap((n) => [n.ten, ...Object.values(n.goi)].flatMap((s) => s.toLowerCase().split(" "))),
  ...["anh", "chị", "em", "cô", "chú", "bác", "dì", "cậu", "thầy", "sếp"],
]);
const boTiengGoi = (ten: string) => {
  const t = ten.split(" ");
  return t.length > 1 && TIENG_GOI.has(t[0].toLowerCase()) ? t.slice(1).join(" ") : ten;
};

/** Chữ thật mà {ten} có thể đang đứng cho: nguyên ô tên, và tên đã bỏ tiếng gọi như giauTen làm. */
export const cacDangTen = (ten: string) => [...new Set([gon(ten), boTiengGoi(gon(ten))])].filter(Boolean);

/** Nhiều mã đứng liền nhau là một tên. */
const gop = (s: string) => s.replace(/\{ten\}(?:\s+\{ten\})+/g, "{ten}");

/** Thà đổi nhầm còn hơn để lọt, nên không phân biệt chữ hoa: tên "Nam" thì "nam" cũng bị đổi. */
export function giauTen(chuyen: string, ten: string): string {
  const t = boTiengGoi(gon(ten));
  if (!t) return chuyen;
  const tieng = t.split(" ");
  // Mỗi tiếng của tên thành một mã, để số từ không đổi.
  let ra = chuyen.normalize("NFC").replace(rieng(t, "giu"), tieng.map(() => "{ten}").join(" "));
  // Điền "Quỳnh Trâm" mà kể "Quỳnh" thì cũng là tên. Một tiếng lẻ dễ trùng chữ thường, nên chỉ bắt khi viết hoa.
  if (tieng.length > 1) for (const x of tieng) ra = ra.replace(rieng(hoa(x), "gu"), "{ten}");
  const daGop = gop(ra);
  // Gộp mã mà làm chuyện hụt số từ thì để nguyên, không thì server từ chối.
  if (demTu(daGop) >= TOI_THIEU_TU || demTu(chuyen) < TOI_THIEU_TU) ra = daGop;
  // Mã dài hơn tên thì chuyện có thể vượt mức server nhận. Cắt mà không để lại nửa cái mã.
  return ra.slice(0, CHUYEN_TOI_DA).replace(/\{\w*$/, "");
}

/** "ba" là tiếng gọi, còn "Ba", "nam" là tên. */
const laTen = (s: string) => s !== s.toLowerCase() || !TIENG_GOI.has(s);

/** Ô "Gọi người nhận là" cũng gửi cho AI: "anh Nam" thì chỉ gửi "anh". Tên nằm chỗ khác, như "anh Nam béo", thì gửi `thay`. */
export function giauTenTrongXungHo(goi: string, ten: string, thay: string): string {
  const t = boTiengGoi(gon(ten));
  if (!t) return goi;
  const cac = [t, ...t.split(" ")];
  let g = gon(goi);
  for (let i = 0; i < cac.length; i++) {
    if (!g.toLowerCase().endsWith(` ${cac[i].toLowerCase()}`)) continue;
    g = g.slice(0, -cac[i].length).trim();
    i = -1; // bỏ được một tiếng thì xét lại từ đầu
  }
  return cac.some((c) => g.match(rieng(c, "giu"))?.some(laTen)) ? thay : g;
}

/** Không điền tên thì gọi bằng xưng hô: "chúc anh {ten}" thành "chúc anh". */
export function thayTen(chu: string, ten: string, x: XungHo): string {
  const t = gon(ten);
  // AI đã viết "anh {ten}" thì không thêm chữ "anh" nữa.
  const sauTiengGoi = gop(chu).replace(new RegExp(`(?<![\\p{L}\\p{M}])(${thoat(x.goi)})\\s+\\{ten\\}`, "giu"), (_, goi: string) => {
    const con = t.toLowerCase().startsWith(`${x.goi.toLowerCase()} `) ? t.slice(x.goi.length + 1) : t;
    return con ? `${goi} ${con}` : goi;
  });
  return sauTiengGoi.replaceAll("{ten}", (_, viTri: number) => {
    if (t) return t;
    const dauCau = /(^|[.!?…]\s+|\n)$/.test(sauTiengGoi.slice(0, viTri));
    return dauCau ? hoa(x.goi) : x.goi;
  });
}
