// Bộ kiểm luật thơ lục bát và thất ngôn tứ tuyệt. Thuần TypeScript, không gọi AI.
export type Tieng = { chu: string; thanh: string; bt: "B" | "T"; van: string };
export type Loi = { dong: number; tieng: number; vi: string };
export type KetQua = { dong: Tieng[][]; loi: Loi[] };

const DAU: Record<string, string> = { "\u0300": "huyền", "\u0301": "sắc", "\u0309": "hỏi", "\u0303": "ngã", "\u0323": "nặng" };

export function tieng(chu: string): Tieng {
  let thanh = "ngang";
  let s = "";
  for (const c of chu.toLowerCase().normalize("NFD")) {
    if (DAU[c]) thanh = DAU[c];
    else s += c;
  }
  s = s.normalize("NFC");
  let van = s.replace(/^(ngh|ng|nh|ch|tr|th|ph|kh|gh|qu|gi(?=[aăâeêoôơuưy])|[bcdđghklmnpqrstvx])/, "");
  if (van === "") van = "i"; // "gì"
  van = van.replace(/^o(?=[aăe])|^u(?=[âêyơ])/, ""); // bỏ âm đệm: hoa → a
  return { chu, thanh, bt: thanh === "ngang" || thanh === "huyền" ? "B" : "T", van };
}

// Nhóm âm chính + âm cuối, để nhận ra vần thông (nhau – dâu)
function nhomVan(van: string): string {
  const m = van.match(/^([aăâeêioôơuưy]*?)(ng|nh|ch|[mnptc]|(?<=.)[iyou])?$/);
  const am = m ? m[1] : van;
  const cuoi = m?.[2] ?? "";
  const doi: Record<string, string> = { nh: "ng", ch: "t", c: "t", p: "t", o: "u" }; // y khác i: "đây" không vần với "đời"
  const k = doi[cuoi] ?? cuoi;
  if (/^(ia|ya)$/.test(van)) return "trước|";
  if (van === "a" || van === "ưa") return van; // không vần với nhau, cũng không vần với "ơ" (D-46)
  if (van === "ua") return "sau|";
  if (cuoi === "nh" || cuoi === "ch") return "trước|" + k; // anh, ênh, inh
  const n = /^(i|y|e|ê|iê|yê)$/.test(am) ? "trước" : /^(u|o|ô|uô)$/.test(am) ? "sau" : "giữa";
  return n + "|" + k;
}

export const hiepVan = (a: Tieng, b: Tieng) => a.van === b.van || nhomVan(a.van) === nhomVan(b.van);

/** Phần tốn thời gian nhất khi chấm. Chấm nhiều cách ghép từ cùng vài câu thì tách mỗi câu một lần, như ghepCau. */
export const tachDong = (tho: string) =>
  tho
    .split("\n")
    .map((d) => d.match(/[\p{L}\p{M}]+/gu) ?? [])
    .filter((d) => d.length)
    .map((d) => d.map(tieng));

function xetThanh(loi: Loi[], d: Tieng[], i: number, viTri: number, can: "B" | "T") {
  const t = d[viTri - 1];
  if (t && t.bt !== can) loi.push({ dong: i, tieng: viTri, vi: `Câu ${i + 1}, tiếng ${viTri} “${t.chu}” phải là thanh ${can === "B" ? "bằng" : "trắc"}` });
}

function xetVan(loi: Loi[], a: Tieng | undefined, b: Tieng | undefined, i: number, viTri: number) {
  if (a && b && !hiepVan(a, b)) loi.push({ dong: i, tieng: viTri, vi: `Câu ${i + 1}, tiếng ${viTri} “${b.chu}” không vần với “${a.chu}”` });
}

export const lucBat = (tho: string): KetQua => xetLucBat(tachDong(tho));
export function xetLucBat(D: Tieng[][]): KetQua {
  const loi: Loi[] = [];
  if (D.length < 2 || D.length % 2) loi.push({ dong: D.length - 1, tieng: 0, vi: "Số câu phải chẵn: một câu 6 rồi một câu 8" });
  D.forEach((d, i) => {
    const n = i % 2 ? 8 : 6;
    if (d.length !== n) {
      loi.push({ dong: i, tieng: 0, vi: `Câu ${i + 1} có ${d.length} tiếng, cần ${n}` });
      return;
    }
    (
      [
        [2, "B"],
        [4, "T"],
        [6, "B"],
        [8, "B"],
      ] as const
    ).forEach(([v, c]) => v <= n && xetThanh(loi, d, i, v, c));
    if (n === 8) {
      xetVan(loi, D[i - 1][5], d[5], i, 6);
      if (d[5].bt === "B" && d[5].thanh === d[7].thanh)
        loi.push({ dong: i, tieng: 8, vi: `Câu ${i + 1}, tiếng 6 và 8 trùng thanh ${d[7].thanh}, nghe bị ngang` });
    } else if (i) xetVan(loi, D[i - 1][7], d[5], i, 6);
  });
  return { dong: D, loi };
}

export const tuTuyet = (tho: string): KetQua => xetTuTuyet(tachDong(tho));
export function xetTuTuyet(D: Tieng[][]): KetQua {
  const loi: Loi[] = [];
  if (D.length !== 4) loi.push({ dong: D.length - 1, tieng: 0, vi: `Bài có ${D.length} câu, cần 4` });
  D.forEach((d, i) => d.length !== 7 && loi.push({ dong: i, tieng: 0, vi: `Câu ${i + 1} có ${d.length} tiếng, cần 7` }));
  if (loi.length) return { dong: D, loi };
  const nguoc = { B: "T", T: "B" } as const;
  const goc = D[0][1].bt; // tiếng 2 câu đầu quyết định luật
  // Niêm: câu 2 dính câu 3, câu 1 dính câu 4
  [goc, nguoc[goc], nguoc[goc], goc].forEach((c, i) => {
    xetThanh(loi, D[i], i, 2, c);
    xetThanh(loi, D[i], i, 4, nguoc[c]);
    xetThanh(loi, D[i], i, 6, c);
    xetThanh(loi, D[i], i, 7, i === 2 ? "T" : "B");
  });
  xetVan(loi, D[0][6], D[1][6], 1, 7);
  xetVan(loi, D[1][6], D[3][6], 3, 7);
  return { dong: D, loi };
}
