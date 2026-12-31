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

export type NhomModel = keyof typeof BIEN_NHOM;

/** Số liệu của một request, không có chữ AI, prompt hay key. Chỉ dùng khi đo và tìm nguyên nhân lỗi. */
export type SoLieuLuot = {
  model: string;
  ms: number;
  ma?: MaLoi;
  http?: number;
  finishReason?: string;
  blockReason?: string;
  tokenSuyNghi?: number;
  /** Số mảnh stream đã nhận. Bằng 0 mà không có mã HTTP thì là đứt kết nối hoặc trả rỗng. */
  soManh: number;
};

export type YeuCauAi = {
  prompt: string;
  /** JSON Schema của câu trả lời. */
  dang: Record<string, unknown>;
  /** Các nhóm model theo thứ tự chạy. Văn xuôi: `["nhanh"]` (D-42). Thơ: `["nhanh", "manh"]` (D-41). */
  nhom: readonly NhomModel[];
  /** Chọn mức riêng cho từng model. Bỏ trống, hoặc model không nhận mức đó, thì theo BANG_MODEL. */
  mucSuyNghi?: (model: string) => ThinkingLevel | undefined;
  /** Tính bằng ms. Hết `doiModel` thì đổi model, cả lượt gọi chỉ đổi vì chậm một lần. Hết `tong` thì dừng hẳn. */
  han: { doiModel?: number; tong: number };
  /** Hỏi đúng một lần lúc hết `doiModel`: trả true thì ở lại model đang chạy. Bỏ trống thì tính là đã nhận được chữ hay chưa. */
  coBanDat?: () => boolean;
  /** Chỉ gọi đúng model này, không đổi model, không xét đang tạm nghỉ. Dùng khi đo từng model. */
  chiModel?: string;
  /** Gọi đúng một lần khi mỗi request kết thúc, kể cả khi nơi gọi ngừng đọc sớm. */
  khiXong?: (s: SoLieuLuot) => void;
  huy: AbortSignal;
};

/**
 * Mỗi lượt gọi mở đầu bằng `bat-dau`. Gặp nó thì xóa phần JSON đang đọc dở, vì model sau viết lại từ đầu.
 * `het-luot`: lượt vừa bắt đầu bị 429. Nơi đếm số lượt gọi thì trừ lượt đó ra.
 */
export type SuKienAi = { loai: "bat-dau"; model: string } | { loai: "chu"; chu: string } | { loai: "het-luot"; model: string };

const { MINIMAL, LOW, MEDIUM, HIGH, XHIGH } = ThinkingLevel;
// Theo bảng ở https://ai.google.dev/gemini-api/docs/thinking, xem ngày 2026-12-29.
// `macDinh`: nhóm mạnh tự nghĩ ở mức vừa hoặc cao nên chậm, vì vậy hạ xuống thấp. Hai model Lite để Google tự chọn.
// Model không có trong bảng thì không gửi mức suy nghĩ. Không gọi thử để dò, vì mất một lượt.
const BANG_MODEL: Record<string, { nhan: readonly ThinkingLevel[]; macDinh?: ThinkingLevel }> = {
  "gemini-3.5-flash-lite": { nhan: [MINIMAL, LOW, MEDIUM, HIGH] },
  "gemini-3.1-flash-lite": { nhan: [MINIMAL, LOW, MEDIUM, HIGH] },
  "gemini-3.8-flash": { nhan: [LOW, MEDIUM, HIGH], macDinh: LOW },
  "gemini-3.6-flash": { nhan: [MINIMAL, LOW, MEDIUM, HIGH], macDinh: LOW },
  "gemini-helium": { nhan: [MINIMAL, LOW, MEDIUM, HIGH, XHIGH], macDinh: LOW },
  "gemini-4-hydrogen": { nhan: [LOW, MEDIUM, HIGH, XHIGH], macDinh: LOW },
};
const chonMuc = (model: string, muon?: ThinkingLevel) => {
  const { nhan, macDinh } = BANG_MODEL[model] ?? { nhan: [] };
  return muon && nhan.includes(muon) ? muon : macDinh;
};

// Model vừa bị 429 thì tạm nghỉ. Chỉ nhớ trong máy chủ này, máy chủ mới thì phải gặp 429 một lần mới biết.
const NGHI_LAN_DAU = 60_000; // đủ qua hạn mức mỗi phút
const NGHI_LAN_SAU = 15 * 60_000; // nghỉ xong vẫn 429 thì nhiều khả năng đã hết lượt trong ngày
/** `luc`: lúc bị 429. `den`: nghỉ tới lúc này. `truoc`: kỳ nghỉ liền trước hết lúc nào, 0 là không có. */
const nghi = new Map<string, { luc: number; den: number; truoc: number }>();
const dangNghi = (model: string) => (nghi.get(model)?.den ?? 0) > Date.now();
const choNghi = (model: string) => {
  if (dangNghi(model)) return; // nhiều người cùng bị 429 một lúc thì tính là một lần
  const luc = Date.now();
  const truoc = nghi.get(model)?.den ?? 0;
  nghi.set(model, { luc, den: luc + (truoc ? NGHI_LAN_SAU : NGHI_LAN_DAU), truoc });
};
/** Gọi khi một lượt bắt đầu lúc `tu` nhận được chữ đầu tiên. Không đợi chạy xong, vì nơi gọi đủ bản thì ngừng đọc sớm. */
const chayDuoc = (model: string, tu: number) => {
  const n = nghi.get(model);
  if (!n || !dangNghi(model)) nghi.delete(model);
  // Request khác vừa bị 429 trong lúc lượt này chạy. Lượt này bắt đầu sau kỳ nghỉ trước mà vẫn được,
  // tức là chưa hết lượt trong ngày, nên chỉ nghỉ 1 phút.
  else if (n.truoc && tu >= n.truoc) nghi.set(model, { luc: n.luc, den: n.luc + NGHI_LAN_DAU, truoc: 0 });
};

