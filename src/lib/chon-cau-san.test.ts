import { afterEach, describe, expect, test, vi } from "vitest";
import { GET } from "@/app/api/cau-san/route";
import { type MauCau, chonBa, ghiChuThieu, khopXungHo, xepMau } from "./chon-cau-san";
import { KHO, nhomDangMo } from "./kho";
import { demCauQuen, kiemLoiChuc } from "./kiem-tra";
import { TEN_GIONG, TEN_THE, type The } from "./lua-chon";
import { layMauSan } from "./mau-san";
import type { Giong } from "./prompt";
import { NGUOI_NHAN, VUNG, dien, macDinh } from "./xung-ho";

afterEach(() => vi.unstubAllEnvs());

const CAC_THE = Object.keys(TEN_THE) as The[];
const CAC_GIONG = Object.keys(TEN_GIONG) as Giong[];
const bai = (id: string) => KHO.find((c) => c.id === id)!.chu;
const x = (toi: string, goi: string, vung: (typeof VUNG)[number] = "nam") => ({ vung, toi, goi });
const mau = (id: string, chu = id, the = "van-xuoi", giong: string | null = "am-ap"): MauCau => ({ id, the, giong, chu });

test("bù cho bản AI: chỉ lấy phần còn thiếu, không trùng ý, không thêm câu quen thứ hai", () => {
  const ds = [
    mau("a", "{T} chúc {g} vạn sự như ý"),
    mau("b", "Chúc {g} ăn Tết thật vui bên cả nhà"),
    mau("c", "Sang năm {g} nhớ ngủ sớm"),
    mau("d", "Mong {g} bớt lo"),
  ];
  const bu = (...da: string[]) => chonBa(ds, x("em", "anh"), da).map((c) => c.id);
  expect(bu("Chúc anh ăn Tết thật vui bên cả nhà nha")).toEqual(["a", "c"]);
  expect(bu("Anh vạn sự như ý nha")).toEqual(["b", "c"]);
  expect(bu("một", "hai", "ba")).toEqual([]);
});

describe("thơ ghi cứng cách gọi", () => {
  test("“Chúc anh chân bước” chỉ dùng khi gọi là anh", () => {
    expect(khopXungHo(bai("lb01"), x("em", "anh"))).toBe(true);
    expect(khopXungHo(bai("lb01"), x("em", "Anh Tuấn"))).toBe(true);
    for (const goi of ["chị", "sếp", "chị Anh", "cô", "anh chị", "anh em"]) expect(khopXungHo(bai("lb01"), x("em", goi))).toBe(false);
    expect(khopXungHo(bai("lb01"), x("anh", "em"))).toBe(false);
  });
  test("“ba má” không dùng cho bố mẹ, ba mẹ hay cô Ba", () => {
    expect(khopXungHo(bai("lb10"), x("con", "ba má"))).toBe(true);
    for (const goi of ["bố mẹ", "ba mẹ", "má", "cô Ba"]) expect(khopXungHo(bai("lb10"), x("con", goi))).toBe(false);
    expect(khopXungHo(bai("lb10"), x("cháu", "ba má"))).toBe(false);
  });
  test("bài chỉ nói với má thì không gửi cho cả ba má", () => {
    expect(khopXungHo(bai("lb11"), x("con", "má"))).toBe(true);
    expect(khopXungHo(bai("lb11"), x("con", "ba má"))).toBe(false);
  });
  test("ông bà, bạn, và chữ trùng mà không phải xưng hô", () => {
    expect(khopXungHo(bai("tt02"), x("con", "ông bà"))).toBe(true); // “con cháu” không phải tự xưng
    expect(khopXungHo(bai("tt02"), x("con", "ông ngoại"))).toBe(false);
    expect(khopXungHo(bai("tt06"), x("em", "anh"))).toBe(false);
    expect(khopXungHo(bai("lb07"), x("anh", "em"))).toBe(true); // “má thắm”
    expect(khopXungHo("Chúc em vui", x("em", "anh"))).toBe(false);
  });
});

describe("chọn 3 câu", () => {
  test("tối đa một câu quen, không trùng chữ, đủ 3 thì dừng", () => {
    const ds = [mau("a", "Chúc vạn sự như ý"), mau("b", "Vạn sự như ý {nha}"), mau("c"), mau("d", "c"), mau("e"), mau("f")];
    expect(chonBa(ds, x("em", "anh")).map((c) => c.id)).toEqual(["a", "c", "e"]);
  });
  test("câu chưa thấy trước, rồi đúng thể, rồi đúng giọng", () => {
    const ds = [mau("cu", "", "luc-bat", null), mau("khac", "", "van-xuoi", "xua"), mau("dung"), mau("tho", "", "luc-bat", null)];
    expect(xepMau(ds, ["cu"], { the: "luc-bat", giong: "am-ap" }).map((c) => c.id)).toEqual(["tho", "dung", "khac", "cu"]);
  });
  test("ghi chú khi thiếu thơ hoặc thiếu giọng", () => {
    const tho = mau("t", "", "luc-bat", null);
    const lb = { the: "luc-bat", giong: "am-ap" } as const;
    const vx = { the: "van-xuoi", giong: "am-ap" } as const;
    expect(ghiChuThieu([tho, tho], lb)).toBeNull();
    expect(ghiChuThieu([tho, mau("a")], lb)).toContain("Chưa đủ thơ");
    expect(ghiChuThieu([mau("a")], lb)).toContain("Chưa có thơ");
    expect(ghiChuThieu([mau("a")], vx)).toBeNull();
    expect(ghiChuThieu([mau("a"), mau("b", "", "van-xuoi", "xua")], vx)).toContain("Chưa đủ câu đúng giọng");
  });
  test.each(["production", "test"])("mọi người nhận đang mở, vùng, thể và giọng: đủ 3 câu sạch, đúng xưng hô (%s)", (moiTruong) => {
    vi.stubEnv("NODE_ENV", moiTruong);
    // Production chỉ có câu đã duyệt. Lúc phát triển thì mọi nhóm đều mở.
    const dangMo = NGUOI_NHAN.filter((n) => moiTruong !== "production" || nhomDangMo().includes(n.nhom));
    expect(dangMo.length).toBeGreaterThan(0);
    for (const n of dangMo)
      for (const vung of VUNG)
        for (const the of CAC_THE)
          for (const giong of CAC_GIONG) {
            const xh = macDinh(n, vung);
            const ds = layMauSan(n.nhom, { the, giong });
            expect(ds.length).toBeLessThanOrEqual(9);
            const ba = chonBa(xepMau(ds, [], { the, giong }), xh);
            const chu = ba.map((c) => dien(c.chu, xh));
            expect(new Set(chu).size, `${n.id} ${vung} ${the} ${giong}`).toBe(3);
            expect(demCauQuen(chu)).toBeLessThanOrEqual(1);
            for (const c of chu) expect(c).not.toMatch(/{\w+}/);
            for (const [i, c] of ba.entries()) if (c.the === "van-xuoi") expect(kiemLoiChuc(chu[i], xh)).toEqual([]);
            if (vung === "bac") expect(chu.join()).not.toMatch(/ba má/i);
          }
  });
});

