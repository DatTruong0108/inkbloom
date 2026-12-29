// Vùng miền, xưng hô và cách điền mẫu câu. Mặc định miền Nam.
export const VUNG = ["bac", "trung", "nam"] as const;
export type Vung = (typeof VUNG)[number];
export const VUNG_MAC_DINH: Vung = "nam";
export const TEN_VUNG: Record<Vung, string> = { bac: "Bắc", trung: "Trung", nam: "Nam" };

/** goi, toi: giá trị điền sẵn, người dùng luôn sửa được. nhom: nhóm trong kho-cau.json */
export type NguoiNhan = { id: string; ten: string; hoHang: boolean; nhom: string; goi: Record<Vung, string>; toi: Record<Vung, string> };

const deu = (s: string): Record<Vung, string> => ({ bac: s, trung: s, nam: s });
const CHAU: Record<Vung, string> = { bac: "cháu", trung: "con", nam: "con" };
const ho = (id: string, ten: string, bac: string, trung: string, nam: string, nhom = "hh", toi = CHAU): NguoiNhan => ({
  id,
  ten,
  hoHang: true,
  nhom,
  goi: { bac, trung, nam },
  toi,
});
const ngoai = (id: string, ten: string, goi: string, toi: string, nhom: string): NguoiNhan => ({ id, ten, hoHang: false, nhom, goi: deu(goi), toi: deu(toi) });

export const NGUOI_NHAN: NguoiNhan[] = [
  ngoai("sep", "Sếp", "anh", "em", "sep"),
  ngoai("dong-nghiep", "Đồng nghiệp", "bạn", "mình", "dn"),
  ngoai("ban-than", "Bạn thân", "mày", "tao", "bt"),
  ngoai("crush", "Crush", "em", "anh", "cr"),
  ngoai("khac", "Người khác", "anh", "em", "ch"),
  ho("ong-ba", "Ông bà", "ông bà", "ông bà", "ông bà", "ob"),
  ho("bo-me", "Ba má", "bố mẹ", "ba mẹ", "ba má", "bm", deu("con")),
  ho("anh-cua-bo", "Anh của ba", "bác", "bác", "bác"),
  ho("chi-cua-bo", "Chị của ba", "bác", "o", "cô"),
  ho("em-trai-bo", "Em trai của ba", "chú", "chú", "chú"),
  ho("vo-chu", "Vợ của chú", "thím", "thím", "thím"),
  ho("em-gai-bo", "Em gái của ba", "cô", "o", "cô"),
  ho("chong-co", "Chồng của cô", "chú", "dượng", "dượng"),
  ho("anh-cua-me", "Anh của má", "bác", "cậu", "cậu"),
  ho("em-trai-me", "Em trai của má", "cậu", "cậu", "cậu"),
  ho("vo-cau", "Vợ của cậu", "mợ", "mợ", "mợ"),
  ho("chi-cua-me", "Chị của má", "bác", "dì", "dì"),
  ho("em-gai-me", "Em gái của má", "dì", "dì", "dì"),
  ho("chong-di", "Chồng của dì", "chú", "dượng", "dượng"),
];

export type XungHo = { vung: Vung; toi: string; goi: string };
export const macDinh = (n: NguoiNhan, vung: Vung = VUNG_MAC_DINH): XungHo => ({ vung, toi: n.toi[vung], goi: n.goi[vung] });

export const hoa = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);

/** Thay mã trong mẫu câu: {t} tôi, {g} gọi, {T}/{G} viết hoa, còn lại là từ theo vùng. */
export function dien(mau: string, x: XungHo): string {
  const bac = x.vung === "bac";
  const boMe = { bac: "bố mẹ", trung: "ba mẹ", nam: "ba má" }[x.vung];
  const ma: Record<string, string> = {
    t: x.toi,
    g: x.goi,
    T: hoa(x.toi),
    G: hoa(x.goi),
    nha: bac ? "nhé" : "nha",
    o: bac ? "gầy" : "ốm",
    m: bac ? "béo" : "mập",
    B: hoa(boMe),
  };
  return mau.replace(/{(\w+)}/g, (goc, k: string) => ma[k] ?? goc);
}
