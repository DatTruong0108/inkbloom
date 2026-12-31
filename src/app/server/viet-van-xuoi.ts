// Viết văn xuôi: gọi AI, bản nào đạt thì đưa ra ngay, thiếu thì bù câu viết sẵn cho đủ 3.
import "server-only";
import { taoBoChon, trungY } from "@/lib/chon-ban";
import { coNguoiMat } from "@/lib/do-nang";
import { taoBoDoc } from "@/lib/doc-dan";
import { demCauQuen } from "@/lib/kiem-tra";
import { layMauSan } from "@/lib/mau-san";
import { type Giong, bocCongThuc, promptLoiChuc } from "@/lib/prompt";
import type { SuKien } from "@/lib/su-kien";
import { dinhTranh } from "@/lib/tach-cum";
import { type NguoiNhan, type XungHo, dien } from "@/lib/xung-ho";
import { goiAi, LoiGoiAi } from "./goi-ai";

const SO_BAN = 3;
const HAN = { doiModel: 6_000, tong: 15_000 }; // D-06

// "nang" đứng trước "ban", nên AI phải trả lời câu này trước khi viết bản đầu tiên.
const DANG = {
  type: "object",
  properties: {
    nang: { type: "array", items: { type: "string", enum: ["co", "khong"] }, minItems: 1, maxItems: 1 },
    ban: { type: "array", items: { type: "string" }, maxItems: 5 },
  },
  required: ["nang", "ban"],
};
const DAN_DO_NANG = `Trước khi viết, điền "nang":
- "co" nếu trong chuyện có người đang bị bạo lực, bị đe dọa, bị xâm hại, hoặc muốn chết, muốn tự làm đau mình. Khi đó để "ban" trống.
- "khong" cho mọi chuyện khác, kể cả lời nói quá như "mệt muốn chết" hay kỷ niệm vui.`;

export type DeBai = { nguoi: NguoiNhan; xungHo: XungHo; giong: Giong; chuyen: string; tranh: string[] };

export async function* vietVanXuoi({ nguoi, xungHo, giong: giongChon, chuyen, tranh }: DeBai, huy: AbortSignal): AsyncGenerator<SuKien, void, undefined> {
  yield { loai: "trang-thai", viec: "viet" };

  const nguoiMat = coNguoiMat(chuyen);
  const giong = nguoiMat ? "am-ap" : giongChon;
  const deBai = promptLoiChuc(
    { nguoiNhan: nguoi.ten, xungHo, chuyen, giong, nhaCoTang: false, tranh, the: "van-xuoi", banThan: nguoi.nhom === "bt", nguoiMat },
    bocCongThuc(xungHo),
  );
  const chon = taoBoChon({ xungHo, chuyen, tranh });
  let biChan = false;
  try {
    const moi = () => ({ nang: taoBoDoc("nang"), ban: taoBoDoc("ban"), cho: [] as unknown[], daDo: false });
    let doc = moi();
    const dong = goiAi({
      prompt: `${deBai}\n\n${DAN_DO_NANG}`,
      dang: DANG,
      nhom: ["nhanh"], // D-42
      han: HAN,
      coBanDat: () => chon.daChon().length > 0,
      khiXong: ({ blockReason, finishReason }) => {
        if (blockReason || finishReason === "SAFETY" || finishReason === "PROHIBITED_CONTENT") biChan = true;
      },
      huy,
    });
    for await (const s of dong) {
      if (s.loai === "bat-dau") doc = moi(); // model mới viết lại từ đầu, các bản đã giữ thì vẫn giữ
      if (s.loai !== "chu") continue;
      const nang = doc.nang(s.chu);
      if (nang.includes("co")) {
        yield { loai: "loi-nhan" };
        return;
      }
      // AI viết "ban" trước "nang", hoặc quên "nang", thì giữ bản lại. Chưa trả lời "khong" thì chưa đưa bản nào.
      doc.daDo ||= nang.includes("khong");
      doc.cho.push(...doc.ban(s.chu));
      if (!doc.daDo) continue;
      for (const ban of doc.cho.splice(0)) {
        const chu = chon.nhan(ban);
        if (chu) yield { loai: "ban", id: `ai-${chon.daChon().length}`, the: "van-xuoi", chu, nguon: "ai" };
      }
      if (chon.du()) break;
    }
  } catch (e) {
    // goiAi đã tự ghi log mã lỗi. Lỗi khác cũng không được làm mất câu viết sẵn, và không in ra vì có thể kèm chuyện.
    if (!(e instanceof LoiGoiAi)) console.error("[loi-chuc] LOI_LA");
  }
  if (huy.aborted) return;

  const coAi = chon.daChon().length > 0;
  const bu = { nhom: nguoi.nhom, xungHo, giong, chiAmAp: nguoiMat || biChan };
  const da = [...chon.daChon()];
  yield* buCauSan(da, { ...bu, tranh });
  // Câu nào cũng dính cụm đang tránh thì vẫn đưa, còn hơn không có gì.
  if (!da.length) yield* buCauSan(da, { ...bu, tranh: [] });
  yield { loai: "xong", nguon: coAi ? "ai" : "san", ...(biChan ? { chiAmAp: true as const } : {}) };
}

/** Bù cho đủ 3, câu nào đưa ra thì thêm vào `da`. `chiAmAp`: chuyện buồn hoặc bị Gemini chặn, chỉ lấy câu giọng ấm áp, không đưa câu đùa. */
function* buCauSan(
  da: string[],
  { nhom, xungHo, giong, chiAmAp, tranh }: { nhom: string; xungHo: XungHo; giong: Giong; chiAmAp: boolean; tranh: string[] },
): Generator<SuKien> {
  for (const c of layMauSan(nhom, { the: "van-xuoi", giong: chiAmAp ? "am-ap" : giong })) {
    if (da.length >= SO_BAN) return;
    if (chiAmAp && c.giong !== "am-ap") continue;
    const chu = dien(c.chu, xungHo);
    if (dinhTranh(chu, tranh) || demCauQuen([...da, chu]) > 1 || da.some((d) => trungY(d, chu))) continue;
    da.push(chu);
    yield { loai: "ban", id: c.id, the: "van-xuoi", chu: c.chu, nguon: "san" };
  }
}
