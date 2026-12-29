// Luật mượn câu và ngưỡng mở nhóm (D-08, D-31). Dùng chung cho app và scripts/kho.mjs.
// Node chạy thẳng file này, nên không import theo “@/” và chỉ dùng cú pháp kiểu xóa đi được.
export const NGUONG_MO = 3;
export const TEN_NHOM: Record<string, string> = {
  sep: "Sếp",
  dn: "Đồng nghiệp",
  bt: "Bạn thân",
  cr: "Crush",
  ob: "Ông bà",
  bm: "Ba má",
  hh: "Cô dì chú bác",
  ch: "Dùng cho ai cũng được",
  tg: "Nhà có tang",
};

type Cau = { nhom: string; the: string; giong: string | null; duyet: boolean };

/** Câu của chính nhóm, hoặc mượn của nhóm dùng chung. Nhà có tang không mượn. Bạn thân không mượn câu trang trọng. */
export const dungDuoc = (nhom: string, c: Cau): boolean =>
  c.nhom === nhom || (c.nhom === "ch" && nhom !== "tg" && !(nhom === "bt" && (c.giong === "kinh-trong" || c.giong === "xua")));

export const demDung = (kho: Cau[], nhom: string, the: string): number => kho.filter((c) => c.duyet && c.the === the && dungDuoc(nhom, c)).length;

/** Chỉ xét văn xuôi, vì thiếu thơ thì đã có văn xuôi bù (D-09). */
export const nhomDuCau = (kho: Cau[]): string[] => Object.keys(TEN_NHOM).filter((n) => demDung(kho, n, "van-xuoi") >= NGUONG_MO);
