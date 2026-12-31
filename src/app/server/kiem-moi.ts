// Mã mời và chống gọi trùng, gọi dày. Chỉ nhớ trong bộ nhớ của từng máy chủ (D-07), không lưu đâu khác.
import "server-only";
import { createHash, timingSafeEqual } from "node:crypto";

const bam = (s: string) => createHash("sha256").update(s).digest();

/** MA_MOI trống hoặc chưa đặt thì không mã nào đúng, kể cả mã trống. */
export function dungMaMoi(ma: string): boolean {
  const that = process.env.MA_MOI?.trim();
  return !!that && timingSafeEqual(bam(ma.trim()), bam(that));
}

const MOT_PHUT = 60_000;
const NHO_MA = 10 * MOT_PHUT;
const TOI_DA_MOI_PHUT = 10; // cả nhà thường dùng chung một wifi, nên không đặt thấp hơn

const daThay = new Map<string, number>();
/** Trả true nếu mã này đã gửi trong 10 phút qua. */
export function laGuiTrung(id: string): boolean {
  const nay = Date.now();
  for (const [k, luc] of daThay) if (nay - luc > NHO_MA) daThay.delete(k);
  if (daThay.has(id)) return true;
  daThay.set(id, nay);
  return false;
}

const lanGoi = new Map<string, number[]>();
/** Trả true nếu địa chỉ mạng này đã gọi đủ 10 lần trong một phút. */
export function laGoiQuaDay(diaChi: string): boolean {
  const nay = Date.now();
  for (const [k, ds] of lanGoi) {
    const con = ds.filter((luc) => nay - luc < MOT_PHUT);
    if (con.length) lanGoi.set(k, con);
    else lanGoi.delete(k);
  }
  const ds = lanGoi.get(diaChi) ?? [];
  if (ds.length >= TOI_DA_MOI_PHUT) return true;
  lanGoi.set(diaChi, [...ds, nay]);
  return false;
}
