import type { Page } from "@playwright/test";
import { expect, kiemKhongCuonNgang, kiemTiepCan, test } from "../ho-tro";

const DUNG_YEN = "Hình tạm đứng yên";
const XOAY = "Ô xoay để thử việc dừng";
const o = (page: Page, ten: string) => page.getByRole("region", { name: ten });
const canh = (page: Page, ten: string) => o(page, ten).getByTestId("canh-cho");
const bam = (page: Page, ten: string, nut: string) => o(page, ten).getByRole("button", { name: nut, exact: true }).click();
const dangChay = (page: Page) => canh(page, XOAY).evaluate((c) => c.getAnimations({ subtree: true }).map((a) => a.playState));

test.beforeEach(async ({ page }) => {
  await page.goto("/xem-thu");
  // Bấm trước khi React chạy thì nút chưa có tác dụng.
  await page.waitForFunction(() => Object.keys(document.querySelector("button")!).some((k) => k.startsWith("__react")));
});

for (const mau of ["Sáng", "Tối"])
  test(`dễ tiếp cận khi đang chờ, màu ${mau.toLowerCase()}`, async ({ page }) => {
    await page.getByRole("radio", { name: mau }).check();
    await bam(page, DUNG_YEN, "Chờ mãi");
    await expect(canh(page, DUNG_YEN)).toBeVisible();
    await expect(o(page, DUNG_YEN).getByRole("status")).toHaveText("Ông đồ đang mài mực");
    await kiemKhongCuonNgang(page);
    await kiemTiepCan(page);
  });

test("kết quả ra ngay, cảnh thu ở nền, không đẩy và không che kết quả", async ({ page }) => {
  // Giữ đồng hồ đứng yên để bắt đúng lúc cảnh đang thu.
  await page.clock.install();
  await page.clock.pauseAt(Date.now() + 60_000);
  await bam(page, DUNG_YEN, "Chờ mãi");
  await page.clock.runFor(201);
  await expect(canh(page, DUNG_YEN)).toBeVisible();
  await bam(page, DUNG_YEN, "Có kết quả");
  const ketQua = o(page, DUNG_YEN).getByText("Kết quả nằm ở đây");
  await expect(ketQua).toBeVisible();
  await expect(canh(page, DUNG_YEN)).toBeAttached();
  await expect(o(page, DUNG_YEN).getByRole("status")).toBeEmpty();
  const truoc = (await ketQua.boundingBox())!;
  const trenCung = await ketQua.evaluate((p) => {
    const { x, y, width, height } = p.getBoundingClientRect();
    return document.elementFromPoint(x + width / 2, y + height / 2) === p;
  });
  expect(trenCung).toBe(true);
  await page.clock.runFor(500);
  await expect(canh(page, DUNG_YEN)).toHaveCount(0);
  expect((await ketQua.boundingBox())!.y).toBe(truoc.y);
});

test("dòng trạng thái chỉ đổi khi việc đổi, không lặp", async ({ page }) => {
  const status = o(page, XOAY).getByRole("status");
  await status.evaluate((p) => {
    const w = window as unknown as { nghe: string[] };
    w.nghe = [];
    new MutationObserver(() => w.nghe.push(p.textContent!)).observe(p, { childList: true, characterData: true, subtree: true });
  });
  await bam(page, XOAY, "Chờ mãi");
  await expect(status).toHaveText("Ông đồ đang mài mực");
  // Cuộn đi rồi về làm cảnh dừng và chạy lại, nhưng không được đọc lại dòng chữ.
  await page.evaluate(() => {
    document.body.style.paddingBottom = "3000px";
    window.scrollTo(0, document.body.scrollHeight);
  });
  await expect(canh(page, XOAY)).toHaveAttribute("data-dung");
  await page.evaluate(() => window.scrollTo(0, 0));
  await bam(page, XOAY, "Đổi dòng chữ");
  await expect(status).toHaveText("Đang soát vần");
  expect(await page.evaluate(() => (window as unknown as { nghe: string[] }).nghe)).toEqual(["Ông đồ đang mài mực", "Đang soát vần"]);
});

test("dừng khi cuộn khuất, chạy tiếp khi thấy lại", async ({ page }) => {
  await bam(page, XOAY, "Chờ mãi");
  await canh(page, XOAY).scrollIntoViewIfNeeded();
  await expect.poll(() => dangChay(page)).toEqual(["running"]);
  await page.evaluate(() => {
    document.body.style.paddingBottom = "3000px";
    window.scrollTo(0, document.body.scrollHeight);
  });
  await expect.poll(() => dangChay(page)).toEqual(["paused"]);
  await canh(page, XOAY).scrollIntoViewIfNeeded();
  await expect.poll(() => dangChay(page)).toEqual(["running"]);
});

test("dừng khi chuyển sang ứng dụng khác", async ({ page }) => {
  await bam(page, XOAY, "Chờ mãi");
  await canh(page, XOAY).scrollIntoViewIfNeeded();
  await expect.poll(() => dangChay(page)).toEqual(["running"]);
  const an = (hidden: boolean) =>
    page.evaluate((v) => {
      Object.defineProperty(document, "hidden", { value: v, configurable: true });
      document.dispatchEvent(new Event("visibilitychange"));
    }, hidden);
  await an(true);
  await expect.poll(() => dangChay(page)).toEqual(["paused"]);
  await an(false);
  await expect.poll(() => dangChay(page)).toEqual(["running"]);
});

for (const cach of ["nút trên trang", "cài đặt của máy"])
  test(`giảm chuyển động bằng ${cach}: đứng yên, vẫn có chữ`, async ({ page }) => {
    if (cach === "nút trên trang") await page.getByLabel("Giảm chuyển động").check();
    else await page.emulateMedia({ reducedMotion: "reduce" });
    await bam(page, XOAY, "Chờ mãi");
    await expect(canh(page, XOAY)).toBeVisible();
    await expect(o(page, XOAY).getByRole("status")).toHaveText("Ông đồ đang mài mực");
    expect(await dangChay(page)).toEqual([]);
  });
