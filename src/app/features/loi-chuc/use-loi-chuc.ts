import { useCallback, useEffect, useReducer, useRef } from "react";
import { docSuKien } from "@/lib/doc-su-kien";
import type { SuKien, YeuCauLoiChuc } from "@/lib/su-kien";

const HIEN_NUT_SAU = 10_000;
const CHO_TOI_DA = 20_000; // server tự kết thúc ở giây 15, quá nữa là đường truyền treo

export type Ban = Extract<SuKien, { loai: "ban" }>;
type TrangThai = {
  khoa: string;
  dangViet: boolean;
  cham: boolean;
  /** Bản đã nhận trong lần bấm này. */
  ban: Ban[];
  /** Số lần bấm, để biết thẻ thuộc lần nào. */
  lan: number;
  /** Chuyện mà AI báo là nặng. Giữ tới khi bấm viết chuyện khác, đổi người nhận cũng không mất. */
  chuyenNang: string | null;
  /** Gemini chặn vì an toàn trong lần bấm này, nên câu bù thêm không được là câu đùa. */
  chiAmAp: boolean;
};
type ViecLam =
  | { loai: "doi"; khoa: string }
  | { loai: "bat-dau" }
  | { loai: "cham" }
  | { loai: "ban"; ban: Ban }
  | { loai: "nang"; chuyen: string }
  | { loai: "am-ap" }
  | { loai: "dung" }
  | { loai: "bo" };

const moi = (khoa: string): TrangThai => ({ khoa, dangViet: false, cham: false, ban: [], lan: 0, chuyenNang: null, chiAmAp: false });

function chuyen(s: TrangThai, v: ViecLam): TrangThai {
  switch (v.loai) {
    case "doi":
      return { ...moi(v.khoa), lan: s.lan, chuyenNang: s.chuyenNang };
    case "bat-dau":
      return { ...s, dangViet: true, cham: false, ban: [], lan: s.lan + 1, chuyenNang: null, chiAmAp: false };
    case "cham":
      return { ...s, cham: s.dangViet };
    case "ban":
      return { ...s, ban: [...s.ban, v.ban] };
    case "nang":
      return { ...s, dangViet: false, cham: false, ban: [], chuyenNang: v.chuyen };
    case "am-ap":
      return { ...s, chiAmAp: true };
    case "bo":
      return { ...moi(s.khoa), lan: s.lan };
    case "dung":
      return { ...s, dangViet: false, cham: false };
  }
}

/** crypto.randomUUID chỉ có ở https và localhost. Mở bằng địa chỉ Wi-Fi lúc phát triển thì phải tự ghép. */
function taoMa(): string {
  if (crypto.randomUUID) return crypto.randomUUID();
  const b = crypto.getRandomValues(new Uint8Array(16));
  b[6] = (b[6] & 0x0f) | 0x40;
  b[8] = (b[8] & 0x3f) | 0x80;
  return [...b].map((x, i) => ([4, 6, 8, 10].includes(i) ? "-" : "") + x.toString(16).padStart(2, "0")).join("");
}

/**
 * Nhờ AI viết. `khoa` đổi (người nhận, giọng, thể) hoặc rời trang thì hủy lượt đang chạy.
 * `khiThieu` được gọi khi lượt này kết thúc mà chưa đủ 3 bản, vì bất kỳ lý do gì. Không bao giờ báo lỗi ra màn hình.
 */
export function useLoiChuc(khoa: string, khiThieu: () => void) {
  const [s, gui] = useReducer(chuyen, khoa, moi);
  if (s.khoa !== khoa) gui({ loai: "doi", khoa });
  const huy = useRef<AbortController | null>(null);
  const thieu = useRef(khiThieu);
  useEffect(() => {
    thieu.current = khiThieu;
  });

  const dung = useCallback(() => {
    if (!huy.current) return;
    huy.current.abort();
    huy.current = null;
    gui({ loai: "dung" });
  }, []);
  // Next giữ trang khi chuyển tab, nhưng vẫn chạy phần dọn này lúc trang bị cất đi.
  useEffect(() => dung, [khoa, dung]);

  /** `nhan` trả false thì bỏ bản đó, coi như chưa có, và cuối lượt được bù. */
  const viet = async (yc: Omit<YeuCauLoiChuc, "id">, chuyenGoc: string, nhan: (chu: string) => boolean) => {
    if (huy.current) return; // bấm hai lần chỉ một lượt gọi
    const nay = new AbortController();
    huy.current = nay;
    gui({ loai: "bat-dau" });
    const hen = setTimeout(() => gui({ loai: "cham" }), HIEN_NUT_SAU);
    let hetGio = false;
    const hanChot = setTimeout(() => {
      hetGio = true;
      nay.abort();
    }, CHO_TOI_DA);
    nay.signal.addEventListener("abort", () => clearTimeout(hen));
    let soBan = 0;
    try {
      const r = await fetch("/api/loi-chuc", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...yc, id: taoMa() } satisfies YeuCauLoiChuc),
        signal: nay.signal,
      });
      if (r.ok && r.body)
        for await (const v of docSuKien(r.body)) {
          if (nay.signal.aborted) break;
          if (v.loai === "loi-nhan") {
            huy.current = null;
            gui({ loai: "nang", chuyen: chuyenGoc });
            return;
          }
          if (v.loai === "ban" && nhan(v.chu)) {
            soBan++;
            gui({ loai: "ban", ban: v });
          }
          if (v.loai === "xong") {
            if (v.chiAmAp) gui({ loai: "am-ap" });
            break;
          }
        }
    } catch {
      // Mất mạng, đứt giữa chừng hay bị hủy đều đi tiếp xuống dưới. Không in lỗi ra vì có thể kèm chuyện.
    } finally {
      clearTimeout(hen);
      clearTimeout(hanChot);
    }
    if (nay.signal.aborted && !hetGio) return; // người dùng đã bỏ lượt này
    if (huy.current === nay) huy.current = null;
    gui({ loai: "dung" });
    if (soBan < 3) thieu.current();
  };

  /** Không chờ AI nữa: giữ bản đã có, bù câu viết sẵn. */
  const layCauSan = () => {
    dung();
    khiThieu();
  };
  /** Xóa bản đang hiện, để nhường chỗ cho câu viết sẵn. */
  const boKetQua = () => gui({ loai: "bo" });
  return { ...s, viet, dung, layCauSan, boKetQua };
}
