import { createServer, type ServerResponse } from "node:http";
import type { AddressInfo } from "node:net";
import { inspect } from "node:util";
import { afterAll, afterEach, beforeAll, beforeEach, describe, expect, test, vi } from "vitest";
import { ThinkingLevel, type LoiGoiAi as KieuLoi, type SoLieuLuot, type YeuCauAi } from "./goi-ai";

const CHINH = "gemini-3.5-flash-lite";
const DU_PHONG = "gemini-3.1-flash-lite";
const FLASH = "gemini-3.8-flash";
const HYDROGEN = "gemini-4-hydrogen";
const MODEL_LA = "gemini-chua-co-trong-bang";
const PROMPT = "chuyện riêng của người gửi";
const CHU_AI = "chữ AI vừa viết";
const KEY = "khoa-gia";
const DANG = { type: "object", properties: { ban: { type: "array", items: { type: "string" } } }, required: ["ban"] };

// Máy CI có lúc khựng vài trăm ms. Việc phải kịp trước hạn thì cần dư nhiều, nên đừng rút ngắn hai số này.
const DOI_MODEL = 800;
const CHAM = 1200; // dài hơn DOI_MODEL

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

// Danh sách model đang tạm nghỉ nằm trong module, nên mỗi test nạp lại module để không ảnh hưởng nhau.
let goiAi: typeof import("./goi-ai").goiAi;
let LoiGoiAi: typeof import("./goi-ai").LoiGoiAi;
const chay = async (them: Partial<YeuCauAi> = {}) => {
  const ra: string[] = [];
  let chu = "";
  let hong: unknown;
  try {
    for await (const s of goiAi({ nhom: ["nhanh", "manh"], prompt: PROMPT, dang: DANG, han: { tong: 4000 }, huy: new AbortController().signal, ...them })) {
      if (s.loai === "bat-dau") {
        ra.push(s.model);
        chu = "";
      } else if (s.loai === "chu") chu += s.chu;
      else hetLuot.push(s.model);
    }
  } catch (e) {
    hong = e;
  }
  return { batDau: ra, chu, hong: hong as KieuLoi | undefined };
};

