import { readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";
import { expect, test } from "./ho-tro";

// Nhà có tang đang tạm ẩn (D-35). Mở lại tính năng thì thay file này bằng test của G1-14.
const LO = /có tang|lời hỏi thăm/i;

test("HTML và API không lộ tính năng tạm ẩn", async ({ page }) => {
  for (const trang of ["/", "/cam-nang"]) {
    const html = await (await page.request.get(trang)).text();
    expect(html).not.toMatch(LO);
    expect(html).not.toMatch(/\\?"tg\\?"/);
  }
  const goi = (nhom: string) => page.request.get(`/api/cau-san?nhom=${nhom}&the=van-xuoi&giong=am-ap`);
  const [an, la] = [await goi("tg"), await goi("khong-co")];
  expect(an.status()).toBe(400);
  expect(await an.text()).toBe(await la.text());
});

test("JavaScript và CSS gửi xuống máy không có chữ nào của tính năng tạm ẩn", () => {
  const file = readdirSync(".next/static", { recursive: true, encoding: "utf8" }).filter((f) => /\.(js|css|json|map)$/.test(f));
  expect(file.length).toBeGreaterThan(0);
  expect(file.filter((f) => LO.test(readFileSync(join(".next/static", f), "utf8")))).toEqual([]);
});

test("phiên cũ có nhớ trạng thái lạ thì bỏ qua, biểu mẫu vẫn như thường", async ({ page }) => {
  await page.addInitScript(() => {
    localStorage.setItem("lua-chon", JSON.stringify({ vung: "nam", nguoi: "sep", toi: "em", goi: "anh", giong: "xua", the: "van-xuoi", tang: true }));
    sessionStorage.setItem("chuyen-dang-ke", JSON.stringify({ ten: "", chuyen: "Anh hay pha trà", tang: true }));
  });
  await page.goto("/");
  await expect(page.getByLabel("Kể một chuyện về người này")).toHaveValue("Anh hay pha trà");
  await expect(page.getByRole("radio", { name: "Kiểu xưa" })).toBeChecked();
  await expect(page.getByRole("button", { name: "Viết lời chúc" })).toBeVisible();
  await expect(page.getByRole("switch")).toHaveCount(0);
  await expect(page.locator("body")).not.toContainText(LO);
  await expect(page.locator("body")).not.toContainText("sắp có");
});
