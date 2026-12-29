// Câu viết sẵn, dùng khi hết lượt AI. Bản production chỉ dùng câu đã duyệt.
import khoJson from "@/data/kho-cau.json";
import camNangJson from "@/data/cam-nang.json";
import { nhomDuCau } from "./dem-cau";
import type { Muc } from "./kiem-tra";
import { NHA_CO_TANG } from "./tinh-nang";

export type CauSan = { id: string; nhom: string; the: string; giong: string | null; chu: string; duyet: boolean };
export type CauHoi = { id: string; muc: Muc; hoi: string; dap: string[]; idDap: string[]; duyet: boolean };

const loc = <T extends { duyet: boolean }>(ds: T[]) => (process.env.NODE_ENV === "production" ? ds.filter((c) => c.duyet) : ds);
export const KHO = khoJson as CauSan[];
export const CAM_NANG = camNangJson as CauHoi[];
/** Nhóm người dùng được chọn: đủ câu đã duyệt và không thuộc tính năng đang tạm ẩn. */
export const nhomDangMo = () => nhomDuCau(KHO).filter((n) => NHA_CO_TANG || n !== "tg");
export const camNangDung = () => loc(CAM_NANG);

/** Lấy tối đa n câu khác nhau, thiếu thì mượn nhóm "dùng cho ai cũng được" (trừ nhà có tang). */
export function layCauSan(nhom: string, the: string, n = 3, daThay: string[] = []): CauSan[] {
  const tron = (ds: CauSan[]) =>
    ds
      .map((c) => ({ c, r: Math.random() }))
      .sort((a, b) => a.r - b.r)
      .map((x) => x.c);
  const hop = loc(KHO).filter((c) => c.the === the && !daThay.includes(c.id));
  const rieng = tron(hop.filter((c) => c.nhom === nhom));
  return [...rieng, ...(nhom === "tg" || nhom === "ch" ? [] : tron(hop.filter((c) => c.nhom === "ch")))].slice(0, n);
}