let log: string[] = [];
let hetLuot: string[] = [];
beforeAll(() => new Promise<void>((xong) => server.listen(0, "127.0.0.1", xong)));
afterAll(() => {
  server.closeAllConnections();
  server.close();
});
beforeEach(async () => {
  vi.resetModules();
  ({ goiAi, LoiGoiAi } = await import("./goi-ai"));
  nhan = [];
  log = [];
  hetLuot = [];
  traLoi = { [CHINH]: tot, [DU_PHONG]: tot, [FLASH]: tot, [HYDROGEN]: tot, [MODEL_LA]: tot };
  vi.stubEnv("GOOGLE_GEMINI_BASE_URL", `http://127.0.0.1:${(server.address() as AddressInfo).port}`);
  vi.stubEnv("GEMINI_API_KEY", KEY);
  vi.stubEnv("GEMINI_MODEL_NHANH", `${CHINH},${DU_PHONG}`);
  vi.stubEnv("GEMINI_MODEL_MANH", "");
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

test("mức suy nghĩ chọn riêng từng model, model ngoài bảng thì bỏ và chỉ tốn 1 request", async () => {
  vi.stubEnv("GEMINI_MODEL_NHANH", `${CHINH},${DU_PHONG},${MODEL_LA}`);
  traLoi[CHINH] = traLoi[DU_PHONG] = loi(500);
  const r = await chay({ mucSuyNghi: (m) => (m === CHINH ? ThinkingLevel.MEDIUM : ThinkingLevel.HIGH) });
  expect(r.hong).toBeUndefined();
  expect(model()).toEqual([CHINH, DU_PHONG, MODEL_LA]);
  expect(nhan[0].than.generationConfig.thinkingConfig).toEqual({ thinkingLevel: "MEDIUM" });
  expect(nhan[1].than.generationConfig.thinkingConfig).toEqual({ thinkingLevel: "HIGH" });
  expect(nhan[2].than.generationConfig).toEqual({ responseMimeType: "application/json", responseJsonSchema: DANG });
});

test("mức chọn cho một model không lan sang model khác", async () => {
  traLoi[CHINH] = loi(500);
  await chay({ mucSuyNghi: (m) => (m === CHINH ? ThinkingLevel.MEDIUM : undefined) });
  expect(nhan.map((n) => n.than.generationConfig.thinkingConfig)).toEqual([{ thinkingLevel: "MEDIUM" }, undefined]);
});

test("mức model không nhận thì bỏ, nhóm mạnh về mức thấp", async () => {
  await chay({ mucSuyNghi: () => ThinkingLevel.XHIGH });
  expect(model()).toEqual([CHINH]);
  expect(nhan[0].than.generationConfig).not.toHaveProperty("thinkingConfig");
  await chay({ chiModel: FLASH, mucSuyNghi: () => ThinkingLevel.MINIMAL });
  expect(nhan[1].than.generationConfig.thinkingConfig).toEqual({ thinkingLevel: "LOW" });
});

test("không chọn mức thì nhóm mạnh suy nghĩ ở mức thấp", async () => {
  for (const m of [FLASH, "gemini-3.6-flash", "gemini-helium", HYDROGEN]) {
    traLoi[m] = tot;
    await chay({ chiModel: m });
  }
  expect(nhan.map((n) => n.than.generationConfig.thinkingConfig)).toEqual(Array(4).fill({ thinkingLevel: "LOW" }));
});

test.each<[YeuCauAi["nhom"], string[]]>([
  [
    ["nhanh", "manh"],
    [CHINH, DU_PHONG, FLASH, HYDROGEN],
  ],
  [
    ["manh", "nhanh"],
    [FLASH, HYDROGEN, CHINH, DU_PHONG],
  ],
  [["nhanh"], [CHINH, DU_PHONG]],
])("nhóm %j chạy đúng thứ tự, không gọi nhóm ngoài danh sách", async (nhom, thuTu) => {
  vi.stubEnv("GEMINI_MODEL_MANH", `${FLASH},${HYDROGEN}`);
  for (const m of thuTu) traLoi[m] = loi(500);
  expect((await chay({ nhom })).hong).toMatchObject({ ma: "AI_HONG", model: thuTu.at(-1) });
  expect(model()).toEqual(thuTu);
});

test("danh sách bỏ khoảng trắng, mục trống và model trùng", async () => {
  vi.stubEnv("GEMINI_MODEL_NHANH", ` ${CHINH} ,, ${CHINH},`);
  vi.stubEnv("GEMINI_MODEL_MANH", `${CHINH}, ${FLASH} `);
  traLoi[CHINH] = traLoi[FLASH] = loi(500);
  await chay();
  expect(model()).toEqual([CHINH, FLASH]);
});

test("một nhóm trống thì vẫn chạy nhóm kia", async () => {
  vi.stubEnv("GEMINI_MODEL_NHANH", "");
  vi.stubEnv("GEMINI_MODEL_MANH", FLASH);
  expect((await chay()).batDau).toEqual([FLASH]);
});

describe("tạm nghỉ sau khi 429", () => {
  const PHUT = 60_000;
  let lech = 0;
  beforeEach(() => {
    lech = 0;
    const that = Date.now.bind(Date);
    vi.spyOn(Date, "now").mockImplementation(() => that() + lech);
    traLoi[CHINH] = loi(429);
  });
  const goi = async () => {
    nhan = [];
    await chay();
    return model();
  };

  test("lần đầu nghỉ 1 phút, nghỉ xong vẫn 429 thì nghỉ 15 phút", async () => {
    expect(await goi()).toEqual([CHINH, DU_PHONG]);
    lech = 0.9 * PHUT;
    expect(await goi()).toEqual([DU_PHONG]);
    lech = 1.1 * PHUT;
    expect(await goi()).toEqual([CHINH, DU_PHONG]);
    lech = 15 * PHUT;
    expect(await goi()).toEqual([DU_PHONG]);
    lech = 16.5 * PHUT;
    expect(await goi()).toEqual([CHINH, DU_PHONG]);
  });

  test("chạy lại được thì lần 429 sau chỉ nghỉ 1 phút", async () => {
    await goi();
    lech = 1.1 * PHUT;
    traLoi[CHINH] = tot;
    expect(await goi()).toEqual([CHINH]);
    traLoi[CHINH] = loi(429);
    await goi();
    lech = 2.3 * PHUT;
    expect(await goi()).toEqual([CHINH, DU_PHONG]);
  });

  test("nơi gọi đủ bản rồi ngừng đọc sớm vẫn tính là chạy được, lần 429 sau chỉ nghỉ 1 phút", async () => {
    await goi();
    lech = 1.1 * PHUT;
    traLoi[CHINH] = viet1ManhRoiTreo;
    for await (const s of goiAi({ nhom: ["nhanh"], prompt: PROMPT, dang: DANG, han: { tong: 4000 }, huy: new AbortController().signal }))
      if (s.loai === "chu") break;
    traLoi[CHINH] = loi(429);
    await goi();
    lech = 2.3 * PHUT;
    expect(await goi()).toEqual([CHINH, DU_PHONG]);
  });

  test("hai người cùng bị 429 một lúc thì vẫn chỉ nghỉ 1 phút", async () => {
    await Promise.all([chay(), chay()]);
    expect(model().filter((m) => m === CHINH)).toHaveLength(2);
    lech = 1.1 * PHUT;
    expect(await goi()).toEqual([CHINH, DU_PHONG]);
  });

  test("lượt bắt đầu trước lần 429 mà chạy xong sau thì không xóa thời gian nghỉ", async () => {
    traLoi[CHINH] = (res) => void setTimeout(() => tot(res), CHAM);
    const chayTruoc = chay();
    await vi.waitFor(() => expect(model()).toEqual([CHINH]));
    traLoi[CHINH] = loi(429);
    await chay();
    expect((await chayTruoc).batDau).toEqual([CHINH]);
    expect(await goi()).toEqual([DU_PHONG]);
  });

  test("vẫn có lượt chạy được sau kỳ nghỉ trước thì 429 chỉ nghỉ 1 phút, bị lại mới nghỉ 15 phút", async () => {
    await goi();
    lech = 1.1 * PHUT;
    nhan = [];
    traLoi[CHINH] = (res) => void setTimeout(() => tot(res), CHAM);
    const chayTruoc = chay();
    await vi.waitFor(() => expect(model()).toEqual([CHINH]));
    traLoi[CHINH] = loi(429);
    await chay();
    expect((await chayTruoc).batDau).toEqual([CHINH]);
    expect(await goi()).toEqual([DU_PHONG]);
    lech = 2.3 * PHUT;
    expect(await goi()).toEqual([CHINH, DU_PHONG]);
    lech = 10 * PHUT;
    expect(await goi()).toEqual([DU_PHONG]);
  });

  test("model kế vừa bị request khác làm hết lượt thì bỏ qua", async () => {
    vi.stubEnv("GEMINI_MODEL_MANH", FLASH);
    traLoi[CHINH] = (res) => void setTimeout(() => loi(500)(res), CHAM);
    traLoi[DU_PHONG] = loi(429);
    const dangCho = chay();
    await chay({ chiModel: DU_PHONG });
    expect((await dangCho).batDau).toEqual([CHINH, FLASH]);
    expect(model().filter((m) => m === DU_PHONG)).toHaveLength(1);
  });

  test("mọi model đang nghỉ thì báo hết lượt ngay, không gửi request", async () => {
    traLoi[DU_PHONG] = loi(429);
    await goi();
    nhan = [];
    expect((await chay()).hong).toMatchObject({ ma: "HET_LUOT" });
    expect(nhan).toEqual([]);
  });

  test("lỗi khác 429 thì không nghỉ", async () => {
    traLoi[CHINH] = loi(500);
    await goi();
    expect(await goi()).toEqual([CHINH, DU_PHONG]);
  });

  test("chiModel không xét đang nghỉ", async () => {
    await goi();
    nhan = [];
    await chay({ chiModel: CHINH });
    expect(model()).toEqual([CHINH]);
  });
});

test("chỉ đổi vì chậm một lần, model sau được chạy tới hạn tổng", async () => {
  vi.stubEnv("GEMINI_MODEL_MANH", FLASH);
  traLoi[CHINH] = traLoi[DU_PHONG] = treo;
  const r = await chay({ han: { doiModel: DOI_MODEL, tong: 1800 } });
  expect(r.hong).toMatchObject({ ma: "QUA_HAN", model: DU_PHONG });
  expect(model()).toEqual([CHINH, DU_PHONG]);
});

test("429 không tính là đổi vì chậm", async () => {
  vi.stubEnv("GEMINI_MODEL_MANH", FLASH);
  traLoi[CHINH] = loi(429);
  traLoi[DU_PHONG] = treo;
  const r = await chay({ han: { doiModel: DOI_MODEL, tong: 4000 } });
  expect(r).toMatchObject({ batDau: [CHINH, DU_PHONG, FLASH], hong: undefined });
  expect(hetLuot).toEqual([CHINH]);
});

test("luôn 429: đúng 1 request mỗi model, báo hết lượt", async () => {
  traLoi = { [CHINH]: loi(429), [DU_PHONG]: loi(429) };
  const r = await chay();
  expect(model()).toEqual([CHINH, DU_PHONG]);
  expect(r.hong).toMatchObject({ ma: "HET_LUOT", http: 429, model: DU_PHONG });
  expect(hetLuot).toEqual([CHINH, DU_PHONG]);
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
  const r = await chay({ han: { doiModel: DOI_MODEL, tong: 4000 } });
  expect(r).toMatchObject({ batDau: [CHINH, DU_PHONG], hong: undefined });
  await nhan[0].dut;
});

test("có chữ rồi thì hạn đổi model không cắt ngang", async () => {
  traLoi[CHINH] = (res) => {
    mo(res).write(manh("{"));
    setTimeout(() => res.end(manh("}", "STOP")), CHAM);
  };
  expect(await chay({ han: { doiModel: DOI_MODEL, tong: 4000 } })).toMatchObject({ batDau: [CHINH], chu: "{}" });
});

test("có chữ mà chưa có bản đạt thì vẫn đổi model", async () => {
  traLoi[CHINH] = viet1ManhRoiTreo;
  expect((await chay({ han: { doiModel: DOI_MODEL, tong: 4000 }, coBanDat: () => false })).batDau).toEqual([CHINH, DU_PHONG]);
});

test("đã có bản đạt thì ở lại model chính, dù chưa thấy chữ mới", async () => {
  traLoi[CHINH] = (res) => void setTimeout(() => tot(res), CHAM);
  const r = await chay({ han: { doiModel: DOI_MODEL, tong: 4000 }, coBanDat: () => true });
  expect(r).toEqual({ batDau: [CHINH], chu: '{"ban":["a"]}', hong: undefined });
  expect(model()).toEqual([CHINH]);
});

test("hết hạn tổng thì dừng hẳn, không gọi dự phòng", async () => {
  traLoi[CHINH] = treo;
  const r = await chay({ han: { tong: 800 } });
  expect(r.hong).toMatchObject({ ma: "QUA_HAN", model: CHINH });
  expect(model()).toEqual([CHINH]);
  await nhan[0].dut;
});

test("hạn tổng tính chung cho cả hai model", async () => {
  traLoi = { [CHINH]: treo, [DU_PHONG]: treo };
  const batDau = Date.now();
  const r = await chay({ han: { doiModel: DOI_MODEL, tong: 2 * DOI_MODEL } });
  expect(r.hong).toMatchObject({ ma: "QUA_HAN", model: DU_PHONG });
  expect(Date.now() - batDau).toBeLessThan(2.8 * DOI_MODEL); // tính riêng thì mất ít nhất 3 lần
});

test("không có dự phòng thì hạn đổi model không cắt model chính", async () => {
  traLoi[CHINH] = (res) => void setTimeout(() => tot(res), CHAM);
  expect((await chay({ chiModel: CHINH, han: { doiModel: DOI_MODEL, tong: 4000 } })).hong).toBeUndefined();
});

test("model kế vừa bị request khác làm hết lượt thì hạn đổi model không cắt model đang chạy", async () => {
  traLoi[CHINH] = (res) => void setTimeout(() => tot(res), CHAM);
  traLoi[DU_PHONG] = loi(429);
  const dangCho = chay({ han: { doiModel: DOI_MODEL, tong: 4000 } });
  await chay({ chiModel: DU_PHONG });
  expect(await dangCho).toEqual({ batDau: [CHINH], chu: '{"ban":["a"]}', hong: undefined });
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

test.each([
  ["lần đầu", 1, []],
  ["lần hai", 2, [CHINH]],
])("ngừng đọc ở bat-dau %s thì request của lượt đó không được gửi", async (_, dungO, daGui) => {
  traLoi[CHINH] = loi(500);
  let lan = 0;
  for await (const s of goiAi({ nhom: ["nhanh"], prompt: PROMPT, dang: DANG, han: { tong: 4000 }, huy: new AbortController().signal }))
    if (s.loai === "bat-dau" && ++lan === dungO) break;
  await new Promise((xong) => setTimeout(xong, 200)); // chờ xem có request nào tới muộn không
  expect(lan).toBe(dungO);
  expect(model()).toEqual(daGui);
});

test("khiXong: mỗi request báo một lần, có mã HTTP, finishReason, blockReason và token suy nghĩ", async () => {
  vi.stubEnv("GEMINI_MODEL_MANH", `${FLASH},${HYDROGEN}`);
  traLoi[CHINH] = loi(503);
  traLoi[DU_PHONG] = (res) => mo(res).end(`data: ${JSON.stringify({ promptFeedback: { blockReason: "SAFETY" } })}\n\n`);
  traLoi[FLASH] = (res) =>
    mo(res).end(`data: ${JSON.stringify({ candidates: [{ finishReason: "MAX_TOKENS" }], usageMetadata: { thoughtsTokenCount: 900 } })}\n\n`);
  const cac: SoLieuLuot[] = [];
  await chay({ khiXong: (s) => void cac.push(s) });
  expect(cac.map(({ ms, ...s }) => (expect(ms).toBeGreaterThanOrEqual(0), s))).toEqual([
    { model: CHINH, soManh: 0, ma: "AI_HONG", http: 503 },
    { model: DU_PHONG, soManh: 1, ma: "AI_HONG", blockReason: "SAFETY" },
    { model: FLASH, soManh: 1, ma: "AI_HONG", finishReason: "MAX_TOKENS", tokenSuyNghi: 900 },
    { model: HYDROGEN, soManh: 2, finishReason: "STOP" },
  ]);
});

test("khiXong: chữ lạ của Google không lọt vào số liệu, request chưa gửi thì không báo", async () => {
  traLoi[CHINH] = (res) => mo(res).end(manh(CHU_AI, `STOP ${CHU_AI}`));
  const cac: SoLieuLuot[] = [];
  await chay({ chiModel: CHINH, khiXong: (s) => void cac.push(s) });
  expect(cac).toHaveLength(1);
  expect(JSON.stringify(cac)).not.toContain(CHU_AI);
  await chay({ huy: AbortSignal.abort(), khiXong: (s) => void cac.push(s) });
  expect(cac).toHaveLength(1);
});

test("người dùng rời trang lúc het-luot thì không gọi model kế", async () => {
  traLoi[CHINH] = loi(429);
  const huy = new AbortController();
  const doc = async () => {
    for await (const s of goiAi({ nhom: ["nhanh"], prompt: PROMPT, dang: DANG, han: { tong: 4000 }, huy: huy.signal })) if (s.loai === "het-luot") huy.abort();
  };
  await expect(doc()).rejects.toMatchObject({ ma: "DA_HUY" });
  expect(model()).toEqual([CHINH]);
});

test("hết hạn tổng lúc het-luot thì không có thêm bat-dau nào, để lượt thơ không bị đếm dư", async () => {
  traLoi[CHINH] = loi(429);
  const cac: string[] = [];
  const doc = async () => {
    for await (const s of goiAi({ nhom: ["nhanh"], prompt: PROMPT, dang: DANG, han: { tong: 4000 }, huy: new AbortController().signal })) {
      cac.push(s.loai);
      if (s.loai !== "het-luot") continue;
      const tre = Date.now() + 5000;
      vi.spyOn(Date, "now").mockImplementation(() => tre);
    }
  };
  await expect(doc()).rejects.toMatchObject({ ma: "QUA_HAN" });
  expect(cac).toEqual(["bat-dau", "het-luot"]);
  expect(model()).toEqual([CHINH]);
});

test("nơi gọi ngừng đọc giữa chừng thì request bị hủy", async () => {
  traLoi[CHINH] = viet1ManhRoiTreo;
  for await (const s of goiAi({ nhom: ["nhanh", "manh"], prompt: PROMPT, dang: DANG, han: { tong: 4000 }, huy: new AbortController().signal }))
    if (s.loai === "chu") break;
  await nhan[0].dut;
  expect(model()).toEqual([CHINH]);
});

test.each([
  ["GEMINI_API_KEY", "THIEU_KEY"],
  ["GEMINI_MODEL_NHANH", "THIEU_MODEL"], // nhóm mạnh trong test vốn đang trống
])("%s trống thì báo %s, không gửi request", async (bien, ma) => {
  for (const giaTri of ["", "  ", undefined]) {
    vi.stubEnv(bien, giaTri);
    expect((await chay()).hong).toMatchObject({ name: "LoiGoiAi", ma });
  }
  expect(nhan).toEqual([]);
});

test("nhóm chỉ còn một model thì hỏng là báo lỗi luôn", async () => {
  vi.stubEnv("GEMINI_MODEL_NHANH", CHINH);
  vi.stubEnv("GEMINI_MODEL_MANH", undefined);
  traLoi[CHINH] = loi(500);
  expect((await chay()).hong).toMatchObject({ ma: "AI_HONG", http: 500 });
  expect(model()).toEqual([CHINH]);
});

test("chiModel thì chỉ gọi đúng model đó", async () => {
  traLoi[FLASH] = loi(500);
  expect((await chay({ chiModel: FLASH })).hong).toMatchObject({ ma: "AI_HONG", model: FLASH });
  expect(model()).toEqual([FLASH]);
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
