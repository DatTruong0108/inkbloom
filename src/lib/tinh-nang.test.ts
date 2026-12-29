import { afterEach, describe, expect, test, vi } from "vitest";
import type { MauCau } from "./chon-cau-san";
import { KHO } from "./kho";

/** Nạp lại route và kho với cờ theo ý muốn. */
async function voiCo(bat: boolean) {
  vi.resetModules();
  vi.doMock("./tinh-nang", () => ({ NHA_CO_TANG: bat }));
  const [{ GET }, { nhomDangMo }] = await Promise.all([import("@/app/api/cau-san/route"), import("./kho")]);
  return { goi: (nhom: string) => GET(new Request(`http://localhost/api/cau-san?nhom=${nhom}&the=luc-bat&giong=di-dom`)), nhomDangMo };
}
afterEach(() => {
  vi.doUnmock("./tinh-nang");
  vi.resetModules();
  vi.unstubAllEnvs();
});

describe("nhà có tang đang tạm ẩn", () => {
  test("cờ trong code đang tắt", async () => {
    expect((await vi.importActual<typeof import("./tinh-nang")>("./tinh-nang")).NHA_CO_TANG).toBe(false);
  });
  test("cờ tắt: API trả lời y như một nhóm không tồn tại, trang không nhận mã nhóm", async () => {
    const { goi, nhomDangMo } = await voiCo(false);
    const [an, la] = [goi("tg"), goi("khong-co")];
    expect(an.status).toBe(400);
    expect(an.status).toBe(la.status);
    const chu = await an.text();
    expect(chu).toBe(await la.text());
    expect(chu).not.toMatch(/tang|tg/i);
    expect(nhomDangMo()).not.toContain("tg");
    expect(nhomDangMo()).toContain("sep");
  });
  test("cờ bật: chỉ ra câu đã duyệt của nhóm tang, luôn là văn xuôi", async () => {
    vi.stubEnv("NODE_ENV", "production");
    const { goi, nhomDangMo } = await voiCo(true);
    expect(nhomDangMo()).toContain("tg");
    const r = goi("tg");
    expect(r.status).toBe(200);
    const { mau } = (await r.json()) as { mau: MauCau[] };
    const tang = KHO.filter((c) => c.nhom === "tg" && c.duyet).map((c) => c.id);
    expect(mau.length).toBeGreaterThanOrEqual(3);
    expect(mau.filter((c) => !tang.includes(c.id))).toEqual([]);
  });
});
