import type { Page } from "@playwright/test";
import { expect, kiemKhongCuonNgang, kiemTiepCan, test } from "../ho-tro";

const MAI = "Ông đồ mài mực";
const VIET = "Ông đồ chấm bút viết lại";
const o = (page: Page, ten: string) => page.getByRole("region", { name: ten });
const canh = (page: Page, ten: string) => o(page, ten).getByTestId("canh-cho");
const bam = (page: Page, ten: string, nut: string) => o(page, ten).getByRole("button", { name: nut, exact: true }).click();
/** Animation lặp mãi của cảnh. Loại chỉ bày đồ hay hiện dần thì chạy xong ngay nên bỏ qua. */
const dangChay = (page: Page, ten: string) =>
  canh(page, ten).evaluate((c) => [
    ...new Set(
      c
        .getAnimations({ subtree: true })
        .filter((a) => a.effect!.getTiming().iterations === Infinity)
        .map((a) => a.playState),
    ),
  ]);
const cuonKhuat = (page: Page) =>
  page.evaluate(() => {
    document.body.style.paddingBottom = "3000px";
    window.scrollTo(0, document.body.scrollHeight);
  });

test.beforeEach(async ({ page }) => {
  await page.goto("/xem-thu");
  // Bấm trước khi React chạy thì nút chưa có tác dụng.
  await page.waitForFunction(() => Object.keys(document.querySelector("button")!).some((k) => k.startsWith("__react")));
});

for (const mau of ["Sáng", "Tối"])
  test(`dễ tiếp cận khi đang chờ, màu ${mau.toLowerCase()}`, async ({ page }) => {
    await page.getByRole("radio", { name: mau }).check();
    await bam(page, MAI, "Chờ mãi");
    await expect(canh(page, MAI)).toBeVisible();
    await expect(o(page, MAI).getByRole("status")).toHaveText("Ông đồ đang mài mực");
    await kiemKhongCuonNgang(page);
    await kiemTiepCan(page);
  });

test("kết quả ra ngay, cảnh thu ở nền, không đẩy và không che kết quả", async ({ page }) => {
  // Giữ đồng hồ đứng yên để bắt đúng lúc cảnh đang thu.
  await page.clock.install();
  await page.clock.pauseAt(Date.now() + 60_000);
  await bam(page, MAI, "Chờ mãi");
  await page.clock.runFor(201);
  await expect(canh(page, MAI)).toBeVisible();
  await bam(page, MAI, "Có kết quả");
  const ketQua = o(page, MAI).getByText("Kết quả nằm ở đây");
  await expect(ketQua).toBeVisible();
  await expect(canh(page, MAI)).toBeAttached();
  await expect(o(page, MAI).getByRole("status")).toBeEmpty();
  const truoc = (await ketQua.boundingBox())!;
  const trenCung = await ketQua.evaluate((p) => {
    const { x, y, width, height } = p.getBoundingClientRect();
    return document.elementFromPoint(x + width / 2, y + height / 2) === p;
  });
  expect(trenCung).toBe(true);
  await page.clock.runFor(601);
  await expect(canh(page, MAI)).toHaveCount(0);
  expect((await ketQua.boundingBox())!.y).toBe(truoc.y);
});

test("dòng trạng thái chỉ đổi khi việc đổi, không lặp", async ({ page }) => {
  const status = o(page, VIET).getByRole("status");
  await status.evaluate((p) => {
    const w = window as unknown as { nghe: string[] };
    w.nghe = [];
    new MutationObserver(() => w.nghe.push(p.textContent!)).observe(p, { childList: true, characterData: true, subtree: true });
  });
  await bam(page, VIET, "Chờ mãi");
  await expect(status).toHaveText("Ông đồ đang mài mực");
  // Cuộn đi rồi về làm cảnh dừng và chạy lại, nhưng không được đọc lại dòng chữ.
  await cuonKhuat(page);
  await expect(canh(page, VIET)).toHaveAttribute("data-dung");
  await page.evaluate(() => window.scrollTo(0, 0));
  await bam(page, VIET, "Đổi dòng chữ");
  await expect(status).toHaveText("Đang soát vần");
  expect(await page.evaluate(() => (window as unknown as { nghe: string[] }).nghe)).toEqual(["Ông đồ đang mài mực", "Đang soát vần"]);
});

for (const ten of [MAI, VIET])
  test(`${ten}: dừng khi cuộn khuất và khi chuyển ứng dụng, rồi chạy tiếp`, async ({ page }) => {
    await bam(page, ten, "Chờ mãi");
    await canh(page, ten).scrollIntoViewIfNeeded();
    await expect.poll(() => dangChay(page, ten)).toEqual(["running"]);
    await cuonKhuat(page);
    await expect.poll(() => dangChay(page, ten)).toEqual(["paused"]);
    await canh(page, ten).scrollIntoViewIfNeeded();
    await expect.poll(() => dangChay(page, ten)).toEqual(["running"]);
    const an = (hidden: boolean) =>
      page.evaluate((v) => {
        Object.defineProperty(document, "hidden", { value: v, configurable: true });
        document.dispatchEvent(new Event("visibilitychange"));
      }, hidden);
    await an(true);
    await expect.poll(() => dangChay(page, ten)).toEqual(["paused"]);
    await an(false);
    await expect.poll(() => dangChay(page, ten)).toEqual(["running"]);
  });

