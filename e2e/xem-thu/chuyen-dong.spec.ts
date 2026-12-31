import type { Page } from "@playwright/test";
import { CHU, DAI_KHUC, VAI, VONG_MAI, VONG_VIET, lat } from "../../src/app/features/cho/ong-do-nhip";
import { expect, test } from "../ho-tro";

const MAI = "Ông đồ mài mực";
const VIET = "Ông đồ chấm bút viết lại";
const BUOC = 0.05;
/** Cổ tay trong tọa độ của từng bàn tay, giống CO_MAI, CO_CHAM và CO_VIET trong ong-do-nhip.ts. */
const CO_TAY = { mai: [17, -34], cham: [22, -31], viet: [-21, -44] } as const;

const o = (page: Page, ten: string) => page.getByRole("region", { name: ten });
const canh = (page: Page, ten: string) => o(page, ten).getByTestId("canh-cho");
const hienCanh = async (page: Page, ten: string) => {
  await o(page, ten).getByRole("button", { name: "Chờ mãi", exact: true }).click();
  await expect(canh(page, ten).locator("svg")).toBeVisible();
};
/** Mọi mốc keyframe và điểm nằm giữa hai mốc, nơi trình duyệt tự nội suy nên dễ lệch nhất. */
const mocGiua = (vong: number) => Array.from({ length: Math.round((2 * vong) / BUOC) }, (_, i) => (i * BUOC) / 2);

type MaTran = [number, number, number, number, number, number];
type Anh = { than: MaTran; dau: MaTran; bap: MaTran; khuyu: MaTran; cang: MaTran; co: MaTran; tay: MaTran };
/** Dừng cảnh ở từng giây rồi đọc vị trí thật mà trình duyệt vẽ, theo tọa độ của hình. */
const chup = (page: Page, ten: string, viec: "mai" | "viet", giay: number[]) =>
  canh(page, ten).evaluate(
    (c, { viec, giay }): Anh[] => {
      const ds = c.getAnimations({ subtree: true }) as CSSAnimation[];
      const svg = c.querySelector("svg")!;
      const cua = (phan: string, trong: Element = svg) =>
        ds
          .map((a) => (a.animationName === `ong-do-${viec}-${phan}` ? (a.effect as KeyframeEffect).target : null))
          .find((e) => e && trong.contains(e)) as SVGGraphicsElement;
      const canhTay = svg.querySelector('[data-testid="canh-tay"]')!;
      const phan = {
        than: svg.querySelector<SVGGraphicsElement>('[data-testid="than"]')!,
        dau: svg.querySelector<SVGGraphicsElement>('[data-testid="dau"]')!,
        bap: cua("bap", canhTay),
        khuyu: cua("khuyu", canhTay),
        cang: cua("cang", canhTay),
        co: cua("co", canhTay),
        tay: cua("tay"),
      };
      return giay.map((t) => {
        for (const a of ds) {
          a.pause();
          a.currentTime = t * 1000;
        }
        const goc = svg.getScreenCTM()!.inverse();
        return Object.fromEntries(
          Object.entries(phan).map(([k, e]) => {
            const m = goc.multiply(e.getScreenCTM()!);
            return [k, [m.a, m.b, m.c, m.d, m.e, m.f]];
          }),
        ) as Anh;
      });
    },
    { viec, giay },
  );
const dat = ([a, b, c, d, e, f]: MaTran, [x, y]: readonly [number, number]) => [a * x + c * y + e, b * x + d * y + f] as const;
const xa = (p: readonly [number, number], q: readonly [number, number]) => Math.hypot(p[0] - q[0], p[1] - q[1]);
const lechNhat = (a: Anh, b: Anh) => Math.max(...(Object.keys(a) as (keyof Anh)[]).flatMap((k) => a[k].map((v, i) => Math.abs(v - b[k][i]))));

