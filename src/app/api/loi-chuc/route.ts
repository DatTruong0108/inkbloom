// POST /api/loi-chuc: nhận chuyện, trả từng bản dạng NDJSON. Hợp đồng ở src/lib/su-kien.ts.
import { z } from "zod";
import { dungMaMoi, laGoiQuaDay, laGuiTrung } from "@/app/server/kiem-moi";
import { vietVanXuoi } from "@/app/server/viet-van-xuoi";
import { laChuyenNang } from "@/lib/do-nang";
import { TOI_THIEU_TU, demTu } from "@/lib/kiem-tra";
import { nhomDangMo } from "@/lib/kho";
import { CHUYEN_TOI_DA, TEN_GIONG, XUNG_HO_TOI_DA } from "@/lib/lua-chon";
import type { Giong } from "@/lib/prompt";
import type { MaLoiApi, SuKien, YeuCauLoiChuc } from "@/lib/su-kien";
import { CUM_TOI_DA, DANG_CUM, SO_CUM_TOI_DA } from "@/lib/tach-cum";
import { NGUOI_NHAN, VUNG } from "@/lib/xung-ho";

export const maxDuration = 30;

const THAN_TOI_DA = 8_000;
// Chỉ chữ, số ("anh 2") và khoảng trắng, vì hai ô này đi thẳng vào prompt.
const xungHo = z
  .string()
  .max(XUNG_HO_TOI_DA)
  .transform((s) => s.trim().replace(/\s+/g, " "))
  .pipe(z.string().regex(/^[\p{L}\p{M}\p{N}]+(?: [\p{L}\p{M}\p{N}]+)*$/u));
const YeuCau: z.ZodType<YeuCauLoiChuc> = z.strictObject({
  id: z.uuid(),
  ma: z.string().max(200),
  nguoi: z.enum(NGUOI_NHAN.map((n) => n.id)),
  vung: z.enum(VUNG),
  toi: xungHo,
  goi: xungHo,
  giong: z.enum(Object.keys(TEN_GIONG) as [Giong, ...Giong[]]),
  the: z.literal("van-xuoi"),
  chuyen: z.string().max(CHUYEN_TOI_DA),
  tranh: z.array(z.string().max(CUM_TOI_DA).regex(DANG_CUM)).max(SO_CUM_TOI_DA),
});

const headers = { "Cache-Control": "no-store" };
const loi = (status: number, code: MaLoiApi, message: string) => Response.json({ error: { code, message } }, { status, headers });

const docThan = async (req: Request): Promise<unknown> => {
  const chu = await req.text();
  if (chu.length > THAN_TOI_DA) return null;
  try {
    return JSON.parse(chu);
  } catch {
    return null; // zod sẽ báo dữ liệu sai
  }
};

/** Rời trang thì `huy` được bật, qua tín hiệu của request hoặc khi luồng trả về bị đóng. */
function traDong(req: Request, viet: (huy: AbortSignal) => AsyncGenerator<SuKien>): Response {
  const huy = new AbortController();
  const suKien = viet(huy.signal);
  const khiRoi = () => {
    huy.abort();
    void suKien.return(undefined); // đang đứng chờ đọc thì tín hiệu hủy không đánh thức được, phải đóng hẳn để dọn hẹn giờ
  };
  if (req.signal.aborted) khiRoi();
  req.signal.addEventListener("abort", khiRoi, { once: true });
  const ma = new TextEncoder();
  const dong = new ReadableStream<Uint8Array>({
    async pull(c) {
      // Dùng req ở đây còn để giữ nó sống tới khi viết xong. Không ai giữ thì Node dọn mất, tín hiệu hủy mất theo.
      if (req.signal.aborted) khiRoi();
      const { done, value } = await suKien.next();
      if (done) c.close();
      else c.enqueue(ma.encode(JSON.stringify(value) + "\n"));
    },
    cancel: khiRoi,
  });
  return new Response(dong, { headers: { ...headers, "Content-Type": "application/x-ndjson; charset=utf-8" } });
}

async function* chiLoiNhan(): AsyncGenerator<SuKien> {
  yield { loai: "loi-nhan" };
}

export async function POST(req: Request) {
  const yc = YeuCau.safeParse(await docThan(req));
  const nguoi = NGUOI_NHAN.find((n) => n.id === yc.data?.nguoi);
  if (!yc.success || !nguoi || !nhomDangMo().includes(nguoi.nhom)) return loi(400, "DU_LIEU_SAI", "Yêu cầu không hợp lệ");
  const { id, ma, vung, toi, goi, giong, chuyen, tranh } = yc.data;

  // Trước cả độ dài và mã mời: người đang gặp nạn viết ngắn hoặc không có mã cũng không được nhận câu đùa (D-48).
  if (laChuyenNang(chuyen)) return traDong(req, chiLoiNhan);
  if (demTu(chuyen) < TOI_THIEU_TU) return loi(400, "CHUYEN_NGAN", `Chuyện cần ít nhất ${TOI_THIEU_TU} từ`);
  if (!dungMaMoi(ma)) return loi(403, "SAI_MA_MOI", "Mã mời không đúng");
  // Trên Vercel, header này do Vercel ghi nên người dùng không giả được.
  if (laGoiQuaDay(req.headers.get("x-forwarded-for")?.split(",")[0].trim() ?? "")) return loi(429, "GOI_QUA_DAY", "Bấm nhanh quá, chờ một phút nha");
  if (laGuiTrung(id)) return loi(409, "TRUNG_YEU_CAU", "Yêu cầu này đang được xử lý");

  return traDong(req, (huy) => vietVanXuoi({ nguoi, xungHo: { vung, toi, goi }, giong, chuyen, tranh }, huy));
}
