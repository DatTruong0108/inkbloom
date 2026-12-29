import { createServer, type ServerResponse } from "node:http";
import type { AddressInfo } from "node:net";
import { inspect } from "node:util";
import { afterAll, afterEach, beforeAll, beforeEach, expect, test, vi } from "vitest";
import { goiAi, LoiGoiAi, ThinkingLevel, type YeuCauAi } from "./goi-ai";

const CHINH = "gemini-3.5-flash-lite";
const DU_PHONG = "gemini-3.1-flash-lite";
const PROMPT = "chuyện riêng của người gửi";
const CHU_AI = "chữ AI vừa viết";
const KEY = "khoa-gia";
const DANG = { type: "object", properties: { ban: { type: "array", items: { type: "string" } } }, required: ["ban"] };

// Máy chủ giả đứng thay Gemini. Mỗi model một cách trả lời.
type Than = { contents: unknown; generationConfig: Record<string, unknown> };
type YeuCauNhan = { model: string; than: Than; dut: Promise<void> };
type TraLoi = (res: ServerResponse) => void;
let nhan: YeuCauNhan[] = [];
let traLoi: Record<string, TraLoi> = {};
const model = () => nhan.map((n) => n.model);

const server = createServer((req, res) => {
  let chu = "";
  req.on("data", (d) => (chu += d));
  req.on("end", () => {
    const ten = /models\/([^:]+):streamGenerateContent/.exec(req.url ?? "")?.[1] ?? "?";
    // Đứt: kết nối đóng khi máy chủ chưa trả lời xong.
    const dut = new Promise<void>((xong) => res.on("close", () => !res.writableFinished && xong()));
    nhan.push({ model: ten, than: JSON.parse(chu) as Than, dut });
    traLoi[ten](res);
  });
});

const manh = (text: string, finishReason?: string) =>
  `data: ${JSON.stringify({ candidates: [{ content: { role: "model", parts: [{ text }] }, finishReason }] })}\n\n`;
const mo = (res: ServerResponse) => res.writeHead(200, { "Content-Type": "text/event-stream" });
const tot: TraLoi = (res) => {
  mo(res).write(manh('{"ban":'));
  res.end(manh('["a"]}', "STOP"));
};
const treo: TraLoi = () => {};
const viet1ManhRoiTreo: TraLoi = (res) => mo(res).write(manh(CHU_AI));
const loi =
  (ma: number, them: object = {}): TraLoi =>
  (res) =>
    res.writeHead(ma, { "Content-Type": "application/json" }).end(JSON.stringify({ error: { code: ma, message: `${PROMPT} ${KEY}`, ...them } }));

const chay = async (them: Partial<YeuCauAi> = {}) => {
  const ra: string[] = [];
  let chu = "";
  let hong: unknown;
  try {
    for await (const s of goiAi({ prompt: PROMPT, dang: DANG, han: { tong: 4000 }, huy: new AbortController().signal, ...them })) {
      if (s.loai === "bat-dau") {
        ra.push(s.model);
        chu = "";
      } else chu += s.chu;
    }
  } catch (e) {
    hong = e;
  }
  return { batDau: ra, chu, hong: hong as LoiGoiAi | undefined };
};

let log: string[] = [];
beforeAll(() => new Promise<void>((xong) => server.listen(0, "127.0.0.1", xong)));
afterAll(() => {
  server.closeAllConnections();
  server.close();
});
beforeEach(() => {
  nhan = [];
  log = [];
  traLoi = { [CHINH]: tot, [DU_PHONG]: tot };
  vi.stubEnv("GOOGLE_GEMINI_BASE_URL", `http://127.0.0.1:${(server.address() as AddressInfo).port}`);
  vi.stubEnv("GEMINI_API_KEY", KEY);
  vi.stubEnv("GEMINI_MODEL", CHINH);
  vi.stubEnv("GEMINI_MODEL_DU_PHONG", DU_PHONG);
  for (const kieu of ["log", "info", "warn", "error", "debug"] as const) vi.spyOn(console, kieu).mockImplementation((...a) => void log.push(a.join(" ")));
});
afterEach(() => {
  vi.unstubAllEnvs();
  vi.restoreAllMocks();
});

