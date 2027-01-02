// Sửa thơ theo từng câu: AI đưa nhiều phương án cho câu sai, code thử mọi cách ghép và lấy cách đúng luật.
import { z } from "zod";
import { LUAT_NGHIA, LUAT_THO, luatCumTranh, luatKieng, luatXungHo, type YeuCau } from "./prompt";
import { lucBat, tachDong, type Loi, type Tieng, tuTuyet, xetLucBat, xetTuTuyet } from "./tho";

export type TheTho = "luc-bat" | "tu-tuyet";
export const chamTho = (the: TheTho, cau: string[]): Loi[] => (the === "luc-bat" ? lucBat : tuTuyet)(cau.join("\n")).loi;

/** Các câu cần xin phương án (số thứ tự từ 0). Lỗi vần thì xin cả câu phải vần cùng, để dễ khớp. */
export function cauCanSua(loi: Loi[]): number[] {
  const s = new Set<number>();
  for (const l of loi) {
    // Sai số tiếng thì tho.ts bỏ qua các lỗi khác, nên không biết còn câu nào sai.
    if (l.tieng === 0) return [0, 1, 2, 3];
    s.add(l.dong);
    // Vần ở tiếng 7 là tứ tuyệt: câu 4 vần với câu 2, không phải câu 3.
    if (l.vi.includes("không vần") && l.dong > 0) s.add(l.dong - (l.tieng === 7 && l.dong === 3 ? 2 : 1));
  }
  return [...s].sort((a, b) => a - b);
}

/** Trả danh sách lỗi ngoài luật thơ (từ kiêng, xưng hô), rỗng là đạt. */
export type KiemChu = (chu: string) => string[];
/** `y`: ý của từng câu, chỉ có ở cách viết ý trước. */
export type BaiSua = { cau: string[]; loi: string[]; canSua: number[]; y?: string[] };

/** Chấm một bài đủ 4 câu. `loi` rỗng là đạt. */
export function soatBai(the: TheTho, cau: string[], kiem: KiemChu): BaiSua & { saiSoTieng: boolean } {
  const loiTho = chamTho(the, cau);
  const loiChu = kiem(cau.join("\n"));
  const cauDinh = cau.flatMap((c, i) => (kiem(c).length ? [i] : []));
  const canSua = loiChu.length && !cauDinh.length ? [0, 1, 2, 3] : [...new Set([...cauCanSua(loiTho), ...cauDinh])].sort((a, b) => a - b);
  return { cau, loi: [...loiTho.map((l) => l.vi), ...loiChu], canSua, saiSoTieng: loiTho.some((l) => l.tieng === 0) };
}

/** Một câu thơ phải nằm trên đúng một dòng. Lọt xuống dòng thì bài thành 5, 6 câu mà lucBat vẫn cho qua. */
export const laMotDong = (cau: string) => cau.trim() !== "" && !/[\r\n\u2028\u2029]/.test(cau.trim());

const TOI_DA_PHUONG_AN = 12; // hai vòng, mỗi vòng 6

/**
 * Ghép phương án vào bài gốc. Ưu tiên giữ nhiều câu gốc nhất.
 * `dat` là bộ kiểm khác (từ kiêng, xưng hô), chạy trên cả bài. Không có cách nào đạt thì trả null.
 * Có thể phải thử 13⁴ cách, và server đứng chờ trong lúc đó, nên mỗi câu chỉ tách tiếng một lần.
 */
export function ghepCau(the: TheTho, cau: string[], phuongAn: Record<number, string[]>, dat: (bai: string) => boolean = () => true): string[] | null {
  const xet = the === "luc-bat" ? xetLucBat : xetTuTuyet;
  let ds: { cau: string[]; tieng: Tieng[][]; thay: number }[] = [{ cau: [], tieng: [], thay: 0 }];
  cau.forEach((goc, i) => {
    const chon = [goc, ...(phuongAn[i] ?? []).filter(laMotDong).slice(0, TOI_DA_PHUONG_AN)].map((c, j) => ({
      chu: c.trim(),
      tieng: tachDong(c),
      thay: j ? 1 : 0,
    }));
    ds = ds.flatMap((d) => chon.map((c) => ({ cau: [...d.cau, c.chu], tieng: [...d.tieng, ...c.tieng], thay: d.thay + c.thay })));
  });
  ds.sort((a, b) => a.thay - b.thay);
  return ds.find((d) => !xet(d.tieng).loi.length && dat(d.cau.join("\n")))?.cau ?? null;
}

