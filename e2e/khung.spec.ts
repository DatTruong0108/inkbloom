import type { Page } from "@playwright/test";
import { expect, kiemKhongCuonNgang, kiemTiepCan, test } from "./ho-tro";

/** Chèn phần tử trước lúc này thì React báo lệch HTML. */
const choReact = (page: Page) => page.waitForFunction(() => Object.keys(document.querySelector("h1")!).some((k) => k.startsWith("__react")));

const TRANG = [
  { tab: "Lời chúc", duongDan: "/", tua: "Những ngày Xuân đi, Xuân lại lại" },
  { tab: "Cẩm nang", duongDan: "/cam-nang", tua: "Cẩm nang đối đáp họ hàng" },
];

for (const { tab, duongDan, tua } of TRANG) {
  for (const mau of ["light", "dark"] as const)
    test(`${duongDan} dễ tiếp cận, chế độ ${mau === "light" ? "sáng" : "tối"}`, async ({ page }) => {
      await page.emulateMedia({ colorScheme: mau });
      await page.goto(duongDan);
      await expect(page.getByRole("heading", { level: 1 })).toHaveText(tua);
      await expect(page.locator('nav [aria-current="page"]')).toHaveText(tab);
      await kiemKhongCuonNgang(page);
      await kiemTiepCan(page);
    });

  test(`${duongDan}: tab dưới cùng trên điện thoại, trên đầu từ 768px, đứng yên khi cuộn`, async ({ page }) => {
    await page.goto(duongDan);
    await choReact(page);
    await page.evaluate(() => {
      const dem = document.createElement("div");
      dem.style.height = "3000px";
      document.querySelector("main")!.append(dem);
    });
    const { width, height } = page.viewportSize()!;
    for (const rong of [width, 767, 768]) {
      await page.setViewportSize({ width: rong, height });
      for (const cuon of [0, 1000]) {
        await page.evaluate((y) => window.scrollTo(0, y), cuon);
        const o = (await page.getByRole("navigation").boundingBox())!;
        if (rong < 768) expect(Math.abs(o.y + o.height - height)).toBeLessThanOrEqual(1);
        else expect(Math.abs(o.y)).toBeLessThanOrEqual(1);
      }
      for (const link of await page.getByRole("navigation").getByRole("link").all()) {
        const o = (await link.boundingBox())!;
        expect(Math.min(o.width, o.height)).toBeGreaterThanOrEqual(44);
      }
      await kiemKhongCuonNgang(page);
    }
  });
}

test("chuyển tab qua lại", async ({ page }) => {
  await page.goto("/");
  for (const { tab, duongDan, tua } of [...TRANG].reverse()) {
    await page.getByRole("link", { name: tab }).click();
    await expect(page).toHaveURL(duongDan);
    await expect(page.getByRole("heading", { level: 1 })).toHaveText(tua);
    await expect(page.locator('nav [aria-current="page"]')).toHaveText(tab);
  }
});

test("thanh tab chừa vùng an toàn của iPhone", async ({ page, browserName }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/");
  // Thiếu viewport-fit=cover thì iPhone luôn báo vùng an toàn bằng 0.
  await expect(page.locator('meta[name="viewport"]')).toHaveAttribute("content", /viewport-fit=cover/);
  if (browserName !== "chromium") return; // chỉ Chromium giả lập được vùng an toàn
  const cdp = await page.context().newCDPSession(page);
  await cdp.send("Emulation.setSafeAreaInsetsOverride", { insets: { bottom: 34 } });
  await expect
    .poll(async () => {
      const o = (await page.getByRole("link", { name: "Lời chúc" }).boundingBox())!;
      return o.y + o.height;
    })
    .toBeLessThanOrEqual(844 - 34);
});

test("trang thử lưu thiệp nằm ngoài khung nên không có tab", async ({ page }) => {
  await page.goto("/thu-luu");
  await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
  await expect(page.getByRole("navigation")).toHaveCount(0);
});

test.describe("tắt JavaScript", () => {
  test.use({ javaScriptEnabled: false });
  test("vẫn thấy biểu mẫu với giá trị mặc định", async ({ page }) => {
    await page.goto("/");
    await expect(page.getByLabel("Người nhận", { exact: true })).toBeVisible();
    await expect(page.getByLabel("Tôi xưng")).toHaveValue("em");
    await expect(page.getByLabel("Gọi người nhận là")).toHaveValue("anh");
    await expect(page.getByLabel("Kể một chuyện về người này")).toBeVisible();
    await expect(page.getByRole("button", { name: "Viết lời chúc" })).toBeVisible();
  });
  test("vẫn thấy tiêu đề, tab và chuyển được tab", async ({ page }) => {
    await page.goto("/");
    for (const { tab, duongDan, tua } of [...TRANG].reverse()) {
      await page.getByRole("link", { name: tab }).click();
      await expect(page).toHaveURL(duongDan);
      await expect(page.getByRole("heading", { level: 1, name: tua })).toBeVisible();
      await expect(page.getByRole("link", { name: tab })).toHaveAttribute("aria-current", "page");
    }
  });
});