test("trả chữ dần, xong thì không gọi dự phòng và không ghi log", async () => {
  expect(await chay()).toEqual({ batDau: [CHINH], chu: '{"ban":["a"]}', hong: undefined });
  expect(model()).toEqual([CHINH]);
  expect(log).toEqual([]);
});

test("văn xuôi: gửi JSON Schema, không gửi mức suy nghĩ hay giới hạn token", async () => {
  await chay();
  expect(nhan[0].than.generationConfig).toEqual({ responseMimeType: "application/json", responseJsonSchema: DANG });
  expect(JSON.stringify(nhan[0].than.contents)).toContain(PROMPT);
});

test("mức suy nghĩ theo từng model, model ngoài bảng thì bỏ và chỉ tốn 1 request", async () => {
  traLoi[CHINH] = loi(500);
  const r = await chay({ mucSuyNghi: { chinh: ThinkingLevel.MEDIUM, duPhong: ThinkingLevel.HIGH } });
  expect(r.hong).toBeUndefined();
  expect(model()).toEqual([CHINH, DU_PHONG]);
  expect(nhan[0].than.generationConfig.thinkingConfig).toEqual({ thinkingLevel: "MEDIUM" });
  expect(nhan[1].than.generationConfig).toEqual({ responseMimeType: "application/json", responseJsonSchema: DANG });
});

test("mức của model chính không lan sang dự phòng", async () => {
  vi.stubEnv("GEMINI_MODEL", DU_PHONG);
  vi.stubEnv("GEMINI_MODEL_DU_PHONG", CHINH);
  traLoi[DU_PHONG] = loi(500);
  await chay({ mucSuyNghi: { chinh: ThinkingLevel.MEDIUM } });
  expect(nhan.map((n) => n.than.generationConfig.thinkingConfig)).toEqual([undefined, undefined]);
});

test("mức model không nhận thì bỏ", async () => {
  await chay({ mucSuyNghi: { chinh: ThinkingLevel.XHIGH } });
  expect(model()).toEqual([CHINH]);
  expect(nhan[0].than.generationConfig).not.toHaveProperty("thinkingConfig");
});

test("luôn 429: đúng 1 request mỗi model, báo hết lượt", async () => {
  traLoi = { [CHINH]: loi(429), [DU_PHONG]: loi(429) };
  const r = await chay();
  expect(model()).toEqual([CHINH, DU_PHONG]);
  expect(r.hong).toMatchObject({ ma: "HET_LUOT", http: 429, model: DU_PHONG });
});

test("SDK không tự gửi thêm request để viết tiếp khi câu trả lời kèm continuationToken", async () => {
  const candidates = [{ content: { parts: [{ text: CHU_AI }] }, continuationToken: "dG9rZW4=", finishReason: "CONTINUATION" }];
  traLoi[CHINH] = (res) => mo(res).end(`data: ${JSON.stringify({ candidates })}\n\n`);
  expect(await chay()).toEqual({ batDau: [CHINH, DU_PHONG], chu: '{"ban":["a"]}', hong: undefined });
  expect(model()).toEqual([CHINH, DU_PHONG]);
});

test.each<[string, TraLoi]>([
  ["500", loi(500)],
  ["429", loi(429)],
  ["400 không phải do key", loi(400, { status: "INVALID_ARGUMENT" })],
  ["trả rỗng", (res) => mo(res).end(manh("", "STOP"))],
  ["chạm trần token", (res) => mo(res).end(manh(CHU_AI, "MAX_TOKENS"))],
  ["bị bộ lọc chặn", (res) => mo(res).end(`data: ${JSON.stringify({ promptFeedback: { blockReason: "SAFETY" } })}\n\n`)],
  ["đứt giữa chừng", (res) => mo(res).end(manh(CHU_AI))],
  ["mảnh hỏng", (res) => mo(res).end(manh(CHU_AI) + `data: {"${CHU_AI}\n\n`)],
])("model chính %s thì sang dự phòng, đọc lại từ đầu", async (_, hong) => {
  traLoi[CHINH] = hong;
  expect(await chay()).toEqual({ batDau: [CHINH, DU_PHONG], chu: '{"ban":["a"]}', hong: undefined });
  expect(model()).toEqual([CHINH, DU_PHONG]);
});