test.beforeEach(async ({ page }) => {
  await page.goto("/xem-thu");
  // Bấm trước khi React chạy thì nút chưa có tác dụng.
  await page.waitForFunction(() => Object.keys(document.querySelector("button")!).some((k) => k.startsWith("__react")));
});

for (const { ten, viec, vong } of [
  { ten: MAI, viec: "mai", vong: VONG_MAI },
  { ten: VIET, viec: "viet", vong: VONG_VIET },
] as const) {
  test(`${ten}: vai, khuỷu, cổ tay không rời nhau ở mốc lẫn giữa hai mốc`, async ({ page }) => {
    await hienCanh(page, ten);
    const giay = mocGiua(vong);
    const anh = await chup(page, ten, viec, giay);
    const te = { vai: 0, tay: 0, khuyu: 0, mieng: 0 };
    let soLanDoTay = 0;
    anh.forEach((a, i) => {
      const goc = (m: MaTran) => dat(m, [0, 0]);
      te.vai = Math.max(te.vai, xa(dat(a.than, [VAI.x, VAI.y]), goc(a.bap)));
      te.khuyu = Math.max(te.khuyu, xa(dat(a.bap, [0, DAI_KHUC]), goc(a.khuyu)), xa(goc(a.cang), goc(a.khuyu)));
      te.mieng = Math.max(te.mieng, xa(dat(a.cang, [0, DAI_KHUC]), goc(a.co)));
      // Đang lật thì bàn tay hẹp lại và cổ tay chạy từ bên này sang bên kia bút, nên không đo.
      const ben = viec === "mai" ? "mai" : lat(giay[i]) === 1 ? "cham" : lat(giay[i]) === -1 ? "viet" : null;
      if (!ben) return;
      soLanDoTay++;
      te.tay = Math.max(te.tay, xa(dat(a.tay, CO_TAY[ben]), goc(a.co)));
    });
    expect(soLanDoTay).toBeGreaterThan(giay.length * 0.85);
    expect.soft(te.vai, "vai rời thân").toBeLessThanOrEqual(0.5);
    expect.soft(te.tay, "bàn tay rời cổ tay").toBeLessThanOrEqual(0.5);
    expect.soft(te.khuyu, "khuỷu hở").toBeLessThanOrEqual(3);
    expect.soft(te.mieng, "miệng tay áo hở").toBeLessThanOrEqual(3);
  });

  test(`${ten}: thân và đầu có chuyển động, đầu vòng khớp cuối vòng`, async ({ page }) => {
    await hienCanh(page, ten);
    const anh = await chup(page, ten, viec, mocGiua(vong));
    const goc = ([a, b]: MaTran) => (Math.atan2(b, a) * 180) / Math.PI;
    for (const k of ["than", "dau"] as const) {
      const ds = anh.map((a) => goc(a[k]));
      expect(Math.max(...ds) - Math.min(...ds), k).toBeGreaterThan(2);
    }
    const [dau, cuoi] = await chup(page, ten, viec, [0, vong - 0.0001]);
    expect(lechNhat(dau, cuoi)).toBeLessThan(0.1);
  });

  test(`${ten}: chỉ đổi transform và opacity`, async ({ page }) => {
    await hienCanh(page, ten);
    const thuocTinh = await canh(page, ten).evaluate((c) => [
      ...new Set(c.getAnimations({ subtree: true }).flatMap((a) => (a.effect as KeyframeEffect).getKeyframes().flatMap((k) => Object.keys(k)))),
    ]);
    expect(thuocTinh.filter((t) => !["offset", "computedOffset", "easing", "composite"].includes(t)).sort()).toEqual(["opacity", "transform"]);
  });
}

