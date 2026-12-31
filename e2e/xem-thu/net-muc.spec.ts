import type { Page } from "@playwright/test";
import { expect, kiemKhongCuonNgang, kiemTiepCan, test } from "../ho-tro";

const vungNet = (page: Page) => page.getByRole("region", { name: "Nét mực nở hoa" });
const vungGiay = (page: Page) => page.getByRole("region", { name: "Khung giấy đỏ" });
const net = (page: Page) => vungNet(page).locator(".net-muc");
const trangThai = (page: Page, thu: number) =>
  net(page)
    .nth(thu)
    .evaluate((n) => [...new Set(n.getAnimations({ subtree: true }).map((a) => a.playState))].filter((t) => t !== "finished"));

test.beforeEach(async ({ page }) => {
  await page.goto("/xem-thu");
  // Bấm trước khi React chạy thì nút chưa có tác dụng.
  await page.waitForFunction(() => Object.keys(document.querySelector("button")!).some((k) => k.startsWith("__react")));
});

test("thẻ chưa cuộn tới thì nét mực đợi, cuộn tới mới vẽ, khuất thì dừng, thấy lại thì chạy tiếp", async ({ page }) => {
  // Trang này dựng sẵn thẻ ở server, máy bận thì nét mực vẽ xong trước khi React chạy. Trong app thẻ luôn sinh ra ở trình duyệt,
  // nên bấm chạy lại cho giống. Bấm bằng code để trang không cuộn tới chỗ thẻ.
  await vungNet(page)
    .getByRole("button", { name: "ba thẻ cùng lúc" })
    .evaluate((n: HTMLElement) => n.click());
  await expect.poll(() => trangThai(page, 0)).toEqual(["paused"]);
  // Vẽ xong mất chưa tới 1,5 giây, nên đợi lâu hơn thế mà vẫn chưa xong tức là đang đợi thật.
  await page.waitForTimeout(1800);
  await expect(net(page).first()).not.toHaveAttribute("data-xong");
  await net(page).first().scrollIntoViewIfNeeded();
  await expect.poll(() => trangThai(page, 0)).toEqual(["running"]);
  await expect(net(page).first()).toHaveAttribute("data-xong");
  await page.evaluate(() => window.scrollTo(0, 0));
  await expect.poll(() => trangThai(page, 0)).toEqual(["paused"]);
  await net(page).first().scrollIntoViewIfNeeded();
  await expect.poll(() => trangThai(page, 0)).toEqual(["running"]);
});

test("nút chạy lại: vẽ lại từ đầu, từng thẻ thì thẻ sau ra sau", async ({ page }) => {
  await vungNet(page).getByRole("button", { name: "ba thẻ cùng lúc" }).click();
  await net(page).first().scrollIntoViewIfNeeded();
  await expect(net(page).first()).toHaveAttribute("data-xong");
  await vungNet(page).getByRole("button", { name: "từng thẻ như AI" }).click();
  await expect(net(page)).toHaveCount(1);
  await expect(net(page).first()).not.toHaveAttribute("data-xong");
  await expect(net(page)).toHaveCount(3);
});

test("nút giảm chuyển động: nét mực đứng yên, không có cánh rơi", async ({ page }) => {
  await page.getByLabel("Giảm chuyển động").check();
  await vungNet(page).getByRole("button", { name: "ba thẻ cùng lúc" }).click();
  await net(page).first().scrollIntoViewIfNeeded();
  expect(await trangThai(page, 0)).toEqual([]);
  await expect(net(page).first().locator(".nm-roi").first()).toBeHidden();
});

for (const giam of [false, true])
  test(`khung giấy đỏ: chưa tới 200 ms thì không thấy, quá 200 ms thì hiện${giam ? ", kể cả khi giảm chuyển động" : ""}`, async ({ page }) => {
    if (giam) await page.emulateMedia({ reducedMotion: "reduce" });
    await vungGiay(page).getByRole("button", { name: "Chạy lại" }).click();
    const doMo = await vungGiay(page)
      .locator(".khung-giay")
      .evaluate((k) => {
        const [a] = k.getAnimations();
        a.pause();
        return [0, 199, 401].map((t) => {
          a.currentTime = t;
          return +getComputedStyle(k).opacity;
        });
      });
    expect(doMo).toEqual([0, 0, 1]);
    if (giam)
      expect(
        await vungGiay(page).evaluate((v) => v.getAnimations({ subtree: true }).filter((a) => (a as CSSAnimation).animationName !== "kg-hien").length),
      ).toBe(0);
  });

for (const mau of ["Sáng", "Tối"])
  test(`nét mực và khung giấy dễ tiếp cận, không cuộn ngang, màu ${mau.toLowerCase()}`, async ({ page }) => {
    await page.getByRole("radio", { name: mau }).check();
    await vungGiay(page).scrollIntoViewIfNeeded();
    await expect(vungGiay(page).getByRole("status")).toHaveText("Đang mở cẩm nang…");
    await kiemKhongCuonNgang(page);
    await kiemTiepCan(page);
  });
