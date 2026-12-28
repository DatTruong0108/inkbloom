// Thiệp nằm gọn trong đường link: nén nội dung vào URL, không cần database.
import LZ from "lz-string";

export type Thiep = { v: 1; nen: string; tieuDe: string; dong: string[]; ky: string };
const TOI_DA = { tieuDe: 60, dong: 400, soDong: 8, ky: 60, ma: 4000 };

export const maHoa = (t: Thiep) => LZ.compressToEncodedURIComponent(JSON.stringify([t.v, t.nen, t.tieuDe, t.dong, t.ky]));

/** Link do người khác gửi có thể bị sửa, nên kiểm từng trường. Sai thì trả null. */
export function giaiMa(ma: string): Thiep | null {
  if (!ma || ma.length > TOI_DA.ma) return null;
  try {
    const a: unknown = JSON.parse(LZ.decompressFromEncodedURIComponent(ma) || "null");
    if (!Array.isArray(a) || a[0] !== 1) return null;
    const [, nen, tieuDe, dong, ky] = a;
    const chu = (x: unknown, n: number): x is string => typeof x === "string" && x.length <= n;
    if (!chu(nen, 40) || !/^[a-z0-9-]+$/.test(nen) || !chu(tieuDe, TOI_DA.tieuDe) || !chu(ky, TOI_DA.ky)) return null;
    if (!Array.isArray(dong) || dong.length < 1 || dong.length > TOI_DA.soDong || !dong.every((d) => chu(d, TOI_DA.dong))) return null;
    return { v: 1, nen, tieuDe, dong, ky };
  } catch {
    return null;
  }
}
