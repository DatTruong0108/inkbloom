// Những gì biểu mẫu nhớ trên máy. Dữ liệu đọc lên có thể cũ hoặc hỏng nên phải kiểm lại.
import type { Giong, YeuCau } from "./prompt";
import { NGUOI_NHAN, VUNG, VUNG_MAC_DINH, type Vung, type XungHo, dien, macDinh } from "./xung-ho";

export type The = YeuCau["the"];
export const TEN_GIONG: Record<Giong, string> = { "am-ap": "Ấm áp", "di-dom": "Dí dỏm", "kinh-trong": "Kính trọng", xua: "Kiểu xưa" };
export const TEN_THE: Record<The, string> = { "van-xuoi": "Văn xuôi", "luc-bat": "Lục bát", "tu-tuyet": "Tứ tuyệt" };

export type NguoiVaXungHo = { vung: Vung; nguoi: string; toi: string; goi: string };
/** Nhớ lâu dài. */
export type LuaChon = NguoiVaXungHo & { giong: Giong; the: The };
/** Chuyện riêng, chỉ nhớ trong phiên đang mở. */
export type Phien = { ten: string; chuyen: string };

export const XUNG_HO_TOI_DA = 30;
export const TEN_TOI_DA = 30;
export const CHUYEN_TOI_DA = 600;

/** Xưng hô điền sẵn cho một người nhận ở một vùng. Mã người nhận lạ thì về người đầu danh sách. */
export function xungHoSan(nguoi: string, vung: Vung): NguoiVaXungHo {
  const n = NGUOI_NHAN.find((x) => x.id === nguoi) ?? NGUOI_NHAN[0];
  return { ...macDinh(n, vung), nguoi: n.id };
}

/** Người đang nhớ thuộc nhóm chưa mở thì về người đầu tiên dùng được, giữ vùng, giọng và thể. */
export function veNhomMo(chon: LuaChon, nhomMo: string[]): LuaChon {
  const mo = NGUOI_NHAN.filter((n) => nhomMo.includes(n.nhom));
  return !mo.length || mo.some((n) => n.id === chon.nguoi) ? chon : { ...chon, ...xungHoSan(mo[0].id, chon.vung) };
}

const docDoiTuong = (chuoi: string | null): Record<string, unknown> => {
  try {
    const d: unknown = JSON.parse(chuoi ?? "null");
    return typeof d === "object" && d !== null ? (d as Record<string, unknown>) : {};
  } catch {
    return {}; // không phải JSON thì coi như chưa nhớ gì
  }
};
const khoaCua = <K extends string>(bang: Record<K, string>, x: unknown, thay: K): K => (typeof x === "string" && Object.hasOwn(bang, x) ? (x as K) : thay);

export function docLuaChon(chuoi: string | null): LuaChon {
  const { vung, nguoi, toi, goi, giong, the } = docDoiTuong(chuoi);
  const kieu = { giong: khoaCua(TEN_GIONG, giong, "am-ap"), the: khoaCua(TEN_THE, the, "van-xuoi") };
  const v = VUNG.find((x) => x === vung);
  const n = NGUOI_NHAN.find((x) => x.id === nguoi);
  if (!v || !n) return { ...xungHoSan(NGUOI_NHAN[0].id, VUNG_MAC_DINH), ...kieu };
  const san = xungHoSan(n.id, v);
  const hop = (x: unknown, thay: string) => (typeof x === "string" && x.trim() && x.length <= XUNG_HO_TOI_DA ? x.trim() : thay);
  return { ...san, toi: hop(toi, san.toi), goi: hop(goi, san.goi), ...kieu };
}
export const LUA_CHON_MAC_DINH = docLuaChon(null);

export function docPhien(chuoi: string | null): Phien {
  const { ten, chuyen } = docDoiTuong(chuoi);
  const cat = (x: unknown, dai: number) => (typeof x === "string" ? x.slice(0, dai) : "");
  return { ten: cat(ten, TEN_TOI_DA), chuyen: cat(chuyen, CHUYEN_TOI_DA) };
}
export const PHIEN_MAC_DINH = docPhien(null);

export const CAU_MOI = ["Năm qua {g} đã giúp {t}", "Nhớ nhất lần", "{G} có tật là", "Sang năm {t} mong {g}"];

/** Nối câu mồi vào cuối chuyện đang kể. Trả null khi nối xong sẽ quá dài. */
export function noiCauMoi(chuyen: string, mau: string, x: XungHo): string | null {
  const cu = chuyen.trimEnd();
  const noi = !cu ? "" : /[\p{L}\p{M}\d]$/u.test(cu) ? ". " : " ";
  const moi = `${cu}${noi}${dien(mau, x)} `;
  return moi.length <= CHUYEN_TOI_DA ? moi : null;
}
