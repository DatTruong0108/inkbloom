import type { Page } from "@playwright/test";
import { expect, kiemKhongCuonNgang, kiemTiepCan, test } from "./ho-tro";

// Đi cùng trang tạm src/app/thu-luu, xóa cùng lúc ở G1-29.
const ketQua = (page: Page) => page.getByRole("status");
const giaLapChiaSe = (page: Page, kieu: "xong" | "huy" | "treo") =>
  page.addInitScript((k) => {
    Object.defineProperty(navigator, "share", {
      configurable: true,
      value: ({ files }: ShareData) => {
        document.title = files?.map((f) => `${f.name} ${f.type} ${f.size > 10_000}`).join() ?? "";
        if (k === "huy") return Promise.reject(new DOMException("đã đóng", "AbortError"));
        return k === "treo" ? new Promise(() => {}) : Promise.resolve();
      },
    });
  }, kieu);

test("trang thử lưu thiệp dùng được và dễ tiếp cận", async ({ page }) => {
  await page.goto("/thu-luu");
  await expect(ketQua(page)).toContainText("Chia sẻ được file ảnh");
  await kiemKhongCuonNgang(page);
  await kiemTiepCan(page);
});

test("chia sẻ đúng file ảnh PNG", async ({ page }) => {
  await giaLapChiaSe(page, "xong");
  await page.goto("/thu-luu");
  await page.getByRole("button", { name: "1. Chia sẻ ảnh" }).click();
  await expect(page).toHaveTitle("thiep-tet.png image/png true");
  await expect(ketQua(page)).toContainText("1. Chia sẻ ảnh: bảng chia sẻ đã xong");
});

test("đóng bảng chia sẻ không bị ghi là hỏng", async ({ page }) => {
  await giaLapChiaSe(page, "huy");
  await page.goto("/thu-luu");
  await page.getByRole("button", { name: "2. Chia sẻ link" }).click();
  await expect(ketQua(page)).toContainText("2. Chia sẻ link: bảng đã đóng, chưa chọn gì");
  await expect(ketQua(page)).not.toContainText("hỏng");
});

test("chia sẻ bị treo vẫn để lại dấu vết", async ({ page }) => {
  await giaLapChiaSe(page, "treo");
  await page.goto("/thu-luu");
  await page.getByRole("button", { name: "2. Chia sẻ link" }).click();
  await expect(ketQua(page)).toContainText("2. Chia sẻ link: đã bấm");
});

test("tải ảnh không tự nhận là đã lưu, người thử phải xác nhận", async ({ page }) => {
  await page.goto("/thu-luu");
  await page.getByRole("button", { name: "3. Tải ảnh kiểu khác" }).click();
  await expect(ketQua(page)).toContainText("3. Tải ảnh kiểu khác: đã gọi, máy không báo kết quả");
  await page.getByRole("button", { name: "3. Không có ảnh" }).click();
  await expect(ketQua(page)).toContainText("3. XÁC NHẬN: Không có ảnh");
});

test("bấm trước khi ảnh về, rồi rời trang và quay lại, kết quả vẫn còn đủ", async ({ page }) => {
  let choAnhVe = () => {};
  const cho = new Promise<void>((xong) => (choAnhVe = xong));
  await page.route("**/anh", async (route) => {
    await cho;
    await route.continue();
  });
  await giaLapChiaSe(page, "huy");
  await page.goto("/thu-luu", { waitUntil: "domcontentloaded" });
  await expect(ketQua(page)).toContainText("Máy: "); // trang đã nhận được lần bấm
  await page.getByRole("button", { name: "2. Chia sẻ link" }).click();
  await expect(ketQua(page)).toContainText("bảng đã đóng");
  choAnhVe();
  await expect(ketQua(page)).toContainText("Chia sẻ được file ảnh");
  await expect(ketQua(page)).toContainText("bảng đã đóng");
  await page.goto("/");
  await page.goBack();
  await expect(ketQua(page)).toContainText("bảng đã đóng");
  expect((await ketQua(page).innerText()).match(/Máy: /g)).toHaveLength(1);
});
