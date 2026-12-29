// File duy nhất trong app được dùng @google/genai. Nhận prompt và JSON Schema, trả chữ dần.
import "server-only";
import { ApiError, FinishReason, GoogleGenAI, ThinkingLevel, type GenerateContentResponse } from "@google/genai";

export { ThinkingLevel };

export type MaLoi =
  | "THIEU_KEY"
  | "THIEU_MODEL"
  | "KEY_BI_TU_CHOI" // key sai hoặc không có quyền
  | "HET_LUOT" // 429
  | "QUA_HAN"
  | "DA_HUY" // người dùng rời trang
  | "AI_HONG"; // còn lại: lỗi mạng, 5xx, trả rỗng, bị chặn, JSON bị cắt

/** Không giữ lỗi gốc của SDK, vì message của nó có thể kèm chữ AI vừa viết. */
export class LoiGoiAi extends Error {
  readonly name = "LoiGoiAi";
  constructor(
    readonly ma: MaLoi,
    readonly ms: number,
    readonly model?: string,
    readonly http?: number,
  ) {
    super(ma);
  }
}

export type YeuCauAi = {
  prompt: string;
  /** JSON Schema của câu trả lời. */
  dang: Record<string, unknown>;
  /** Đặt riêng cho từng model. Bỏ trống thì model dùng mức mặc định. */
  mucSuyNghi?: { chinh?: ThinkingLevel; duPhong?: ThinkingLevel };
  /** Tính bằng ms. Hết `doiModel` thì bỏ model chính sang dự phòng, hết `tong` thì dừng hẳn. */
  han: { doiModel?: number; tong: number };
  /** Hỏi đúng một lần lúc hết `doiModel`: trả true thì ở lại model chính. Bỏ trống thì tính là đã nhận được chữ hay chưa. */
  coBanDat?: () => boolean;
  /** false: chỉ gọi model chính. */
  duPhong?: boolean;
  huy: AbortSignal;
};

/** Mỗi lượt gọi mở đầu bằng `bat-dau`. Gặp nó thì xóa phần JSON đang đọc dở, vì model sau viết lại từ đầu. */
export type SuKienAi = { loai: "bat-dau"; model: string } | { loai: "chu"; chu: string };

// Model không có trong bảng thì không gửi mức suy nghĩ. Không gọi thử để dò, vì mất một lượt.
// gemini-3.1-flash-lite: chưa có tài liệu xác nhận nên không thêm (D-36).
const MUC_NHAN: Record<string, readonly ThinkingLevel[]> = {
  "gemini-3.5-flash-lite": [ThinkingLevel.MINIMAL, ThinkingLevel.LOW, ThinkingLevel.MEDIUM, ThinkingLevel.HIGH],
};

const bien = (ten: string) => process.env[ten]?.trim() ?? "";
// Không so cả dấu nháy: thân lỗi không phải application/json thì SDK gói thành chuỗi, dấu nháy thành \".
const laLoiKey = (e: ApiError) => [401, 403].includes(e.status) || (e.status === 400 && e.message.includes("API_KEY_INVALID"));
// Không dùng r.text: getter này tự ghi console khi câu trả lời có phần không phải chữ.
const layChu = (r: GenerateContentResponse) =>
  (r.candidates?.[0]?.content?.parts ?? [])
    .filter((p) => !p.thought)
    .map((p) => p.text ?? "")
    .join("");