test("đang mờ mà bị cuộn khuất thì vẫn được gỡ", async ({ page }) => {
  await bam(page, VIET, "Chờ mãi");
  await canh(page, VIET).scrollIntoViewIfNeeded();
  await expect.poll(() => dangChay(page, VIET)).toEqual(["running"]);
  await cuonKhuat(page);
  await expect(canh(page, VIET)).toHaveAttribute("data-dung");
  // Bấm bằng code để trang không tự cuộn về chỗ nút.
  await o(page, VIET)
    .getByRole("button", { name: "Có kết quả" })
    .evaluate((n: HTMLElement) => n.click());
  await expect(canh(page, VIET).locator("[data-tat]")).toBeAttached();
  await expect(canh(page, VIET)).toHaveCount(0);
});

test("hết chờ: cảnh mờ dần cùng lúc lời chúc hiện dần, trang không nhảy", async ({ page }) => {
  await canh(page, MAI).or(o(page, MAI)).first().scrollIntoViewIfNeeded();
  const khung = await o(page, MAI).evaluate(async (vung) => {
    const nut = [...vung.querySelectorAll("button")].find((b) => b.textContent!.includes("Thử cảnh mờ"))!;
    const duoi = [...vung.querySelectorAll("p")].find((p) => p.textContent!.startsWith("Dòng này nằm dưới"))!;
    nut.click();
    const ds: { canh: number | null; loi: number | null; yLoi: number | null; yDuoi: number }[] = [];
    const tu = performance.now();
    while (performance.now() - tu < 3200) {
      await new Promise(requestAnimationFrame);
      const c = vung.querySelector(".canh-cho");
      const loi = [...vung.querySelectorAll("p")].find((p) => p.textContent!.startsWith("Lời chúc mẫu thứ nhất"));
      const y = (e: Element) => Math.round(e.getBoundingClientRect().top + scrollY);
      ds.push({
        canh: c && +getComputedStyle(c).opacity,
        loi: loi ? +getComputedStyle(loi.parentElement!).opacity : null,
        yLoi: loi ? y(loi) : null,
        yDuoi: y(duoi),
      });
    }
    return ds;
  });
  const cho = khung.slice(khung.findIndex((k) => k.loi === null)).filter((k) => k.loi === null);
  const xong = khung.slice(khung.lastIndexOf(cho.at(-1)!) + 1);
  // Có lúc cả hai cùng thấy được một phần. Không đếm khung hình, vì máy bận thì vẽ được ít hơn.
  expect(xong.filter((k) => k.canh !== null && k.canh > 0.05 && k.canh < 0.95 && k.loi! > 0.05 && k.loi! < 0.95).length).toBeGreaterThan(0);
  expect(xong.at(-1)).toMatchObject({ canh: null, loi: 1 });
  // Từ khung hình đầu tiên có lời chúc tới khi gỡ cảnh, không gì được dời chỗ. Lúc chờ cũng vậy.
  expect(new Set(xong.map((k) => k.yLoi)).size).toBe(1);
  expect(new Set(xong.map((k) => k.yDuoi)).size).toBe(1);
  expect(new Set(cho.map((k) => k.yDuoi)).size).toBe(1);
});

test("đổi cảnh giữa chừng: cảnh mới hiện đè lên cảnh cũ rồi còn một cảnh", async ({ page }) => {
  await bam(page, MAI, "Chờ mãi");
  await expect(canh(page, MAI).locator("svg")).toHaveCount(1);
  // Hai cảnh chỉ chồng nhau 0,45 giây, nên đếm ngay trong trang, không chờ Playwright hỏi.
  const nhieuNhat = await o(page, MAI).evaluate(async (vung) => {
    const dem = () => vung.querySelectorAll('[data-testid="canh-cho"] svg').length;
    let nhieuNhat = dem();
    const canh = new MutationObserver(() => (nhieuNhat = Math.max(nhieuNhat, dem())));
    canh.observe(vung, { childList: true, subtree: true });
    [...vung.querySelectorAll("button")].find((b) => b.textContent === "Đổi cảnh")!.click();
    await new Promise((xong) => setTimeout(xong, 600));
    canh.disconnect();
    return nhieuNhat;
  });
  expect(nhieuNhat).toBe(2);
  await expect(canh(page, MAI).locator("svg")).toHaveCount(1);
  await expect(canh(page, MAI).locator("svg")).toHaveAttribute("data-viec", "viet");
});

test("HTML từ server không có keyframes của cảnh", async ({ page }) => {
  expect(await (await page.request.get("/xem-thu")).text()).not.toContain("@keyframes ong-do");
});

for (const cach of ["nút trên trang", "cài đặt của máy"])
  test(`giảm chuyển động bằng ${cach}: đứng yên, vẫn có chữ`, async ({ page }) => {
    if (cach === "nút trên trang") await page.getByLabel("Giảm chuyển động").check();
    else await page.emulateMedia({ reducedMotion: "reduce" });
    await bam(page, VIET, "Chờ mãi");
    await expect(canh(page, VIET)).toBeVisible();
    await expect(o(page, VIET).getByRole("status")).toHaveText("Ông đồ đang mài mực");
    expect(await dangChay(page, VIET)).toEqual([]);
  });