test("phần suy nghĩ không lẫn vào chữ trả ra", async () => {
  const parts = [{ text: "đang nghĩ", thought: true }, { text: "{}" }];
  traLoi[CHINH] = (res) => mo(res).end(`data: ${JSON.stringify({ candidates: [{ content: { parts }, finishReason: "STOP" }] })}\n\n`);
  expect((await chay()).chu).toBe("{}");
});

test("quá hạn đổi model mà chưa có chữ thì hủy model chính rồi sang dự phòng", async () => {
  traLoi[CHINH] = treo;
  const r = await chay({ han: { doiModel: 300, tong: 4000 } });
  expect(r).toMatchObject({ batDau: [CHINH, DU_PHONG], hong: undefined });
  await nhan[0].dut;
});

test("có chữ rồi thì hạn đổi model không cắt ngang", async () => {
  traLoi[CHINH] = (res) => {
    mo(res).write(manh("{"));
    setTimeout(() => res.end(manh("}", "STOP")), 800);
  };
  expect(await chay({ han: { doiModel: 300, tong: 4000 } })).toMatchObject({ batDau: [CHINH], chu: "{}" });
});

test("có chữ mà chưa có bản đạt thì vẫn đổi model", async () => {
  traLoi[CHINH] = viet1ManhRoiTreo;
  expect((await chay({ han: { doiModel: 300, tong: 4000 }, coBanDat: () => false })).batDau).toEqual([CHINH, DU_PHONG]);
});

test("đã có bản đạt thì ở lại model chính, dù chưa thấy chữ mới", async () => {
  traLoi[CHINH] = (res) => void setTimeout(() => tot(res), 600);
  const r = await chay({ han: { doiModel: 300, tong: 4000 }, coBanDat: () => true });
  expect(r).toEqual({ batDau: [CHINH], chu: '{"ban":["a"]}', hong: undefined });
  expect(model()).toEqual([CHINH]);
});

test("hết hạn tổng thì dừng hẳn, không gọi dự phòng", async () => {
  traLoi[CHINH] = treo;
  const r = await chay({ han: { tong: 300 } });
  expect(r.hong).toMatchObject({ ma: "QUA_HAN", model: CHINH });
  expect(model()).toEqual([CHINH]);
  await nhan[0].dut;
});

test("hạn tổng tính chung cho cả hai model", async () => {
  traLoi = { [CHINH]: treo, [DU_PHONG]: treo };
  const batDau = Date.now();
  const r = await chay({ han: { doiModel: 500, tong: 1000 } });
  expect(r.hong).toMatchObject({ ma: "QUA_HAN", model: DU_PHONG });
  expect(Date.now() - batDau).toBeLessThan(1400);
});

test("không có dự phòng thì hạn đổi model không cắt model chính", async () => {
  traLoi[CHINH] = (res) => void setTimeout(() => tot(res), 600);
  expect((await chay({ duPhong: false, han: { doiModel: 300, tong: 4000 } })).hong).toBeUndefined();
});

test("người dùng rời trang: hủy request, không gọi dự phòng", async () => {
  const huy = new AbortController();
  traLoi[CHINH] = (res) => {
    viet1ManhRoiTreo(res);
    setTimeout(() => huy.abort(), 50);
  };
  expect((await chay({ huy: huy.signal })).hong).toMatchObject({ ma: "DA_HUY" });
  await nhan[0].dut;
  expect(model()).toEqual([CHINH]);
});

test("người dùng rời trang khi dự phòng đang chạy: hủy luôn request của dự phòng", async () => {
  const huy = new AbortController();
  traLoi[CHINH] = loi(500);
  traLoi[DU_PHONG] = (res) => {
    viet1ManhRoiTreo(res);
    setTimeout(() => huy.abort(), 50);
  };
  expect((await chay({ huy: huy.signal })).hong).toMatchObject({ ma: "DA_HUY", model: DU_PHONG });
  expect(model()).toEqual([CHINH, DU_PHONG]);
  await nhan[1].dut;
});

test("đã hủy từ trước thì không gửi request nào", async () => {
  expect((await chay({ huy: AbortSignal.abort() })).hong).toMatchObject({ ma: "DA_HUY" });
  expect(nhan).toEqual([]);
});