export async function* goiAi(y: YeuCauAi): AsyncGenerator<SuKienAi, void, undefined> {
  const batDau = Date.now();
  const baoLoi = (ma: MaLoi, tu = batDau, model?: string, http?: number) => {
    const loi = new LoiGoiAi(ma, Date.now() - tu, model, http);
    console.warn(`[goi-ai] ${ma}${model ? ` ${model}` : ""} ${loi.ms}ms${http ? ` http=${http}` : ""}`);
    return loi;
  };

  const key = bien("GEMINI_API_KEY");
  if (!key) throw baoLoi("THIEU_KEY");
  const chinh = bien("GEMINI_MODEL");
  if (!chinh) throw baoLoi("THIEU_MODEL");
  const phu = y.duPhong === false ? "" : bien("GEMINI_MODEL_DU_PHONG");
  const cacLuot = [{ model: chinh, muc: y.mucSuyNghi?.chinh }];
  if (phu && phu !== chinh) cacLuot.push({ model: phu, muc: y.mucSuyNghi?.duPhong });

  // Ghi rõ attempts: 1. Có retryOptions mà thiếu trường này thì SDK gọi tới 5 lần (D-06).
  const ai = new GoogleGenAI({ apiKey: key, httpOptions: { retryOptions: { attempts: 1 } } });

  for (const [i, { model, muc }] of cacLuot.entries()) {
    const conDuPhong = i < cacLuot.length - 1;
    const tu = Date.now();
    let coChu = false;
    // Lý do của lần abort đầu tiên được giữ lại, nên biết chắc vì sao dừng.
    const dung = new AbortController();
    const khiHuy = () => dung.abort("DA_HUY");
    if (y.huy.aborted) khiHuy();
    y.huy.addEventListener("abort", khiHuy);
    const hen = [setTimeout(() => dung.abort("HET_TONG"), y.han.tong - (tu - batDau))];
    if (conDuPhong && y.han.doiModel !== undefined)
      hen.push(
        setTimeout(() => {
          if (!(y.coBanDat?.() ?? coChu)) dung.abort("DOI_MODEL");
        }, y.han.doiModel),
      );

    try {
      dung.signal.throwIfAborted();
      yield { loai: "bat-dau", model };
      dung.signal.throwIfAborted();
      const dong = await ai.models.generateContentStream({
        model,
        contents: y.prompt,
        config: {
          abortSignal: dung.signal,
          // SDK mặc định tự gửi thêm request để viết tiếp câu trả lời dở, không tính vào attempts.
          automaticContinuation: false,
          responseMimeType: "application/json",
          responseJsonSchema: y.dang,
          // Không đặt maxOutputTokens: phần suy nghĩ cũng tính vào đó, chạm trần thì JSON bị cắt.
          ...(muc && MUC_NHAN[model]?.includes(muc) && { thinkingConfig: { thinkingLevel: muc } }),
        },
      });
      let ketThuc: FinishReason | undefined;
      for await (const manh of dong) {
        dung.signal.throwIfAborted();
        ketThuc = manh.candidates?.[0]?.finishReason ?? ketThuc;
        const chu = layChu(manh);
        if (!chu) continue;
        coChu = true;
        yield { loai: "chu", chu };
      }
      if (coChu && ketThuc === FinishReason.STOP) return;
      throw new Error("Câu trả lời rỗng hoặc bị cắt");
    } catch (e) {
      const viSao: unknown = dung.signal.reason;
      const http = !dung.signal.aborted && e instanceof ApiError ? e.status : undefined;
      const ma: MaLoi =
        viSao === "DA_HUY"
          ? "DA_HUY"
          : dung.signal.aborted
            ? "QUA_HAN"
            : e instanceof ApiError && laLoiKey(e)
              ? "KEY_BI_TU_CHOI"
              : http === 429
                ? "HET_LUOT"
                : "AI_HONG";
      const loi = baoLoi(ma, tu, model, http);
      // Hai model dùng chung key, nên key hỏng thì gọi dự phòng cũng vô ích.
      if (!conDuPhong || ma === "DA_HUY" || ma === "KEY_BI_TU_CHOI" || viSao === "HET_TONG") throw loi;
    } finally {
      hen.forEach(clearTimeout);
      y.huy.removeEventListener("abort", khiHuy);
      // Nơi gọi ngừng đọc giữa chừng thì SDK không tự đóng kết nối.
      dung.abort();
    }
  }
}