test("chỉ tải sáu file font đã chọn", async ({ page }) => {
  const tai = new Set<string>();
  page.on("request", (r) => {
    if (/\.(woff2?|ttf|otf)$/.test(new URL(r.url()).pathname))
      tai.add(
        new URL(r.url()).pathname
          .split("/")
          .pop()!
          .replace(/_normal.*/, ""),
      );
  });
  await page.goto("/");
  await page.evaluate(() => document.fonts.ready);
  await page.goto("/cam-nang");
  await page.evaluate(() => document.fonts.ready);
  expect([...tai].sort()).toEqual([
    "be_vietnam_pro_latin_400",
    "be_vietnam_pro_latin_700",
    "be_vietnam_pro_vietnamese_400",
    "be_vietnam_pro_vietnamese_700",
    "phudu_latin_800",
    "phudu_vietnamese_800",
  ]);
});

for (const { lop, font } of [
  { lop: "font-normal", font: "BeVietnamPro-Regular" },
  { lop: "font-bold", font: "BeVietnamPro-Bold" },
  { lop: "font-tua font-extrabold", font: "Phudu" },
])
  for (const chu of ["Xuan", "Xuân lại lại, đỏ"])
    test(`“${chu}” được vẽ bằng ${font}`, async ({ page, browserName }) => {
      await page.goto("/");
      await choReact(page);
      // Bề rộng phải y hệt khi chỉ cho phép hai họ font của app, tức là không font nào khác chen vào.
      const rong = await page.evaluate(
        async ({ lop, chu }) => {
          const p = document.createElement("span");
          p.id = "thu-font";
          p.className = `${lop} absolute text-5xl whitespace-nowrap`;
          p.textContent = chu;
          document.body.append(p);
          const ho = getComputedStyle(p)
            .fontFamily.split(",")
            .map((t) => t.trim());
          const cuaApp = ho.filter((t) => !/Fallback|system-ui|sans-serif/.test(t)).slice(0, 2);
          const { fontWeight } = getComputedStyle(p);
          await Promise.all(cuaApp.map((t) => document.fonts.load(`${fontWeight} 48px ${t}`, chu)));
          const do_ = (f: string) => {
            p.style.fontFamily = f;
            return p.getBoundingClientRect().width;
          };
          const kq = { that: do_(""), chiApp: do_(`${cuaApp.join(",")}, monospace`), arial: do_("Arial, sans-serif") };
          p.style.fontFamily = "";
          return kq;
        },
        { lop, chu },
      );
      expect(rong.that).toBeCloseTo(rong.chiApp, 1);
      expect(Math.abs(rong.that - rong.arial)).toBeGreaterThan(1);
      if (browserName !== "chromium") return; // chỉ Chromium cho biết font thật sự dùng để vẽ
      const cdp = await page.context().newCDPSession(page);
      await cdp.send("DOM.enable");
      await cdp.send("CSS.enable");
      const { root } = await cdp.send("DOM.getDocument");
      const { nodeId } = await cdp.send("DOM.querySelector", { nodeId: root.nodeId, selector: "#thu-font" });
      const { fonts } = await cdp.send("CSS.getPlatformFontsForNode", { nodeId });
      expect(fonts.length).toBeGreaterThan(0);
      for (const f of fonts) {
        expect(f.isCustomFont).toBe(true);
        expect(f.postScriptName).toContain(font);
      }
    });

test("font về trễ thì trang không nhảy", async ({ page, browserName }) => {
  let choFontVe = () => {};
  const cho = new Promise<void>((xong) => (choFontVe = xong));
  await page.route("**/*.woff2", async (route) => {
    await cho;
    await route.continue();
  });
  await page.addInitScript(() => {
    const w = window as unknown as { cls: number };
    w.cls = 0;
    new PerformanceObserver((ds) => {
      for (const e of ds.getEntries()) w.cls += (e as PerformanceEntry & { value: number }).value;
    }).observe({ type: "layout-shift", buffered: true });
  });
  await page.goto("/", { waitUntil: "domcontentloaded" });
  const viTri = async () => (await page.locator("header p").boundingBox())!.y;
  const truoc = await viTri();
  await page.waitForTimeout(300); // để trình duyệt vẽ xong bằng font thay thế
  choFontVe();
  await page.evaluate(() => document.fonts.ready);
  await page.waitForTimeout(300);
  expect(Math.abs((await viTri()) - truoc) / page.viewportSize()!.height).toBeLessThanOrEqual(0.05);
  if (browserName !== "chromium") return; // WebKit không đo layout-shift
  expect(await page.evaluate(() => (window as unknown as { cls: number }).cls)).toBeLessThanOrEqual(0.05);
});

