import { execFileSync, spawnSync } from "node:child_process";
import { cpSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterEach, describe, expect, test, vi } from "vitest";
import { TEN_NHOM, demDung, nhomDuCau } from "./dem-cau";
import { KHO } from "./kho";
import { LUA_CHON_MAC_DINH, veNhomMo } from "./lua-chon";
import { layMauSan } from "./mau-san";
import { NGUOI_NHAN } from "./xung-ho";

const cau = (nhom: string, n: number, them: object = {}) =>
  Array.from({ length: n }, (_, i) => ({ id: `${nhom}${i}`, nhom, the: "van-xuoi", giong: "am-ap", duyet: true, chu: "Chúc {g}", ...them }));

afterEach(() => vi.unstubAllEnvs());

describe("mở nhóm khi đủ 3 câu đã duyệt", () => {
  test("đủ 3 thì mở, 2 thì chưa, câu chưa duyệt và thơ không tính", () => {
    expect(nhomDuCau(cau("sep", 3))).toEqual(["sep"]);
    expect(nhomDuCau([...cau("sep", 2), ...cau("sep", 5, { duyet: false }), ...cau("sep", 5, { the: "luc-bat" })])).toEqual([]);
  });
  test("đủ nhóm dùng chung thì các nhóm mượn được đều mở, riêng nhà có tang không mượn", () => {
    expect(nhomDuCau(cau("ch", 3))).toEqual(Object.keys(TEN_NHOM).filter((n) => n !== "tg"));
    expect(nhomDuCau([...cau("sep", 2), ...cau("ch", 1)])).toEqual(["sep"]);
  });
  test("bạn thân không tính câu trang trọng của nhóm dùng chung", () => {
    for (const giong of ["kinh-trong", "xua"]) expect(nhomDuCau(cau("ch", 3, { giong }))).not.toContain("bt");
  });
  test("mọi người nhận đều thuộc một nhóm có tên", () => {
    for (const n of NGUOI_NHAN) expect(TEN_NHOM).toHaveProperty(n.nhom);
    for (const c of KHO) expect(TEN_NHOM).toHaveProperty(c.nhom);
  });
  test("nhóm được mở thì API ở production luôn có ít nhất 3 câu", () => {
    vi.stubEnv("NODE_ENV", "production");
    const mo = nhomDuCau(KHO);
    expect(mo.length).toBeGreaterThan(0);
    for (const nhom of mo) expect(layMauSan(nhom, { the: "luc-bat", giong: "xua" }).filter((c) => c.the === "van-xuoi").length).toBeGreaterThanOrEqual(3);
  });
  test("lúc phát triển, bảng thử lấy được đúng câu đã duyệt", () => {
    const duyet = new Set(KHO.filter((c) => c.duyet).map((c) => c.id));
    const ds = layMauSan("bm", { the: "luc-bat", giong: "am-ap" }, [], true);
    expect(ds.length).toBeGreaterThan(0);
    expect(ds.every((c) => duyet.has(c.id))).toBe(true);
  });
});

describe("lựa chọn cũ trỏ vào nhóm chưa mở", () => {
  const cu = { ...LUA_CHON_MAC_DINH, vung: "bac", nguoi: "bo-me", toi: "con", goi: "bố mẹ", giong: "xua" } as const;
  test("về người đầu tiên dùng được, giữ vùng, giọng và thể", () => {
    expect(veNhomMo(cu, ["bt", "dn"])).toEqual({ ...cu, nguoi: "dong-nghiep", toi: "mình", goi: "bạn" });
  });
  test("nhóm đang mở, hoặc không nhóm nào mở, thì giữ nguyên", () => {
    expect(veNhomMo(cu, ["bm"])).toBe(cu);
    expect(veNhomMo(cu, [])).toBe(cu);
  });
});

describe("npm run kho -- --chan", () => {
  // Chạy script thật trong thư mục tạm với kho giả.
  const chay = (kho: object[], thamSo: string[], tang = false) => {
    const tam = mkdtempSync(join(tmpdir(), "kho-"));
    try {
      for (const f of ["scripts/kho.mjs", "src/lib/dem-cau.ts", "src/data/cam-nang.json"]) cpSync(f, join(tam, f), { recursive: true });
      writeFileSync(join(tam, "src/data/kho-cau.json"), JSON.stringify(kho));
      writeFileSync(join(tam, "src/lib/tinh-nang.ts"), `export const NHA_CO_TANG = ${tang};`);
      const r = spawnSync(process.execPath, ["--no-warnings", "scripts/kho.mjs", ...thamSo], { cwd: tam, encoding: "utf8" });
      return { ma: r.status, chu: r.stdout + r.stderr };
    } finally {
      rmSync(tam, { recursive: true, force: true });
    }
  };
  test("thiếu câu: cảnh báo rồi cho qua, thêm --chat thì báo lỗi", () => {
    const nhe = chay(cau("sep", 3), ["--chan"]);
    expect(nhe.ma).toBe(0);
    expect(nhe.chu).toMatch(/chưa đủ văn xuôi cho .*Ba má/);
    expect(chay(cau("sep", 3), ["--chan", "--chat"]).ma).toBe(1);
  });
  test("đủ văn xuôi thì --chat cho qua, dù còn thiếu thơ. Nhóm tạm ẩn không tính", () => {
    const r = chay(cau("ch", 3), ["--chan", "--chat"]);
    expect(r.ma).toBe(0);
    expect(r.chu).not.toContain("chưa đủ văn xuôi");
    expect(r.chu).not.toContain("tang");
    expect(r.chu).toContain("chưa đủ lục bát");
    expect(chay([...cau("ch", 3), ...cau("tg", 1)], []).chu).toContain("tg (tạm ẩn)");
  });
  test("bật lại nhà có tang thì nhóm này phải đủ câu", () => {
    const thieu = chay(cau("ch", 3), ["--chan", "--chat"], true);
    expect(thieu.ma).toBe(1);
    expect(thieu.chu).toContain("chưa đủ văn xuôi cho Nhà có tang.");
    const du = [...cau("ch", 3), ...cau("tg", 3)];
    expect(chay(du, ["--chan", "--chat"], true).ma).toBe(0);
    expect(chay(du, [], true).chu).not.toContain("(tạm ẩn)");
  });
  test("gõ sai cờ thì báo lỗi, không coi là đạt", () => {
    expect(chay(cau("ch", 3), ["--chna"]).ma).toBe(1);
    expect(chay(cau("ch", 3), ["--chat"]).ma).toBe(1);
  });
  test("build tự chạy cảnh báo, số trong bảng khớp quy tắc của app", () => {
    expect((JSON.parse(readFileSync("package.json", "utf8")) as { scripts: { build: string } }).scripts.build).toBe(
      "node --no-warnings scripts/kho.mjs --chan && next build",
    );
    const bang = execFileSync(process.execPath, ["--no-warnings", "scripts/kho.mjs", "--chan"], {
      encoding: "utf8",
      env: { ...process.env, FORCE_COLOR: "0" },
    });
    for (const [nhom, ten] of Object.entries(TEN_NHOM).filter(([n]) => n !== "tg")) {
      const dong = bang.split("\n").find((d) => d.startsWith(`│ ${ten} `))!;
      expect(Number(dong.split("│")[2])).toBe(demDung(KHO, nhom, "van-xuoi"));
    }
  });
});
