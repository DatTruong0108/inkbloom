import { expect, kiemKhongCuonNgang, kiemTiepCan, test } from "./ho-tro";

test("trang chủ hiện tên app và không cuộn ngang", async ({ page }) => {
  await page.goto("/");
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Những ngày Xuân đi, Xuân lại lại");
  await kiemKhongCuonNgang(page);
});

for (const mau of ["light", "dark"] as const)
  test(`trang chủ dễ tiếp cận ở chế độ ${mau === "light" ? "sáng" : "tối"}`, async ({ page }) => {
    await page.emulateMedia({ colorScheme: mau });
    await page.goto("/");
    await kiemTiepCan(page);
  });

test("link thiệp mẫu ra ảnh PNG dọc 1080×1920", async ({ page }) => {
  await page.goto("/");
  const link = await page.getByRole("link", { name: "Xem thiệp chạy thử" }).getAttribute("href");
  const anh = await page.request.get(link!);
  expect(anh.status()).toBe(200);
  expect(anh.headers()["content-type"]).toBe("image/png");
  const du = await anh.body();
  expect([du.readUInt32BE(16), du.readUInt32BE(20)]).toEqual([1080, 1920]);
});