describe("lấy mẫu ở server", () => {
  test("đúng giọng đứng trước, bỏ câu đã thấy", () => {
    const giong = layMauSan("sep", { the: "van-xuoi", giong: "kinh-trong" }).map((c) => c.giong);
    expect(giong.slice(0, 4)).toEqual(Array(4).fill("kinh-trong"));
    const dau = layMauSan("sep", { the: "van-xuoi", giong: "xua" }).map((c) => c.id);
    const sau = layMauSan("sep", { the: "van-xuoi", giong: "xua" }, dau).map((c) => c.id);
    expect(sau.filter((id) => dau.includes(id))).toEqual([]);
  });
  test("bạn thân: thiếu giọng thì bù câu dí dỏm, không bao giờ mượn câu trang trọng", () => {
    const trangTrong = ["kinh-trong", "xua"];
    for (const giong of CAC_GIONG) {
      const ds = layMauSan("bt", { the: "van-xuoi", giong });
      expect(ds.slice(0, 3).map((c) => c.giong)).toEqual(Array(3).fill(giong === "am-ap" ? "am-ap" : "di-dom"));
      const tatCa = [
        ...ds,
        ...layMauSan(
          "bt",
          { the: "van-xuoi", giong },
          ds.map((c) => c.id),
        ),
      ];
      expect(tatCa.length).toBeGreaterThan(13); // có mượn câu dùng chung
      expect(tatCa.filter((c) => trangTrong.includes(c.giong!))).toEqual([]);
    }
  });
  test("nhà có tang chỉ ra câu của nhóm tang, luôn là văn xuôi", () => {
    const tang = new Set(KHO.filter((c) => c.nhom === "tg").map((c) => c.id));
    for (const the of CAC_THE) {
      const ds = layMauSan("tg", { the, giong: "di-dom" });
      expect(ds.length).toBeGreaterThanOrEqual(3);
      for (const c of ds) expect(tang.has(c.id)).toBe(true);
    }
  });
});

describe("GET /api/cau-san", () => {
  const goi = (q: string) => GET(new Request(`http://localhost/api/cau-san?${q}`));
  const DUNG = "nhom=sep&the=van-xuoi&giong=am-ap";

  test("trả mẫu còn mã, không lưu cache, không lộ cờ duyệt", async () => {
    const r = goi(DUNG);
    expect(r.status).toBe(200);
    expect(r.headers.get("cache-control")).toBe("no-store");
    const { mau } = (await r.json()) as { mau: MauCau[] };
    expect(mau).toHaveLength(9);
    expect(mau.every((c) => /{[tTgG]}/.test(c.chu))).toBe(true);
    expect(Object.keys(mau[0]).sort()).toEqual(["chu", "giong", "id", "the"]);
    const { mau: sau } = (await goi(`${DUNG}&bo=${mau.map((c) => c.id).join()}`).json()) as { mau: MauCau[] };
    expect(sau.filter((c) => mau.some((d) => d.id === c.id))).toEqual([]);
  });
  test("nhóm lạ, thiếu mục, gửi kèm xưng hô hay danh sách hỏng thì trả 400", async () => {
    for (const q of ["", "nhom=la&the=van-xuoi&giong=am-ap", "nhom=sep&the=van-xuoi", `${DUNG}&goi=anh`, `${DUNG}&bo=`, `${DUNG}&bo=${"a,".repeat(200)}a`]) {
      const r = goi(q);
      expect(r.status, q).toBe(400);
      expect(r.headers.get("cache-control")).toBe("no-store");
      expect(await r.json()).toEqual({ error: { code: "DU_LIEU_SAI", message: "Yêu cầu không hợp lệ" } });
    }
  });
  test("production không bao giờ trả câu chưa duyệt", async () => {
    vi.stubEnv("NODE_ENV", "production");
    const duyet = new Set(KHO.filter((c) => c.duyet).map((c) => c.id));
    for (const nhom of new Set(KHO.map((c) => c.nhom).filter((n) => n !== "tg")))
      for (const the of CAC_THE) {
        const { mau } = (await goi(`nhom=${nhom}&the=${the}&giong=xua`).json()) as { mau: MauCau[] };
        expect(mau.filter((c) => !duyet.has(c.id))).toEqual([]);
      }
  });
});
