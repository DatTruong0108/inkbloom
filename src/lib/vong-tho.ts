// Vòng viết và sửa thơ (D-32): một lượt viết 6 bài, tối đa hai lượt xin phương án, code tự ghép câu và chấm lại.
// Không gọi mạng: nơi dùng đưa cách gọi AI vào. App dùng src/app/server/goi-tho.ts, test dùng AI giả.
import { z } from "zod";
import { type BaiSua, type KiemChu, type TheTho, docPhuongAn, ghepCau, laMotDong, promptPhuongAn, schemaPhuongAn, soatBai } from "./ghep-cau";
import { bocKhung, moTaKhung, schemaTho, schemaThoThuong } from "./khung-van";
import { kiemLoiChuc } from "./kiem-tra";
import { type CongThuc, type YeuCau, SO_BAI_THO, promptLoiChuc } from "./prompt";

export const TOI_DA_LUOT = 3;
const TOI_DA_VONG_SUA = 2;
const SO_BAI_CAN = 3;
const HAN_THO = 40_000;

export type SuyNghi = "mac-dinh" | "cao-hon";
/** Cùng dạng với SuKienAi của goi-ai.ts. Chép lại ở đây vì src/lib không phụ thuộc vào phần server. */
export type SuKienGoi = { loai: "bat-dau"; model: string } | { loai: "chu"; chu: string } | { loai: "het-luot"; model: string };
export type GoiTho = (y: {
  prompt: string;
  dang: Record<string, unknown>;
  suyNghi: SuyNghi;
  viec: "viet" | "sua";
  /** Số ms còn lại của cả lần bấm. */
  tong: number;
}) => AsyncIterable<SuKienGoi>;

export type YeuCauTho = Omit<YeuCau, "the"> & { the: TheTho };
export type CachViet = { khungVan: boolean; suyNghi: SuyNghi };

/** `vong`: 0 là đạt ngay, 1 và 2 là đạt sau vòng sửa đó. Số câu trong `sua` đếm từ 1. */
export type SuKienTho =
  | { loai: "sua"; vong: number; cau: number[] }
  | { loai: "bai"; cau: string[]; vong: number }
  | { loai: "xong"; soLuot: number; hong: { cau: string[]; loi: string[] }[]; loi?: unknown };

type BaiHong = ReturnType<typeof soatBai> & { phuongAn: Record<number, string[]> };

const docJson = (chu: string): unknown => {
  try {
    return JSON.parse(chu);
  } catch {
    return null; // AI trả JSON hỏng thì coi như không có bài nào, lượt đó vẫn tính
  }
};
const BaiTho = z.object({ cau: z.array(z.string().refine(laMotDong)).length(4) });
const docBai = (json: unknown) =>
  (z.object({ bai: z.array(z.unknown()) }).safeParse(json).data?.bai ?? [])
    .flatMap((b) => BaiTho.safeParse(b).data ?? [])
    .map((b) => b.cau.map((c) => c.trim()))
    .slice(0, SO_BAI_THO);

export async function* vongTho(y: YeuCauTho, congThuc: CongThuc, cach: CachViet, goi: GoiTho, han = HAN_THO): AsyncGenerator<SuKienTho, void, undefined> {
  const batDau = Date.now();
  const conLai = () => han - (Date.now() - batDau);
  let soLuot = 0;
  let loiGoi: unknown;

  /** Một lần gọi, có thể qua nhiều model. Trả null khi hỏng hoặc hết lượt, lúc đó không gọi thêm nữa. */
  const goiMotLan = async (them: Omit<Parameters<GoiTho>[0], "tong">) => {
    let chu = "";
    try {
      for await (const s of goi({ ...them, tong: conLai() })) {
        if (s.loai === "chu") {
          chu += s.chu;
          continue;
        }
        chu = ""; // model sau viết lại từ đầu
        if (s.loai === "het-luot") soLuot--;
        // Request chỉ được gửi sau sự kiện này, nên ngừng đọc ở đây là không tốn lượt.
        else if (soLuot >= TOI_DA_LUOT) return null;
        else soLuot++;
      }
    } catch (e) {
      loiGoi = e;
      return null;
    }
    return docJson(chu);
  };

  const kiem: KiemChu = (chu) => [
    ...kiemLoiChuc(chu, y.xungHo, y.chuyen),
    // Tên thật có thể nhiều tiếng và khác thanh, thay vào là thơ sai luật.
    ...(chu.includes("{ten}") ? ["Không dùng mã {ten} trong thơ"] : []),
  ];

  const khung = cach.khungVan ? bocKhung(y.the) : null;
  const prompt = promptLoiChuc(y, congThuc);
  const json = await goiMotLan({
    prompt: khung ? `${prompt}\n\n${moTaKhung(khung)}` : prompt,
    dang: khung ? schemaTho(khung, SO_BAI_THO) : schemaThoThuong(SO_BAI_THO),
    suyNghi: cach.suyNghi,
    viec: "viet",
  });

  let soDat = 0;
  let hong: BaiHong[] = [];
  for (const cau of docBai(json)) {
    const b = soatBai(y.the, cau, kiem);
    if (b.loi.length) hong.push({ ...b, phuongAn: {} });
    else if (soDat < SO_BAI_CAN) {
      soDat++;
      yield { loai: "bai", cau, vong: 0 };
    }
  }

  for (let vong = 1; vong <= TOI_DA_VONG_SUA; vong++) {
    if (soDat >= SO_BAI_CAN || !hong.length || soLuot >= TOI_DA_LUOT || conLai() <= 0) break;
    // Sai số tiếng thì lỗi khác bị che, nên xếp sau dù trông ít lỗi hơn.
    const chon = [...hong].sort((a, b) => Number(a.saiSoTieng) - Number(b.saiSoTieng) || a.loi.length - b.loi.length).slice(0, SO_BAI_CAN);
    yield { loai: "sua", vong, cau: [...new Set(chon.flatMap((b) => b.canSua))].sort((a, b) => a - b).map((i) => i + 1) };
    const gui: BaiSua[] = chon;
    const tra = await goiMotLan({ prompt: promptPhuongAn(y.the, gui, y), dang: schemaPhuongAn(gui.length), suyNghi: "cao-hon", viec: "sua" });
    if (tra === null && (loiGoi || soLuot >= TOI_DA_LUOT)) break;

    const moi = docPhuongAn(tra, gui);
    for (const [i, b] of chon.entries()) {
      for (const [cau, ds] of Object.entries(moi[i])) b.phuongAn[Number(cau)] = [...(b.phuongAn[Number(cau)] ?? []), ...ds];
      if (soDat >= SO_BAI_CAN) break;
      const cau = ghepCau(y.the, b.cau, b.phuongAn, (bai) => !kiem(bai).length);
      if (!cau) continue;
      hong = hong.filter((h) => h !== b);
      soDat++;
      yield { loai: "bai", cau, vong };
    }
  }
  yield { loai: "xong", soLuot, hong: hong.map(({ cau, loi }) => ({ cau, loi })), ...(loiGoi !== undefined && { loi: loiGoi }) };
}
