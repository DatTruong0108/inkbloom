// Tách lời chúc thành cụm để chạm, và giữ danh sách cụm người dùng không ưng (G1-20).
import { coCum, demTu } from "./kiem-tra";
import { giauTen } from "./ten-nguoi";

const CUM_DAI_NHAT = 6;
export const SO_CUM_TOI_DA = 20;
export const CUM_TOI_DA = 60;
/** Chỉ chữ, số và mã {ten}, vì các cụm này đi thẳng vào prompt. */
export const DANG_CUM = /^(?:\{ten\}|[\p{L}\p{M}\p{N}]+)(?: (?:\{ten\}|[\p{L}\p{M}\p{N}]+))*$/u;

/** Tiếng lời chúc nào cũng có. Gạch riêng chúng thì gần như bản nào sau đó cũng bị loại. */
const TIENG_CHUNG = new Set(
  "em anh chị con cháu cô chú bác ba má mẹ bố cha ông bà dì dượng thím mợ cậu mình tao mày bạn sếp thầy tôi tui chúc kính mong cảm ơn xin một năm nay mới tết này sang nha nhé và thì là cho để {ten}".split(
    " ",
  ),
);
const cacTieng = (s: string): string[] => s.normalize("NFC").match(/\{ten\}|[\p{L}\p{M}\p{N}]+/gu) ?? [];
const laChung = (t: string) => cacTieng(t).every((x) => TIENG_CHUNG.has(x.toLowerCase()));

/** Cắt ngay trước các tiếng này thì cụm đọc tròn ý hơn. */
const TIENG_NOI = new Set("vì và để cho nhưng mà rồi với thì khi lúc nếu".split(" "));
/** Chỗ cắt gần `i` nhất, được lệch một tiếng để rơi vào trước tiếng nối. */
const choCat = (v: { cum: string }[], i: number) => [i, i + 1, i - 1].find((k) => TIENG_NOI.has(v[k]?.cum.toLowerCase())) ?? i;

/** `cum` là chữ hiện trên nút, `noi` là khoảng trắng theo sau. Nối hết lại thì ra đúng câu gốc. */
export type Manh = { cum: string; noi: string };

export function tachCum(chu: string): Manh[] {
  const tieng = [...chu.matchAll(/(\S+)(\s*)/g)].map((m) => ({ cum: m[1], noi: m[2] }));
  const ghep = (ds: Manh[]): Manh => ({ cum: ds.map((t, i) => t.cum + (i < ds.length - 1 ? t.noi : "")).join(""), noi: ds.at(-1)!.noi });

  // Cắt theo dấu câu và chỗ xuống dòng.
  const ve: Manh[][] = [[]];
  for (const t of tieng) {
    ve.at(-1)!.push(t);
    if (/[,.;:!?…]["”’)]*$/.test(t.cum) || t.noi.includes("\n")) ve.push([]);
  }

  // Vế dài thì chia đều. Phần mở đầu chung chung dính vào cụm đầu, không tính vào độ dài.
  const cum: Manh[] = [];
  for (const v of ve) {
    if (!v.length) continue;
    let dau = v.findIndex((t) => !laChung(t.cum));
    if (dau < 0) dau = 0;
    const soCum = Math.ceil((v.length - dau) / CUM_DAI_NHAT);
    const moc = Array.from({ length: soCum + 1 }, (_, i) =>
      i === 0 ? 0 : i === soCum ? v.length : choCat(v, dau + Math.round(((v.length - dau) * i) / soCum)),
    );
    for (let i = 0; i < soCum; i++) cum.push(ghep(v.slice(moc[i], moc[i + 1])));
  }

  // Mẩu quá ngắn hoặc quá chung thì ghép vào cụm sau, cụm cuối thì ghép vào cụm trước.
  const nho = (m: Manh) => demTu(m.cum) < 2 || laChung(m.cum);
  const ra: Manh[] = [];
  for (const m of cum) {
    const truoc = ra.at(-1);
    if (truoc && nho(truoc)) ra[ra.length - 1] = ghep([truoc, m]);
    else ra.push(m);
  }
  if (ra.length > 1 && nho(ra.at(-1)!)) ra.push(ghep(ra.splice(-2)));
  return ra;
}

/** Cắt cho vừa mức server nhận, không cắt giữa tiếng. */
const catVua = (tieng: string[]) => {
  let ra = "";
  for (const t of tieng) {
    if (ra.length + t.length + 1 > CUM_TOI_DA) break;
    ra += (ra && " ") + t;
  }
  return ra;
};

/** Cụm để nhớ và gửi đi: tên thành {ten}, bỏ dấu câu và phần mở đầu chung chung. Rỗng nghĩa là không có gì để tránh. */
export function cumTranh(cum: string, ten: string): string {
  const tieng = cacTieng(giauTen(cum, ten));
  let dau = 0;
  while (dau < tieng.length && TIENG_CHUNG.has(tieng[dau].toLowerCase())) dau++;
  return catVua(tieng.length - dau >= 2 ? tieng.slice(dau) : tieng);
}

/** Hai cách viết của cùng một cụm: khác chữ hoa vẫn là một. */
const cung = (a: string, b: string) => a.toLowerCase() === b.toLowerCase();
export const coTrongTranh = (tranh: string[], cum: string) => tranh.some((t) => cung(t, cum));
export const boTranh = (tranh: string[], cum: string) => tranh.filter((t) => !cung(t, cum));
/** Đầy thì bỏ cụm cũ nhất. */
export const themTranh = (tranh: string[], cum: string) => (cum ? [...boTranh(tranh, cum), cum].slice(-SO_CUM_TOI_DA) : tranh);

/** Lời chúc có chứa cụm nào đang tránh không. */
export const dinhTranh = (chu: string, tranh: readonly string[]) => tranh.some((t) => coCum(chu, t));

/** Danh sách nhớ trên máy có thể cũ hoặc hỏng, nên phải kiểm lại từng cụm. */
export function docTranh(chuoi: string | null): string[] {
  let d: unknown;
  try {
    d = JSON.parse(chuoi ?? "[]");
  } catch {
    return []; // không phải JSON thì coi như chưa nhớ gì
  }
  if (!Array.isArray(d)) return [];
  return d.filter((t): t is string => typeof t === "string" && t.length <= CUM_TOI_DA && DANG_CUM.test(t)).slice(-SO_CUM_TOI_DA);
}
