// Chọn 3 câu viết sẵn ở trình duyệt. Không import kho.ts, để kho câu không lọt vào JavaScript gửi xuống máy.
import { trungY } from "./chon-ban";
import { demCauQuen } from "./kiem-tra";
import type { The } from "./lua-chon";
import type { Giong } from "./prompt";
import { type XungHo, dien } from "./xung-ho";

/** Mẫu còn mã {t} {g}, đúng những gì API trả về. */
export type MauCau = { id: string; the: string; giong: string | null; chu: string };
export type KieuCau = { the: The; giong: Giong };

const TIENG_GOI = "anh chị cô chú bác ba má mẹ bố ông bà cậu dì dượng thím mợ bạn mày".split(" ");
const TIENG_XUNG = ["con", "cháu", "tao"];
/** “em” khi là người viết, khi là người nhận, code không phân biệt được nên luôn bỏ. */
const TIENG_MO_HO = ["em"];
const CAP_GOI = [
  "ông bà",
  "ba má",
  "ba mẹ",
  "bố mẹ",
  "anh chị",
  "anh em",
  "chị em",
  "cô chú",
  "cô dượng",
  "cô bác",
  "chú thím",
  "chú bác",
  "cậu mợ",
  "dì dượng",
  "bác dượng",
];
const KHONG_PHAI_XUNG_HO = /con cháu|cháu con|má thắm/g;
const tachTieng = (s: string): string[] =>
  s
    .normalize("NFC")
    .toLowerCase()
    .match(/\p{L}+/gu) ?? [];

/** Thơ ghi cứng cách gọi thì phải khớp hẳn với cặp đang chọn. Không chắc thì coi là không khớp. */
export function khopXungHo(chu: string, x: XungHo): boolean {
  const tieng = tachTieng(chu.normalize("NFC").toLowerCase().replace(KHONG_PHAI_XUNG_HO, " "));
  const goi = tachTieng(x.goi);
  const cap = CAP_GOI.find((c) => goi.slice(0, 2).join(" ") === c);
  const can = cap ? cap.split(" ") : goi.slice(0, 1);
  const goiTrongTho = TIENG_GOI.filter((t) => tieng.includes(t));
  const xungTrongTho = TIENG_XUNG.filter((t) => tieng.includes(t));
  return (
    !TIENG_MO_HO.some((t) => tieng.includes(t)) &&
    (!goiTrongTho.length || (goiTrongTho.length === can.length && can.every((t) => goiTrongTho.includes(t)))) &&
    xungTrongTho.every((t) => t === tachTieng(x.toi)[0])
  );
}

/** Câu chưa thấy trước, rồi đúng thể, rồi đúng giọng. Còn lại giữ thứ tự server đã xếp. */
export function xepMau(mau: MauCau[], daThay: string[], k: KieuCau): MauCau[] {
  const hang = (c: MauCau) => (daThay.includes(c.id) ? 4 : 0) + (c.the === k.the ? 0 : 2) + (c.giong === null || c.giong === k.giong ? 0 : 1);
  return [...mau].sort((a, b) => hang(a) - hang(b));
}

/** Lấy câu dùng được với cặp xưng hô này cho đủ 3, tối đa một câu có câu quen. `da`: chữ của các bản AI đã hiện. */
export function chonBa(mau: MauCau[], x: XungHo, da: string[] = []): MauCau[] {
  const ra: MauCau[] = [];
  for (const c of mau) {
    if (da.length + ra.length >= 3) break;
    if (c.the !== "van-xuoi" && !khopXungHo(c.chu, x)) continue;
    const chu = dien(c.chu, x);
    if (da.some((d) => trungY(d, chu))) continue;
    const moi = [...da, ...ra.map((m) => dien(m.chu, x)), chu];
    if (demCauQuen(moi) <= 1 && new Set(moi).size === moi.length) ra.push(c);
  }
  return ra;
}

/** Nói thật khi câu đưa ra không đúng thể hoặc giọng đã chọn. */
export function ghiChuThieu(ba: MauCau[], k: KieuCau): string | null {
  if (k.the !== "van-xuoi") {
    const soTho = ba.filter((c) => c.the === k.the).length;
    if (soTho === ba.length) return null;
    return soTho ? "Chưa đủ thơ viết sẵn cho người này, gửi bạn thêm lời văn xuôi." : "Chưa có thơ viết sẵn cho người này, gửi bạn lời văn xuôi.";
  }
  return ba.every((c) => c.giong === k.giong) ? null : "Chưa đủ câu đúng giọng này, gửi bạn thêm giọng khác.";
}
