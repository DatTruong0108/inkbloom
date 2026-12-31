// Khung vần: code chọn sẵn nhóm vần, AI chỉ được chọn tiếng gieo vần trong danh sách rồi mới viết câu.
// Ý tưởng: "chọn vần trước, viết sau". Kết quả vẫn phải qua lucBat/tuTuyet như thường.
import type { TheTho } from "./ghep-cau";

type NhomVan = { ngang: string[]; huyen: string[] };

/** Mỗi nhóm: mọi tiếng hiệp vần với nhau, nghĩa lành, dễ dùng cho lời chúc. Có test canh. */
export const KHO_VAN: NhomVan[] = [
  { ngang: ["xa", "hoa", "qua", "ta", "ra", "ca"], huyen: ["nhà", "già", "trà", "quà", "là", "mà", "hòa", "đà", "và"] },
  { ngang: ["tay", "nay", "bay", "may", "hay", "đây", "ngay", "xây", "cây", "mây"], huyen: ["đầy", "ngày", "vầy", "này", "thầy", "bày"] },
  {
    ngang: ["tươi", "nơi", "mai", "chơi", "ai", "khơi", "vơi", "hai", "vai"],
    huyen: ["cười", "người", "trời", "đời", "lời", "dài", "ngoài", "mời", "mười", "ngời"],
  },
  { ngang: ["vui", "thôi", "đôi", "trôi", "xuôi", "tôi", "xôi"], huyen: ["rồi", "ngồi", "hồi", "mùi", "bùi", "nồi"] },
  { ngang: ["xuân", "thân", "sân", "an", "ăn", "lan", "chan", "ngân"], huyen: ["gần", "tràn", "ngàn", "lần", "bàn", "đàn", "vườn", "dần"] },
  {
    ngang: ["sang", "thương", "vang", "hương", "trăng", "mang", "phương", "trang"],
    huyen: ["vàng", "đường", "làng", "hàng", "bằng", "trường", "nhường", "sàng"],
  },
  { ngang: ["mong", "đông", "trông", "chung", "xong", "trong", "công", "không"], huyen: ["lòng", "cùng", "hồng", "nồng", "mùng", "dòng", "vòng", "phòng"] },
  { ngang: ["nhau", "sau", "lâu", "đâu", "câu", "trao", "sao", "bao", "cao", "mau"], huyen: ["vào", "nào", "đầu", "chào", "màu", "giàu", "cầu"] },
  { ngang: ["xanh", "tranh", "thanh", "xinh", "nhanh"], huyen: ["mình", "tình", "đình", "lành", "cành", "dành", "hành"] },
  { ngang: ["êm", "thêm", "đêm", "xem"], huyen: ["thềm", "niềm"] },
];

const mot = <T>(a: readonly T[]) => a[Math.floor(Math.random() * a.length)];

/** Danh sách tiếng cho từng chỗ gieo vần, theo thứ tự đọc. */
export type KhungVan = Record<string, string[]>;

export function bocKhung(the: TheTho, a = mot(KHO_VAN)): KhungVan {
  const b = mot(KHO_VAN.filter((n) => n !== a));
  if (the === "tu-tuyet") {
    const ca = [...a.ngang, ...a.huyen];
    return { c1t7: ca, c2t7: ca, c4t7: ca };
  }
  // Câu 8: tiếng 6 và 8 phải một ngang, một huyền.
  const [d, e] = Math.random() < 0.5 ? (["ngang", "huyen"] as const) : (["huyen", "ngang"] as const);
  return { c1t6: [...a.ngang, ...a.huyen], c2t6: a[d], c2t8: b[e], c3t6: [...b.ngang, ...b.huyen], c4t6: b[d] };
}

/** Mỗi bài một khung, mở đầu bằng một nhóm vần khác nhau để các bài bớt giống nhau. */
export function bocCacKhung(the: TheTho, soBai: number): KhungVan[] {
  const con = [...KHO_VAN];
  return Array.from({ length: soBai }, () => bocKhung(the, con.splice(Math.floor(Math.random() * con.length), 1)[0]));
}

const schemaVan = (khung: KhungVan) => ({
  type: "object",
  properties: Object.fromEntries(Object.entries(khung).map(([k, v]) => [k, { type: "string", enum: v }])),
  required: Object.keys(khung),
});
const BON_CHUOI = { type: "array", items: { type: "string" }, minItems: 4, maxItems: 4 };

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
          van: schemaVan(khung),
          cau: BON_CHUOI,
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
        properties: { cau: BON_CHUOI },
        required: ["cau"],
      },
    },
  },
  required: ["bai"],
});

/** Cách d: ý trước, vần sau. Thứ tự khóa là thứ tự AI viết ra, mỗi bài một khung vần riêng. */
export const schemaYTruoc = (cacKhung: KhungVan[]) => ({
  type: "object",
  properties: {
    bai: {
      type: "array",
      minItems: cacKhung.length,
      maxItems: cacKhung.length,
      prefixItems: cacKhung.map((khung) => ({
        type: "object",
        properties: { y: BON_CHUOI, van: schemaVan(khung), cau: BON_CHUOI, dienXuoi: { type: "string" }, roNghia: { type: "string", enum: ["ro", "toi"] } },
        required: ["y", "van", "cau", "dienXuoi", "roNghia"],
      })),
    },
  },
  required: ["bai"],
});

const viTri = (khung: KhungVan) =>
  Object.keys(khung)
    .map((k) => `- ${k}: tiếng ${k[3]} của câu ${k[1]}`)
    .join("\n");

/** Đoạn dặn thứ tự làm bài cho cách d. */
export const moTaYTruoc = (khung: KhungVan) =>
  `Với mỗi bài, làm đúng thứ tự:
1. "y": 4 câu nói bình thường, mỗi câu dưới 12 tiếng, nói câu thơ đó sẽ kể gì.
2. "van": chọn tiếng gieo vần hợp với "y", không lặp tiếng trong một bài.
3. "cau": 4 câu thơ kể đúng "y", đặt tiếng đã chọn vào đúng chỗ.
4. "dienXuoi": kể lại cả bài bằng một câu văn xuôi, chỉ dựa vào "cau".
5. "roNghia": "ro" nếu người chưa biết chuyện đọc một lần là hiểu, không thì "toi".
Chỗ của từng tiếng trong "van":
${viTri(khung)}`;

/** Đoạn thêm vào prompt khi dùng khung vần. */
export const moTaKhung = (khung: KhungVan) =>
  `Với mỗi bài, chọn tiếng gieo vần trong "van" trước, không lặp tiếng trong một bài, rồi viết "cau" sao cho đúng tiếng đó nằm đúng chỗ.
${viTri(khung)}`;
