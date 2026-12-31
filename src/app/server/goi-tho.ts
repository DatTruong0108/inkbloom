// Nối vòng thơ trong src/lib với lớp gọi Gemini. Đo thơ (G1-16) và API thơ (G1-24) dùng chung.
import "server-only";
import type { GoiTho } from "@/lib/vong-tho";
import { goiAi, ThinkingLevel, type SoLieuLuot } from "./goi-ai";

// Đo ngày 2026-12-30: không suy nghĩ thêm thì chữ đầu tiên ra trong tối đa 6 giây (D-46).
const DOI_MODEL = 8_000;
// App đang dùng mức mặc định, mức này chỉ còn dùng khi đo (D-46). Chỉ hai model Lite được nghĩ nhiều hơn. Nhóm mạnh giữ mức thấp của goi-ai.ts vì vốn đã chậm.
// Tạm cho giai đoạn phát triển, xem lại khi chủ dự án mua gói cao hơn (D-43).
const MUC_CAO_HON: Record<string, ThinkingLevel> = {
  "gemini-3.5-flash-lite": ThinkingLevel.MEDIUM,
  "gemini-3.1-flash-lite": ThinkingLevel.MEDIUM,
};

/** `chiModel` (chỉ gọi đúng model đó) và `khiXong` (số liệu từng request) dùng khi đo. */
export const taoGoiTho =
  ({ huy, chiModel, khiXong }: { huy: AbortSignal; chiModel?: string; khiXong?: (s: SoLieuLuot) => void }): GoiTho =>
  ({ prompt, dang, suyNghi, viec, tong }) =>
    goiAi({
      prompt,
      dang,
      // Vòng sửa chỉ dùng nhóm nhanh: lúc đó không còn đủ thời gian chờ nhóm mạnh (D-43).
      nhom: viec === "viet" ? ["nhanh", "manh"] : ["nhanh"],
      mucSuyNghi: suyNghi === "cao-hon" ? (model) => MUC_CAO_HON[model] : undefined,
      han: { doiModel: DOI_MODEL, tong },
      chiModel,
      khiXong,
      huy,
    });
