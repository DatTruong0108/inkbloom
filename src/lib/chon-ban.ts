// Quyết định giữ hay bỏ từng bản văn xuôi AI viết, theo thứ tự nhận được (D-05).
import { demCauQuen, kiemLoiChuc } from "./kiem-tra";
import { dinhTranh } from "./tach-cum";
import type { XungHo } from "./xung-ho";

const SO_BAN = 3;

const cacTieng = (chu: string) =>
  chu
    .normalize("NFC")
    .toLowerCase()
    .match(/[\p{L}\d]+/gu) ?? [];
const cumHai = (chu: string) => {
  const t = cacTieng(chu);
  return new Set(t.length < 2 ? t : t.slice(1).map((x, i) => `${t[i]} ${x}`));
};

/** Trùng quá nửa số cụm hai tiếng. Tính theo bản ngắn hơn, để bản ngắn chép một phần bản dài cũng bị bắt. */
export function trungY(a: string, b: string): boolean {
  const [ngan, dai] = [cumHai(a), cumHai(b)].sort((x, y) => x.size - y.size);
  return [...ngan].filter((c) => dai.has(c)).length > ngan.size / 2;
}

/** Bộ chọn cho một lần bấm. AI đổi model giữa chừng thì vẫn dùng tiếp bộ này, để bản đã hiện không bị lặp. */
export function taoBoChon({ xungHo, chuyen, tranh = [] }: { xungHo: XungHo; chuyen: string; tranh?: string[] }) {
  const giu: string[] = [];
  const du = () => giu.length >= SO_BAN;
  return {
    /** Trả bản đã gọn khoảng trắng nếu giữ, null nếu bỏ. */
    nhan(ban: unknown): string | null {
      if (du() || typeof ban !== "string") return null;
      const chu = ban.trim();
      if (!chu || kiemLoiChuc(chu, xungHo, chuyen).length || dinhTranh(chu, tranh)) return null;
      if (demCauQuen([...giu, chu]) > 1 || giu.some((g) => trungY(g, chu))) return null;
      giu.push(chu);
      return chu;
    },
    du,
    daChon: (): readonly string[] => giu,
  };
}
