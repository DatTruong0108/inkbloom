// Lựa chọn vùng, người nhận, xưng hô nhớ trên máy. Dữ liệu đọc lên có thể cũ hoặc hỏng nên phải kiểm lại.
import { NGUOI_NHAN, VUNG, VUNG_MAC_DINH, type Vung, macDinh } from "./xung-ho";

export type LuaChon = { vung: Vung; nguoi: string; toi: string; goi: string };
export const XUNG_HO_TOI_DA = 30;

/** Xưng hô điền sẵn cho một người nhận ở một vùng. Mã người nhận lạ thì về người đầu danh sách. */
export function luaChonMoi(nguoi: string, vung: Vung): LuaChon {
  const n = NGUOI_NHAN.find((x) => x.id === nguoi) ?? NGUOI_NHAN[0];
  return { ...macDinh(n, vung), nguoi: n.id };
}
export const LUA_CHON_MAC_DINH = luaChonMoi(NGUOI_NHAN[0].id, VUNG_MAC_DINH);

export function docLuaChon(chuoi: string | null): LuaChon {
  let d: unknown;
  try {
    d = JSON.parse(chuoi ?? "null");
  } catch {
    return LUA_CHON_MAC_DINH;
  }
  if (typeof d !== "object" || d === null) return LUA_CHON_MAC_DINH;
  const { vung, nguoi, toi, goi } = d as Record<string, unknown>;
  const v = VUNG.find((x) => x === vung);
  const n = NGUOI_NHAN.find((x) => x.id === nguoi);
  if (!v || !n) return LUA_CHON_MAC_DINH;
  const san = luaChonMoi(n.id, v);
  const hop = (x: unknown, thay: string) => (typeof x === "string" && x.trim() && x.length <= XUNG_HO_TOI_DA ? x.trim() : thay);
  return { ...san, toi: hop(toi, san.toi), goi: hop(goi, san.goi) };
}
