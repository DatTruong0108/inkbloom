// Các luật kiểm bằng code. Mọi chữ AI viết ra phải qua kiemLoiChuc trước khi hiện.
import type { Vung, XungHo } from "./xung-ho";

const KIENG = "chết mất xui rủi tang đứt gãy vỡ bể lìa nợ nghèo thua tàn rụng"
  .split(" ")
  .concat("trắng tay", "qua đời", "từ trần", "tạ thế", "khuất núi", "đám ma");
const KIENG_VUNG: Record<Vung, string[]> = { bac: [], trung: ["đu đủ"], nam: ["chuối", "cam", "lê"] };
/** Không tự nhắc, trừ khi người dùng đã kể. */
const NHAY_CAM = ["cưới", "sinh con", "em bé", "có bầu", "cân nặng", "mập", "béo", "lương", "có tin vui"];
export const CAU_QUEN = ["vạn sự như ý", "an khang thịnh vượng", "tấn tài tấn lộc", "phát tài phát lộc", "sức khỏe dồi dào"];
const NGOI = ["con", "cháu", "em", "anh", "chị", "mình", "tao", "tôi"];

const chuan = (s: string) =>
  " " +
  (
    s
      .normalize("NFC")
      .toLowerCase()
      .match(/[\p{L}\d]+/gu) ?? []
  ).join(" ") +
  " ";
const co = (vanBan: string, cum: string) => vanBan.includes(` ${cum} `);

/** `chu` có chứa cụm này không, không tính chữ hoa và dấu câu. */
export const coCum = (chu: string, cum: string) => chuan(chu).includes(chuan(cum));

export const demTu = (s: string) => (s.match(/[\p{L}\p{M}\d]+/gu) ?? []).length;
export const TOI_THIEU_TU = 10;

/** Trả về danh sách lỗi, rỗng là đạt. `chuyen` là câu chuyện người dùng kể. */
export function kiemLoiChuc(loi: string, x: XungHo, chuyen = ""): string[] {
  const v = chuan(loi);
  const c = chuan(chuyen);
  const ra: string[] = [];
  for (const k of [...KIENG, ...KIENG_VUNG[x.vung]]) if (co(v, k)) ra.push(`Có từ kiêng “${k}”`);
  for (const k of NHAY_CAM) if (co(v, k) && !co(c, k)) ra.push(`Tự nhắc chuyện “${k}” mà người dùng không kể`);
  for (const p of NGOI) {
    if (p === x.toi.toLowerCase() || p === x.goi.toLowerCase()) continue;
    if (new RegExp(`(?<!con |các |anh |chị ) ${p} (kính chúc|chúc|cảm ơn|xin|mong) `, "u").test(v)) ra.push(`Tự xưng “${p}”, phải là “${x.toi}”`);
  }
  if (/[{}[\]]/.test(loi.replaceAll("{ten}", ""))) ra.push("Còn sót mã chưa thay");
  return ra;
}

export const demCauQuen = (cacBan: string[]) => cacBan.filter((b) => CAU_QUEN.some((q) => co(chuan(b), q))).length;

/** Mức nhạy cảm của câu hỏi họ hàng: 0 nhẹ, 1 cẩn thận, 2 chạm nỗi đau. */
export type Muc = 0 | 1 | 2;
const MUC2 = [
  "có con",
  "sinh con",
  "sinh thêm",
  "em bé",
  "có bầu",
  "có thai",
  "mang thai",
  "hiếm muộn",
  "sảy",
  "ly hôn",
  "li hôn",
  "ly dị",
  "bỏ nhau",
  "bỏ chồng",
  "bỏ vợ",
  "bệnh",
  "ung thư",
  "trầm cảm",
  "qua đời",
  "mất",
  "đồng tính",
  "gay",
  "les",
  "chuyển giới",
];
const MUC1 = ["mập", "béo", "ốm", "gầy", "xấu", "mụn", "sạm", "thất nghiệp", "nghỉ việc", "đi làm", "con nhà người ta", "bằng tuổi"];
export function doMuc(cauHoi: string): Muc {
  const v = chuan(cauHoi);
  return MUC2.some((k) => co(v, k)) ? 2 : MUC1.some((k) => co(v, k)) ? 1 : 0;
}
/** Code và AI lệch nhau thì lấy mức nhạy cảm hơn. */
export const mucCuoi = (code: Muc, ai: Muc, khongMuonDua = false): Muc => (khongMuonDua ? 2 : (Math.max(code, ai) as Muc));
export const GIONG_THEO_MUC: Record<Muc, string[]> = { 0: ["Lễ phép", "Lươn lẹo", "Xéo xắt"], 1: ["Lễ phép", "Lươn lẹo"], 2: ["Đáp nhẹ", "Giữ ranh giới"] };
