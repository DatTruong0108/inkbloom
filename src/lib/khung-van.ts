// Khung vần: code chọn sẵn nhóm vần, AI chỉ được chọn tiếng gieo vần trong danh sách rồi mới viết câu.
// Ý tưởng: "chọn vần trước, viết sau". Kết quả vẫn phải qua lucBat/tuTuyet như thường.
import type { TheTho } from "./ghep-cau";

type NhomVan = { ngang: string[]; huyen: string[] };

/** Mỗi nhóm: mọi tiếng hiệp vần với nhau, nghĩa lành, dễ dùng cho lời chúc. Có test canh. */
export const KHO_VAN: NhomVan[] = [
  { ngang: ["xa", "hoa", "ca", "qua", "ta", "ba"], huyen: ["nhà", "già", "trà", "quà", "đà", "mà"] },
  { ngang: ["tay", "nay", "say", "bay", "may", "xoay"], huyen: ["đầy", "ngày", "vầy", "này", "bày", "thầy"] },
  { ngang: ["vui", "thôi", "đôi", "xuôi", "lui", "trôi"], huyen: ["mùi", "rồi", "ngồi", "hồi", "bồi", "đồi"] },
  { ngang: ["tươi", "nơi", "mai", "chơi", "ai", "khơi"], huyen: ["cười", "người", "trời", "đời", "lời", "dài"] },
  { ngang: ["xuân", "thân", "ân", "ban", "sân", "an"], huyen: ["gần", "tràn", "ngàn", "vần", "đàn", "lần"] },
  { ngang: ["sang", "thương", "vang", "hương", "trăng"], huyen: ["vàng", "đường", "nàng", "làng", "hàng", "bằng"] },
  { ngang: ["mong", "đông", "trông", "chung"], huyen: ["lòng", "nồng", "cùng", "hồng", "mùng", "dòng"] },
  { ngang: ["êm", "thêm", "đêm", "xem", "nem"], huyen: ["mềm", "thềm", "kèm", "niềm"] },
];

const mot = <T>(a: readonly T[]) => a[Math.floor(Math.random() * a.length)];
const haiNhom = () => {
  const a = mot(KHO_VAN);
  return [a, mot(KHO_VAN.filter((n) => n !== a))] as const;
};

/** Danh sách tiếng cho từng chỗ gieo vần, theo thứ tự đọc. */
export type KhungVan = Record<string, string[]>;

export function bocKhung(the: TheTho): KhungVan {
  const [a, b] = haiNhom();
  if (the === "tu-tuyet") {
    const ca = [...a.ngang, ...a.huyen];
    return { c1t7: ca, c2t7: ca, c4t7: ca };
  }
  // Câu 8: tiếng 6 và 8 phải một ngang, một huyền.
  const [d, e] = Math.random() < 0.5 ? (["ngang", "huyen"] as const) : (["huyen", "ngang"] as const);
  return { c1t6: [...a.ngang, ...a.huyen], c2t6: a[d], c2t8: b[e], c3t6: [...b.ngang, ...b.huyen], c4t6: b[d] };
}

/** JSON Schema cho responseJsonSchema. Gemini trả khóa đúng thứ tự schema, nên "van" đứng trước "cau". */
export const schemaTho = (khung: KhungVan, soBai = 6) => ({
  type: "object",
  properties: {
    bai: {
      type: "array",
      minItems: soBai,
      maxItems: soBai,
      items: {
        type: "object",
        properties: {
          van: {
            type: "object",
            properties: Object.fromEntries(Object.entries(khung).map(([k, v]) => [k, { type: "string", enum: v }])),
            required: Object.keys(khung),
          },
          cau: { type: "array", items: { type: "string" }, minItems: 4, maxItems: 4 },
        },
        required: ["van", "cau"],
      },
    },
  },
  required: ["bai"],
});

/** Dạng JSON cho prompt thường, không có khung vần. */
export const schemaThoThuong = (soBai = 6) => ({
  type: "object",
  properties: {
    bai: {
      type: "array",
      minItems: soBai,
      maxItems: soBai,
      items: {
        type: "object",
        properties: { cau: { type: "array", items: { type: "string" }, minItems: 4, maxItems: 4 } },
        required: ["cau"],
      },
    },
  },
  required: ["bai"],
});

/** Đoạn thêm vào prompt khi dùng khung vần. */
export const moTaKhung = (khung: KhungVan) =>
  `Với mỗi bài, chọn tiếng gieo vần trong "van" trước, không lặp tiếng trong một bài, rồi viết "cau" sao cho đúng tiếng đó nằm đúng chỗ.
${Object.keys(khung)
  .map((k) => `- ${k}: tiếng ${k[3]} của câu ${k[1]}`)
  .join("\n")}`;
