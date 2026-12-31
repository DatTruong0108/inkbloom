// Hợp đồng của POST /api/loi-chuc, dùng cho cả server và trình duyệt. Chỉ có kiểu dữ liệu, không kéo theo thư viện nào.
import type { The } from "./lua-chon";
import type { Giong } from "./prompt";
import type { Vung } from "./xung-ho";

export type YeuCauLoiChuc = {
  /** Mã riêng của mỗi lần bấm (UUID). Gửi lại cùng mã thì server không gọi AI lần hai. */
  id: string;
  /** Mã mời trong link ?m= */
  ma: string;
  /** Mã trong danh sách người nhận. Không bao giờ gửi tên người nhận lên. */
  nguoi: string;
  vung: Vung;
  toi: string;
  goi: string;
  giong: Giong;
  the: "van-xuoi";
  chuyen: string;
  /** Cụm người dùng đã gạch, tên người nhận đã đổi thành {ten}. Bản mới chứa cụm nào thì bị loại. */
  tranh: string[];
};

/**
 * Mỗi dòng NDJSON là một sự kiện. Dòng cuối luôn là `xong` hoặc `loi-nhan`, thiếu cả hai nghĩa là đứt giữa chừng.
 * `chu` của câu viết sẵn còn mã {t} {g} như ở /api/cau-san, của AI chỉ có thể còn {ten}. Trình duyệt tự thay.
 * `loi-nhan` thay cho mọi bản đã hiện trước đó.
 * `chiAmAp`: Gemini chặn chuyện này vì an toàn. Trình duyệt có bù thêm thì cũng chỉ được lấy câu ấm áp (D-48).
 */
export type SuKien =
  | { loai: "trang-thai"; viec: "viet" }
  | { loai: "ban"; id: string; the: The; chu: string; nguon: "ai" | "san" }
  | { loai: "loi-nhan" }
  | { loai: "xong"; nguon: "ai" | "san"; chiAmAp?: true };

export type MaLoiApi = "DU_LIEU_SAI" | "CHUYEN_NGAN" | "SAI_MA_MOI" | "TRUNG_YEU_CAU" | "GOI_QUA_DAY";
