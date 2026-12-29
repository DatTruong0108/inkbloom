import { expect, kiemKhongCuonNgang, kiemTiepCan, test } from "./ho-tro";

// Đi cùng trang tạm src/app/thu-luu, xóa cùng lúc ở G1-29.
test("trang thử lưu thiệp dùng được và dễ tiếp cận", async ({ page }) => {
  await page.goto("/thu-luu");
  await expect(page.getByRole("status")).toContainText("Chia sẻ được file ảnh");
  await kiemKhongCuonNgang(page);
  await kiemTiepCan(page);
});

test("chia sẻ đúng file ảnh PNG, bị hủy thì ghi rõ lý do", async ({ page }) => {
  await page.addInitScript(() => {
    let lan = 0;
    Object.defineProperty(navigator, "share", {
      configurable: true,
      value: async ({ files }: ShareData) => {
        document.title = files?.map((f) => `${f.name} ${f.type} ${f.size > 10_000}`).join() ?? "";
        if (lan++) throw new DOMException("bị hủy", "AbortError");
      },
    });
  });
  await page.goto("/thu-luu");
  const nut = page.getByRole("button", { name: "1. Chia sẻ ảnh" });
  await nut.click();
  await expect(page).toHaveTitle("thiep-tet.png image/png true");
  await expect(page.getByRole("status")).toContainText("1. Chia sẻ ảnh: chạy");
  await nut.click();
  await expect(page.getByRole("status")).toContainText("1. Chia sẻ ảnh: hỏng. AbortError");
});
