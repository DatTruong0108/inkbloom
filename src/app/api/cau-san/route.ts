// GET /api/cau-san?nhom=sep&the=van-xuoi&giong=am-ap&bo=sep01,sep02
// Trả mẫu còn mã {t} {g}. Không nhận xưng hô, trình duyệt tự thay (D-03).
import { z } from "zod";
import { TEN_GIONG, TEN_THE, type The } from "@/lib/lua-chon";
import { layMauSan } from "@/lib/mau-san";
import type { Giong } from "@/lib/prompt";
import { NHA_CO_TANG } from "@/lib/tinh-nang";
import { NGUOI_NHAN } from "@/lib/xung-ho";

const YeuCau = z.strictObject({
  nhom: z.enum([...new Set(NGUOI_NHAN.map((n) => n.nhom)), ...(NHA_CO_TANG ? ["tg"] : [])]),
  the: z.enum(Object.keys(TEN_THE) as [The, ...The[]]),
  giong: z.enum(Object.keys(TEN_GIONG) as [Giong, ...Giong[]]),
  // Mã các câu đã thấy, cách nhau bằng dấu phẩy.
  bo: z
    .string()
    .regex(/^\w{1,12}(,\w{1,12}){0,99}$/)
    .optional(),
  // Lúc phát triển, bảng thử dùng mục này để xem đúng những gì production có.
  ...(process.env.NODE_ENV === "development" && { chi: z.literal("duyet").optional() }),
});
const headers = { "Cache-Control": "no-store" };

export function GET(req: Request) {
  const yc = YeuCau.safeParse(Object.fromEntries(new URL(req.url).searchParams));
  if (!yc.success) return Response.json({ error: { code: "DU_LIEU_SAI", message: "Yêu cầu không hợp lệ" } }, { status: 400, headers });
  const { nhom, the, giong, bo } = yc.data;
  const chiDuyet = "chi" in yc.data;
  return Response.json({ mau: layMauSan(nhom, { the, giong }, bo?.split(","), chiDuyet) }, { headers });
}