test("chữ Xuân: mỗi chấm mực hiện đúng lúc ngòi đi qua, viết xong thì đủ, vòng nào cũng bắt đầu bằng giấy trống", async ({ page }) => {
  await hienCanh(page, VIET);
  const cham = CHU.map(({ d, luc }) => ({ luc, cuoi: d.split("L")[1].split(" ").map(Number) }));
  const kq = await canh(page, VIET).evaluate(
    (c, { cham, vong }) => {
      const ds = c.getAnimations({ subtree: true });
      const svg = c.querySelector("svg")!;
      const chu = svg.querySelector('[data-testid="chu"]')!;
      const muc = [...chu.children];
      const but = svg.querySelector<SVGGraphicsElement>('[data-testid="but-viet"]')!;
      const tai = (giay: number) => {
        for (const a of ds) {
          a.pause();
          a.currentTime = giay * 1000;
        }
        return { ca: +getComputedStyle(chu.parentElement!).opacity, hien: muc.map((m) => +getComputedStyle(m).opacity) };
      };
      let xaNhat = 0;
      const saiLuc: number[] = [];
      cham.forEach(({ luc, cuoi }, i) => {
        // Phần trăm trong keyframes làm tròn hai số lẻ, tức 1 ms.
        if (tai(luc - 0.002).hien[i] !== 0 || tai(luc + 0.002).hien[i] !== 1) saiLuc.push(i);
        const m = svg.getScreenCTM()!.inverse().multiply(but.getScreenCTM()!);
        xaNhat = Math.max(xaNhat, Math.hypot(m.e - cuoi[0], m.f - cuoi[1]));
      });
      const dau = Math.min(...cham.map((x) => x.luc));
      const xong = Math.max(...cham.map((x) => x.luc));
      const thay = (t: number) => {
        const { ca, hien } = tai(t);
        return { it: ca * Math.min(...hien), nhieu: ca * Math.max(...hien) };
      };
      // Từ lúc cảnh hiện ra tới trước chấm đầu tiên, và đoạn cuối vòng: giấy phải trống hẳn.
      let thayTruoc = 0;
      for (let t = 0; t < dau - 0.005; t += 0.01) thayTruoc = Math.max(thayTruoc, thay(t).nhieu);
      for (let t = vong - 0.2; t < vong; t += 0.01) thayTruoc = Math.max(thayTruoc, thay(t).nhieu);
      const du = [xong + 0.01, xong + 0.3, xong + 0.6].map((t) => thay(t).it);
      // Mờ dần chứ không tắt phụt.
      let nhayNhat = 0;
      for (let t = xong + 0.6, cu = 1; t < vong; t += 0.02) {
        const nay = thay(t).nhieu;
        nhayNhat = Math.max(nhayNhat, Math.abs(nay - cu));
        cu = nay;
      }
      return { so: muc.length, saiLuc, xaNhat, thayTruoc, du, nhayNhat };
    },
    { cham, vong: VONG_VIET },
  );
  expect(kq.so).toBe(CHU.length);
  expect(kq.saiLuc).toEqual([]);
  expect(kq.xaNhat).toBeLessThanOrEqual(2);
  expect(kq.thayTruoc).toBe(0);
  expect(kq.du).toEqual([1, 1, 1]);
  expect(kq.nhayNhat).toBeLessThan(0.1);
});

test("giảm chuyển động: cả hai cảnh đứng yên ở cùng tư thế mài mực", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  const anh: Buffer[] = [];
  for (const ten of [MAI, VIET]) {
    await hienCanh(page, ten);
    expect(await canh(page, ten).evaluate((c) => c.getAnimations({ subtree: true }).length)).toBe(0);
    // Đặt cùng một chỗ trên màn hình, để hai ảnh không lệch nhau vì làm tròn điểm ảnh.
    await canh(page, ten).evaluate((c) => c.setAttribute("style", "position:fixed;inset:0 auto auto 0;z-index:9;background:#fff"));
    anh.push(await canh(page, ten).screenshot());
    await canh(page, ten).evaluate((c) => c.removeAttribute("style"));
  }
  expect(anh[0].equals(anh[1])).toBe(true);
});
