import type { Page } from "@playwright/test";
import { expect, kiemKhongCuonNgang, test } from "./ho-tro";

const BAN_PHIM = 320;
const thanhTab = (page: Page) => page.locator("nav");
const chuyen = (page: Page) => page.getByLabel("Kể một chuyện về người này");

/** Playwright không mở được bàn phím thật. "ios": chỉ visualViewport thấp đi. "webview": cả trang thấp đi, như Zalo trên Android. */
async function banPhim(page: Page, kieu: "ios" | "webview", mo: boolean) {
  const { width, height } = page.viewportSize()!;
  if (kieu === "webview") return page.setViewportSize({ width, height: mo ? height - BAN_PHIM : height + BAN_PHIM });
  await page.evaluate(
    (cao) => {
      Object.defineProperty(window.visualViewport!, "height", { configurable: true, get: () => innerHeight - cao });
      window.visualViewport!.dispatchEvent(new Event("resize"));
    },
    mo ? BAN_PHIM : 0,
  );
}
const thayDuoc = (page: Page) => page.evaluate(() => window.visualViewport!.offsetTop + window.visualViewport!.height);
/** Nằm trọn trong phần màn hình còn lại phía trên bàn phím. */
async function trenBanPhim(page: Page, o: ReturnType<Page["locator"]>) {
  await expect
    .poll(async () => {
      const r = (await o.boundingBox())!;
      return r.y >= 0 && r.y + r.height <= (await thayDuoc(page));
    })
    .toBe(true);
}

for (const kieu of ["ios", "webview"] as const)
  test.describe(`bàn phím kiểu ${kieu}`, () => {
    test("kể chuyện: thanh tab ẩn, ô gõ và số từ nằm trên bàn phím, đóng lại thì tab hiện", async ({ page }) => {
      await page.goto("/");
      await expect(thanhTab(page)).toBeVisible();
      await chuyen(page).click();
      await banPhim(page, kieu, true);
      await expect(thanhTab(page)).toBeHidden();
      await trenBanPhim(page, chuyen(page));
      await trenBanPhim(page, page.locator("#dem-tu"));
      // Android: phím lùi đóng bàn phím mà con trỏ vẫn ở trong ô, thanh tab phải trở lại.
      await banPhim(page, kieu, false);
      await expect(chuyen(page)).toBeFocused();
      await expect(thanhTab(page)).toBeVisible();
    });

    test("sửa lời chúc: thấy cả ô gõ lẫn nút Xong", async ({ page }) => {
      await page.goto("/");
      await chuyen(page).fill("Anh hay ở lại muộn chỉ em sửa từng cái báo cáo");
      await page.getByRole("button", { name: "Viết lời chúc" }).click();
      const the = page.getByTestId("loi-chuc");
      await expect(the).toHaveCount(3);
      await the.last().getByRole("button").last().click();
      await page.getByRole("button", { name: "Sửa", exact: true }).click();
      await banPhim(page, kieu, true);
      await expect(thanhTab(page)).toBeHidden();
      await trenBanPhim(page, page.getByLabel("Sửa lời chúc"));
      await trenBanPhim(page, page.getByRole("button", { name: "Xong", exact: true }));
      await kiemKhongCuonNgang(page);
      // Giữ tay một chút như người thật. Nhấn xuống là ô gõ mất con trỏ, trang không được co lại làm nút chạy khỏi ngón tay.
      await page.getByRole("button", { name: "Xong", exact: true }).click({ delay: 150 });
      await expect(page.getByLabel("Sửa lời chúc")).toHaveCount(0);
      await banPhim(page, kieu, false);
      await expect(thanhTab(page)).toBeVisible();
    });
  });

test("bấm viết thì ô chữ thôi giữ con trỏ, để bàn phím đóng lại", async ({ page }) => {
  await page.goto("/");
  await chuyen(page).fill("Anh hay ở lại muộn chỉ em sửa từng cái báo cáo");
  // iPhone không chuyển con trỏ sang nút khi chạm, nên gửi thẳng sự kiện bấm.
  const viet = page.getByRole("button", { name: "Viết lời chúc" });
  await expect(viet).toBeEnabled(); // dispatchEvent không chờ nút bật như click
  await viet.dispatchEvent("click");
  await expect(page.getByTestId("loi-chuc")).toHaveCount(3);
  await expect(chuyen(page)).not.toBeFocused();
});

test("chỉ thu cửa sổ khi không gõ thì thanh tab vẫn còn", async ({ page }) => {
  await page.goto("/");
  await banPhim(page, "webview", true);
  await expect(thanhTab(page)).toBeVisible();
});

test("màn hình ngang của điện thoại nhỏ: không cuộn ngang, bảng hỏi không bị thanh tab che", async ({ page }) => {
  await page.setViewportSize({ width: 640, height: 360 });
  await page.goto("/");
  await chuyen(page).fill("Anh hay ở lại muộn chỉ em sửa từng cái báo cáo");
  await page.getByRole("button", { name: "Viết lời chúc" }).click();
  await expect(page.getByTestId("loi-chuc")).toHaveCount(3);
  await page.getByTestId("loi-chuc").first().getByRole("button").first().click();
  const sua = page.getByRole("button", { name: "Sửa", exact: true });
  await expect(sua).toBeFocused();
  const [nut, tab] = [(await sua.boundingBox())!, (await thanhTab(page).boundingBox())!];
  expect(nut.y + nut.height).toBeLessThanOrEqual(tab.y);
  await kiemKhongCuonNgang(page);
});
