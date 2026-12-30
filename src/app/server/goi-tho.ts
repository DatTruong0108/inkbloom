// Nối vòng thơ trong src/lib với lớp gọi Gemini. Đo thơ (G1-16) và API thơ (G1-24) dùng chung.
import "server-only";
import type { GoiTho } from "@/lib/vong-tho";
import { goiAi, ThinkingLevel } from "./goi-ai";

const DOI_MODEL = 15_000; // số tạm, chỉnh sau khi đo ở G1-16 (D-37)
// Chỉ hai model Lite được nghĩ nhiều hơn. Nhóm mạnh giữ mức thấp của goi-ai.ts vì vốn đã chậm.
// Tạm cho giai đoạn phát triển, xem lại khi chủ dự án mua gói cao hơn (D-43).
const MUC_CAO_HON: Record<string, ThinkingLevel> = {
  "gemini-3.5-flash-lite": ThinkingLevel.MEDIUM,
  "gemini-3.1-flash-lite": ThinkingLevel.MEDIUM,
};

/** `chiModel`: chỉ gọi đúng model đó, dùng khi đo. */
export const taoGoiTho =
  ({ huy, chiModel }: { huy: AbortSignal; chiModel?: string }): GoiTho =>
  ({ prompt, dang, suyNghi, viec, tong }) =>
    goiAi({
      prompt,
      dang,
      // Vòng sửa chỉ dùng nhóm nhanh: lúc đó không còn đủ thời gian chờ nhóm mạnh (D-43).
      nhom: viec === "viet" ? ["nhanh", "manh"] : ["nhanh"],
      mucSuyNghi: suyNghi === "cao-hon" ? (model) => MUC_CAO_HON[model] : undefined,
      han: { doiModel: DOI_MODEL, tong },
      chiModel,
      huy,
    });