/* ---------- Khung giấy đỏ khi chuyển tab chậm ---------- */

const khungGiay = (page: Page) => page.getByTestId("khung-tab");
/** Giữ mọi yêu cầu tải trang của Next lại, kể cả tải trước, tới khi test cho qua. */
async function giuMang(page: Page) {
  let choQua = () => {};
  const cong = new Promise<void>((xong) => (choQua = xong));
  await page.route(
    (url) => url.searchParams.has("_rsc"),
    async (route) => {
      await cong;
      await route.continue();
    },
  );
  return choQua;
}

for (const giam of [false, true])
  test(`mạng chậm: bấm tab thì hiện khung giấy đỏ sau 200 ms, có trang thì mất${giam ? ", kể cả khi giảm chuyển động" : ""}`, async ({ page }) => {
    if (giam) await page.emulateMedia({ reducedMotion: "reduce" });
    const choQua = await giuMang(page);
    await page.goto("/");
    await choReact(page);
    // Trình đọc màn hình chỉ đọc vùng trạng thái đã có từ trước, nên vùng này phải là phần tử cũ.
    await page.getByTestId("bao-tab").evaluate((p) => (p.dataset.cu = "1"));
    await page.getByRole("link", { name: "Cẩm nang" }).click();
    await expect(khungGiay(page)).toBeAttached();
    const doMo = await khungGiay(page).evaluate((k) => {
      const [a] = k.getAnimations();
      a.pause();
      const ds = [0, 199, 401].map((t) => {
        a.currentTime = t;
        const { opacity, visibility } = getComputedStyle(k);
        return [+opacity, visibility];
      });
      a.finish(); // play() thì chạy lại từ đầu, khung ẩn thêm 200 ms
      return ds;
    });
    expect(doMo).toEqual([
      [0, "hidden"],
      [0, "hidden"],
      [1, "visible"],
    ]);
    await expect(khungGiay(page)).toContainText("Đang mở Cẩm nang…");
    await expect(page.getByRole("status").filter({ hasText: "Đang mở Cẩm nang…" })).toHaveCount(1); // không đọc hai lần
    await expect(page.locator('[data-testid="bao-tab"][data-cu]')).toHaveText("Đang mở Cẩm nang…");
    // Che nội dung cũ, nhưng thanh tab vẫn nằm trên và bấm được.
    const tren = await page.evaluate(() => {
      const nav = document.querySelector("nav")!;
      const r = nav.getBoundingClientRect();
      return {
        giua: Boolean(document.elementFromPoint(innerWidth / 2, innerHeight / 2)?.closest('[data-testid="khung-tab"]')),
        tab: nav.contains(document.elementFromPoint(r.x + r.width / 2, r.y + r.height / 2)),
      };
    });
    expect(tren).toEqual({ giua: true, tab: true });
    await kiemKhongCuonNgang(page);
    await kiemTiepCan(page);
    choQua();
    await expect(page.getByRole("heading", { level: 1 })).toHaveText("Cẩm nang đối đáp họ hàng");
    await expect(khungGiay(page)).toHaveCount(0);
    await expect(page.getByTestId("bao-tab")).toBeEmpty();
  });

test("mạng nhanh: chuyển tab không chớp khung giấy đỏ", async ({ page }) => {
  await page.goto("/");
  await choReact(page);
  await page.waitForLoadState("networkidle"); // Next tải trước xong
  const thay = await page.evaluate(async () => {
    [...document.querySelectorAll<HTMLElement>("nav a")].find((a) => a.textContent === "Cẩm nang")!.click();
    let thay = false;
    for (const tu = performance.now(); performance.now() - tu < 800;) {
      await new Promise(requestAnimationFrame);
      const k = document.querySelector('[data-testid="khung-tab"]');
      thay ||= Boolean(k && getComputedStyle(k).visibility === "visible");
    }
    return thay;
  });
  expect(thay).toBe(false);
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Cẩm nang đối đáp họ hàng");
});