const BIEN_NHOM = { nhanh: "GEMINI_MODEL_NHANH", manh: "GEMINI_MODEL_MANH" } as const;
// Chỉ nhận dạng tên mã như MAX_TOKENS, để không chữ nào khác lọt vào số liệu.
const maGoogle = (s?: string) => (s && /^[A-Z_]{1,40}$/.test(s) ? s : undefined);
const bien = (ten: string) => process.env[ten]?.trim() ?? "";
const danhSach = (ten: string) =>
  bien(ten)
    .split(",")
    .map((m) => m.trim())
    .filter(Boolean);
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
  let conLai = y.chiModel ? [y.chiModel] : [...new Set(y.nhom.flatMap((n) => danhSach(BIEN_NHOM[n])))];
  if (!conLai.length) throw baoLoi("THIEU_MODEL");
  const locNghi = () => (y.chiModel ? conLai : conLai.filter((m) => !dangNghi(m)));
  conLai = locNghi();
  if (!conLai.length) throw baoLoi("HET_LUOT");
  let daDoiViCham = false;

  // Ghi rõ attempts: 1. Có retryOptions mà thiếu trường này thì SDK gọi tới 5 lần (D-06).
  const ai = new GoogleGenAI({ apiKey: key, httpOptions: { retryOptions: { attempts: 1 } } });

  while (conLai.length) {
    const model = conLai.shift() as string;
    const muc = chonMuc(model, y.mucSuyNghi?.(model));
    const tu = Date.now();
    let coChu = false;
    let daGui = false;
    const soLieu: Omit<SoLieuLuot, "ms"> = { model, soManh: 0 };
    // Lý do của lần abort đầu tiên được giữ lại, nên biết chắc vì sao dừng.
    const dung = new AbortController();
    const khiHuy = () => dung.abort("DA_HUY");
    if (y.huy.aborted) khiHuy();
    y.huy.addEventListener("abort", khiHuy);
    const conHan = y.han.tong - (tu - batDau);
    // Dừng trước bat-dau, vì nơi gọi đếm lượt theo sự kiện đó.
    if (conHan <= 0) dung.abort("HET_TONG");
    const hen = [setTimeout(() => dung.abort("HET_TONG"), Math.max(conHan, 0))];
    if (conLai.length && !daDoiViCham && y.han.doiModel !== undefined)
      hen.push(
        setTimeout(() => {
          // Model kế có thể vừa bị request khác làm hết lượt. Không còn ai để đổi thì để model này chạy tiếp.
          if (locNghi().length && !(y.coBanDat?.() ?? coChu)) dung.abort("DOI_MODEL");
        }, y.han.doiModel),
      );

    try {
      dung.signal.throwIfAborted();
      yield { loai: "bat-dau", model };
      dung.signal.throwIfAborted();
      daGui = true;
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
          ...(muc && { thinkingConfig: { thinkingLevel: muc } }),
        },
      });
      let ketThuc: FinishReason | undefined;
      for await (const manh of dong) {
        dung.signal.throwIfAborted();
        ketThuc = manh.candidates?.[0]?.finishReason ?? ketThuc;
        soLieu.soManh++;
        soLieu.finishReason = maGoogle(ketThuc);
        soLieu.blockReason = maGoogle(manh.promptFeedback?.blockReason) ?? soLieu.blockReason;
        soLieu.tokenSuyNghi = manh.usageMetadata?.thoughtsTokenCount ?? soLieu.tokenSuyNghi;
        const chu = layChu(manh);
        if (!chu) continue;
        if (!coChu) chayDuoc(model, tu);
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
      soLieu.ma = ma;
      soLieu.http = http;
      if (ma === "HET_LUOT") {
        choNghi(model);
        yield { loai: "het-luot", model };
      }
      if (viSao === "DOI_MODEL") daDoiViCham = true;
      // Request khác có thể vừa làm model kế hết lượt, nên lọc lại.
      conLai = locNghi();
      // Mọi model dùng chung key, nên key hỏng thì gọi tiếp cũng vô ích.
      if (!conLai.length || ma === "DA_HUY" || ma === "KEY_BI_TU_CHOI" || viSao === "HET_TONG") throw loi;
    } finally {
      hen.forEach(clearTimeout);
      y.huy.removeEventListener("abort", khiHuy);
      // Nơi gọi ngừng đọc giữa chừng thì SDK không tự đóng kết nối.
      dung.abort();
      if (daGui) y.khiXong?.({ ...soLieu, ms: Date.now() - tu });
    }
  }
}