export const SO_PHUONG_AN = 6;

/** Xin phương án cho nhiều bài trong một lượt gọi. Số bài và số câu trong prompt đếm từ 1. */
export const promptPhuongAn = (the: TheTho, bai: BaiSua[], y: Pick<YeuCau, "xungHo" | "tranh">, n = SO_PHUONG_AN) => {
  const { toi, goi, vung } = y.xungHo;
  const luat = [
    `Người gửi tự xưng "${toi}", gọi người nhận là "${goi}". Chỉ dùng đúng cặp này.`,
    "Giữ ý của câu gốc. Không nhắc thêm chuyện mà bài gốc không có. Không gọi tên riêng của người nhận.",
    ...luatKieng(vung),
    luatCumTranh(y.tranh),
    ...(the === "luc-bat" ? luatXungHo(y.xungHo) : []),
    "Các phương án của một câu nên kết thúc bằng những tiếng khác nhau, có cả thanh ngang lẫn thanh huyền nếu chỗ đó cần thanh bằng.",
  ].filter(Boolean);
  return `Các bài thơ chúc Tết dưới đây có vài câu sai. Không viết lại cả bài, chỉ đưa phương án thay cho từng câu được nêu.

${bai
  .map(
    (b, i) => `Bài ${i + 1}
${b.cau.map((c, j) => `Câu ${j + 1}: ${c}${b.y?.[j] ? ` (ý: ${b.y[j]})` : ""}`).join("\n")}
Lỗi:
${b.loi.map((l) => "- " + l).join("\n")}
Cần phương án cho câu ${b.canSua.map((j) => j + 1).join(", ")}.`,
  )
  .join("\n\n")}

${LUAT_THO[the]}
${bai.some((b) => b.y) ? `\nLuật về nghĩa. Câu thay phải kể đúng ý đã ghi và đọc liền mạch với các câu còn lại:\n${LUAT_NGHIA}\n` : ""}
Luật chung:
${luat.map((l) => "- " + l).join("\n")}

Với mỗi câu cần phương án, đưa ${n} phương án khác nhau. Mỗi phương án là trọn một câu thơ. Ghi đúng số bài và số câu như trên.`;
};

export const schemaPhuongAn = (soBai: number, n = SO_PHUONG_AN) => ({
  type: "object",
  properties: {
    sua: {
      type: "array",
      items: {
        type: "object",
        properties: {
          bai: { type: "integer", minimum: 1, maximum: soBai },
          cau: { type: "integer", minimum: 1, maximum: 4 },
          phuongAn: { type: "array", items: { type: "string" }, minItems: n, maxItems: n },
        },
        required: ["bai", "cau", "phuongAn"],
      },
    },
  },
  required: ["sua"],
});

const MotMuc = z.object({ bai: z.number().int(), cau: z.number().int(), phuongAn: z.array(z.unknown()) });

/** Đọc JSON phương án, trả theo từng bài đã gửi. Ghép theo số bài và số câu, bỏ mọi thứ không xin. */
export function docPhuongAn(json: unknown, bai: Pick<BaiSua, "canSua">[]): Record<number, string[]>[] {
  const ra = bai.map(() => ({}) as Record<number, string[]>);
  const sua = z.object({ sua: z.array(z.unknown()) }).safeParse(json);
  for (const muc of sua.data?.sua ?? []) {
    const m = MotMuc.safeParse(muc).data;
    if (!m || !bai[m.bai - 1]?.canSua.includes(m.cau - 1)) continue;
    const cu = ra[m.bai - 1][m.cau - 1] ?? [];
    const moi = m.phuongAn.filter((p): p is string => typeof p === "string" && laMotDong(p));
    ra[m.bai - 1][m.cau - 1] = [...new Set([...cu, ...moi])].slice(0, SO_PHUONG_AN);
  }
  return ra;
}
