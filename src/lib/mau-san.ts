// Phần server của câu viết sẵn: bọc layCauSan, ưu tiên đúng giọng, bù văn xuôi khi thiếu thơ.
import type { KieuCau, MauCau } from "./chon-cau-san";
import { type CauSan, layCauSan } from "./kho";

const TOI_DA_MAU = 9;
/** Chừa chỗ cho ít nhất 3 câu văn xuôi, phòng khi thơ không khớp xưng hô ở trình duyệt. */
const TOI_DA_THO = 6;
const HET = 999;

/** Bạn thân thì phải thân: thiếu giọng thì bù câu dí dỏm trước, không mượn câu trang trọng (D-31). */
const hopNguoi = (nhom: string, c: CauSan) => !(nhom === "bt" && c.nhom !== "bt" && (c.giong === "kinh-trong" || c.giong === "xua"));
const hang = (nhom: string, giong: string, c: CauSan) => (c.giong === giong ? 0 : nhom === "bt" && c.giong === "di-dom" ? 1 : 2);

export function layMauSan(nhom: string, { the, giong }: KieuCau, daThay: string[] = []): MauCau[] {
  const lay = (loai: string) =>
    // Lấy hết rồi mới xếp. Cắt trước thì câu đúng giọng có thể bị loại ngẫu nhiên.
    layCauSan(nhom, loai, HET, daThay)
      .filter((c) => hopNguoi(nhom, c))
      .toSorted((a, b) => hang(nhom, giong, a) - hang(nhom, giong, b));
  const tho = the === "van-xuoi" || nhom === "tg" ? [] : lay(the).slice(0, TOI_DA_THO);
  return [...tho, ...lay("van-xuoi")].slice(0, TOI_DA_MAU).map(({ id, the, giong, chu }) => ({ id, the, giong, chu }));
}
