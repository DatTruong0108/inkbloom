import { afterEach, beforeEach, expect, test, vi } from "vitest";
import { vongTho, type SuKienTho, type YeuCauTho } from "@/lib/vong-tho";

const LITE_1 = "gemini-3.5-flash-lite";
const LITE_2 = "gemini-3.1-flash-lite";
const MANH = "gemini-3.6-flash";
const BAI_SAI = ["Một nhà đông đủ sum vầy", "Bánh tét xanh ngắt, chén trà tỏa hương", "Chuyện nào khó nói thì thôi", "Gắp thêm miếng nữa, mình ngồi bên nhau"];
const y: YeuCauTho = {
  nguoiNhan: "Cô Ba",
  xungHo: { vung: "nam", toi: "con", goi: "cô Ba" },
  chuyen: "Cô hay nấu bún",
  giong: "am-ap",
  nhaCoTang: false,
  tranh: [],
  the: "luc-bat",
};

// Thay fetch của SDK, chạy qua goi-ai.ts thật. Mỗi request lấy một câu trả lời trong hàng đợi.
let nhan: { model: string; muc?: string }[] = [];
let hangDoi: (number | object)[] = [];
beforeEach(() => {
  vi.resetModules(); // goi-ai.ts nhớ model đang nghỉ
  nhan = [];
  vi.stubEnv("GEMINI_API_KEY", "khoa-gia");
  vi.stubEnv("GEMINI_MODEL_NHANH", `${LITE_1},${LITE_2}`);
  vi.stubEnv("GEMINI_MODEL_MANH", MANH);
  vi.spyOn(console, "warn").mockImplementation(() => {});
  vi.stubGlobal("fetch", async (url: string, init: { body: string }) => {
    const than = JSON.parse(init.body) as { generationConfig: { thinkingConfig?: { thinkingLevel: string } } };
    nhan.push({ model: /models\/([^:]+):/.exec(url)?.[1] ?? "?", muc: than.generationConfig.thinkingConfig?.thinkingLevel });
    const tra = hangDoi.shift() ?? 500;
    if (typeof tra === "number") return Response.json({ error: { code: tra } }, { status: tra });
    const manh = { candidates: [{ content: { parts: [{ text: JSON.stringify(tra) }] }, finishReason: "STOP" }] };
    return new Response(`data: ${JSON.stringify(manh)}\n\n`, { headers: { "Content-Type": "text/event-stream" } });
  });
});
afterEach(() => {
  vi.unstubAllEnvs();
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

const VIET = { bai: [{ cau: BAI_SAI }] };
const SUA = { sua: [{ bai: 1, cau: 2, phuongAn: ["Sai luôn"] }] };
const chay = async (doi: (number | object)[], suyNghi: "mac-dinh" | "cao-hon" = "mac-dinh", chiModel?: string) => {
  hangDoi = doi;
  const { taoGoiTho } = await import("./goi-tho");
  const ra: SuKienTho[] = [];
  const goi = taoGoiTho({ huy: new AbortController().signal, chiModel });
  for await (const s of vongTho(y, { hinh: "áo mới", cachMo: "đếm ba điều" }, { kieu: "thuong", suyNghi }, goi)) ra.push(s);
  return ra.at(-1);
};

test("viết rồi sửa hai vòng: đúng 3 request, không gửi mức suy nghĩ. Mức cao hơn thì cả ba lượt đều gửi", async () => {
  expect(await chay([VIET, SUA, SUA])).toMatchObject({ loai: "xong", soLuot: 3 });
  expect(nhan).toEqual([{ model: LITE_1 }, { model: LITE_1 }, { model: LITE_1 }]);
  nhan = [];
  await chay([VIET, SUA, SUA], "cao-hon");
  expect(nhan.map((n) => n.muc)).toEqual(["MEDIUM", "MEDIUM", "MEDIUM"]);
});

test("model đầu lỗi 500 ở mọi lần: vẫn đúng 3 request", async () => {
  expect(await chay([500, VIET, 500, SUA, SUA])).toMatchObject({ soLuot: 3 });
  expect(nhan.map((n) => n.model)).toEqual([LITE_1, LITE_2, LITE_1]);
});

test("429 không tính vào 3 lượt, nhóm mạnh viết thay và giữ mức thấp", async () => {
  expect(await chay([429, 429, VIET], "cao-hon")).toMatchObject({ soLuot: 1, loi: { ma: "HET_LUOT" } });
  expect(nhan).toEqual([
    { model: LITE_1, muc: "MEDIUM" },
    { model: LITE_2, muc: "MEDIUM" },
    { model: MANH, muc: "LOW" },
  ]);
});

test("vòng sửa không dùng nhóm mạnh", async () => {
  await chay([VIET, 429, 429, SUA]);
  expect(nhan.map((n) => n.model)).toEqual([LITE_1, LITE_1, LITE_2]);
});

test("chiModel: mọi lượt chỉ gọi model đó", async () => {
  await chay([VIET, SUA, SUA], "mac-dinh", LITE_2);
  expect(nhan.map((n) => n.model)).toEqual([LITE_2, LITE_2, LITE_2]);
});