test("nơi gọi ngừng đọc giữa chừng thì request bị hủy", async () => {
  traLoi[CHINH] = viet1ManhRoiTreo;
  for await (const s of goiAi({ prompt: PROMPT, dang: DANG, han: { tong: 4000 }, huy: new AbortController().signal })) if (s.loai === "chu") break;
  await nhan[0].dut;
  expect(model()).toEqual([CHINH]);
});

test.each([
  ["GEMINI_API_KEY", "THIEU_KEY"],
  ["GEMINI_MODEL", "THIEU_MODEL"],
])("%s trống thì báo %s, không gửi request", async (bien, ma) => {
  for (const giaTri of ["", "  ", undefined]) {
    vi.stubEnv(bien, giaTri);
    expect((await chay()).hong).toMatchObject({ name: "LoiGoiAi", ma });
  }
  expect(nhan).toEqual([]);
});

test.each([
  ["trống", ""],
  ["chưa đặt", undefined],
  ["trùng model chính", ` ${CHINH} `],
])("GEMINI_MODEL_DU_PHONG %s thì coi như không có", async (_, giaTri) => {
  vi.stubEnv("GEMINI_MODEL_DU_PHONG", giaTri);
  traLoi[CHINH] = loi(500);
  expect((await chay()).hong).toMatchObject({ ma: "AI_HONG", http: 500 });
  expect(model()).toEqual([CHINH]);
});

test("duPhong: false thì chỉ gọi model chính", async () => {
  traLoi[CHINH] = loi(500);
  await chay({ duPhong: false });
  expect(model()).toEqual([CHINH]);
});

test.each<[string, number, TraLoi]>([
  ["400 API_KEY_INVALID", 400, loi(400, { status: "INVALID_ARGUMENT", details: [{ reason: "API_KEY_INVALID" }] })],
  // Thân lỗi không phải application/json thì SDK gói nó thành chuỗi, dấu nháy bên trong thành \".
  [
    "400 API_KEY_INVALID, thân lỗi kiểu SSE",
    400,
    (res) =>
      res
        .writeHead(400, { "Content-Type": "text/event-stream" })
        .end(JSON.stringify({ error: { code: 400, details: [{ reason: "API_KEY_INVALID" }] } }, null, 2)),
  ],
  ["401", 401, loi(401)],
  ["403", 403, loi(403)],
])("key bị từ chối (%s) thì không gọi dự phòng, log có mã riêng", async (_, http, hong) => {
  traLoi[CHINH] = hong;
  expect((await chay()).hong).toMatchObject({ ma: "KEY_BI_TU_CHOI", http });
  expect(model()).toEqual([CHINH]);
  expect(log).toHaveLength(1);
  expect(log[0]).toContain("KEY_BI_TU_CHOI");
});

test.each<[string, TraLoi]>([
  ["thân lỗi HTTP", loi(500)],
  ["lỗi key", loi(403)],
  ["mảnh hỏng", (res) => mo(res).end(`data: {"${CHU_AI}\n\n`)],
  ["lỗi giữa stream", (res) => mo(res).end(manh(CHU_AI) + `data: ${JSON.stringify({ error: { code: 503, message: CHU_AI + PROMPT } })}\n\n`)],
])("%s: lỗi và log không lộ chữ AI, prompt hay key", async (_, hong) => {
  traLoi = { [CHINH]: hong, [DU_PHONG]: hong };
  const { hong: e } = await chay();
  expect(e).toBeInstanceOf(LoiGoiAi);
  const tatCa = [inspect(e, { showHidden: true, depth: null }), JSON.stringify(e), String(e), e?.stack, ...log].join("\n");
  expect(tatCa).toContain(e?.ma);
  for (const bi of [CHU_AI, PROMPT, KEY]) expect(tatCa).not.toContain(bi);
  expect(e).not.toHaveProperty("cause");
  expect(Object.keys(e ?? {}).sort()).toEqual(["http", "ma", "model", "ms", "name"]);
  for (const dong of log) expect(dong).toMatch(/^\[goi-ai\] [A-Z_]+ gemini-[\w.-]+ \d+ms( http=\d+)?$/);
});
