import type { Page } from "@playwright/test";
import { expect, kiemKhongCuonNgang, kiemTiepCan, test } from "./ho-tro";

const vung = (page: Page, ten: string) => page.getByRole("radio", { name: ten });
const nguoi = (page: Page) => page.getByLabel("Người nhận", { exact: true });
const toi = (page: Page) => page.getByLabel("Tôi xưng");
const goi = (page: Page) => page.getByLabel("Gọi người nhận là");
const xemTruoc = (page: Page) => page.getByTestId("xem-truoc");
const luu = (page: Page, chuoi: string) =>
  page.addInitScript((c) => sessionStorage.getItem("da-gieo") || (localStorage.setItem("lua-chon", c), sessionStorage.setItem("da-gieo", "1")), chuoi);
const kiemMacDinh = async (page: Page) => {
  await expect(vung(page, "Nam")).toBeChecked();
  await expect(nguoi(page)).toHaveValue("sep");
  await expect(toi(page)).toHaveValue("em");
  await expect(goi(page)).toHaveValue("anh");
};

for (const mau of ["light", "dark"] as const)
  test(`biểu mẫu dễ tiếp cận, đủ cao để bấm, chế độ ${mau === "light" ? "sáng" : "tối"}`, async ({ page }) => {
    await page.emulateMedia({ colorScheme: mau });
    await page.goto("/");
    await kiemMacDinh(page);
    await goi(page).fill("W".repeat(30));
    await kiemKhongCuonNgang(page);
    await kiemTiepCan(page);
    for (const o of [vung(page, "Bắc"), nguoi(page), toi(page), goi(page)]) {
      expect((await o.boundingBox())!.height).toBeGreaterThanOrEqual(44);
      expect(await o.evaluate((e) => parseFloat(getComputedStyle(e).fontSize))).toBeGreaterThanOrEqual(16);
    }
  });

test("đổi vùng hoặc người nhận thì xưng hô đổi theo, kể cả ô đã sửa tay", async ({ page }) => {
  await page.goto("/");
  await nguoi(page).selectOption({ label: "Chị của ba" });
  await goi(page).fill("cô Ba");
  await expect(xemTruoc(page)).toHaveText("“Con chúc cô Ba năm mới bình an!”");
  for (const [ten, xung, cach] of [
    ["Bắc", "cháu", "bác"],
    ["Trung", "con", "o"],
    ["Nam", "con", "cô"],
  ]) {
    await vung(page, ten).check();
    await expect(toi(page)).toHaveValue(xung);
    await expect(goi(page)).toHaveValue(cach);
  }
  await nguoi(page).selectOption({ label: "Bạn thân" });
  await expect(xemTruoc(page)).toHaveText("“Tao chúc mày năm mới bình an!”");
});

test("ô xưng hô nhận tối đa 30 ký tự, bỏ trống thì điền lại theo bảng", async ({ page }) => {
  await page.goto("/");
  await kiemMacDinh(page);
  await goi(page).fill("");
  await goi(page).pressSequentially("a".repeat(35));
  await expect(goi(page)).toHaveValue("a".repeat(30));
  await goi(page).fill("   ");
  await expect(xemTruoc(page)).toHaveText("“Em chúc … năm mới bình an!”");
  await goi(page).blur();
  await expect(goi(page)).toHaveValue("anh");
});

test("tải lại hoặc chuyển tab vẫn còn lựa chọn", async ({ page }) => {
  await page.goto("/");
  await vung(page, "Trung").check();
  await nguoi(page).selectOption({ label: "Chị của ba" });
  await goi(page).fill("o Ba");
  const kiem = async () => {
    await expect(vung(page, "Trung")).toBeChecked();
    await expect(nguoi(page)).toHaveValue("chi-cua-bo");
    await expect(toi(page)).toHaveValue("con");
    await expect(goi(page)).toHaveValue("o Ba");
  };
  await page.reload();
  await kiem();
  await page.getByRole("link", { name: "Cẩm nang" }).click();
  await expect(page.getByRole("heading", { level: 1 })).toContainText("Cẩm nang");
  await page.getByRole("link", { name: "Lời chúc" }).click();
  await kiem();
});

test("tải lại không nhấp nháy giá trị mặc định", async ({ page }) => {
  await luu(page, JSON.stringify({ vung: "nam", nguoi: "chi-cua-bo", toi: "con", goi: "cô Ba" }));
  // Ghi lại mọi giá trị người dùng nhìn thấy ở từng khung hình.
  await page.addInitScript(() => {
    const w = window as unknown as { daThay: string[] };
    w.daThay = [];
    const xem = () => {
      const o = document.querySelector<HTMLInputElement>('input[name="goi"]');
      if (o && getComputedStyle(o).visibility === "visible" && !w.daThay.includes(o.value)) w.daThay.push(o.value);
      requestAnimationFrame(xem);
    };
    xem();
  });
  // Giữ JavaScript lại một lúc để chắc trình duyệt đã vẽ HTML trước khi React chạy.
  let choTai = () => {};
  const cho = new Promise<void>((xong) => (choTai = xong));
  await page.route("**/_next/**/*.js", async (route) => {
    await cho;
    await route.continue();
  });
  await page.goto("/", { waitUntil: "commit" });
  await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
  await expect(goi(page)).toBeHidden();
  await page.waitForTimeout(200);
  choTai();
  await expect(goi(page)).toBeVisible();
  await expect(goi(page)).toHaveValue("cô Ba");
  expect(await page.evaluate(() => (window as unknown as { daThay: string[] }).daThay)).toEqual(["cô Ba"]);
});

test("JavaScript tải hỏng thì biểu mẫu vẫn hiện lại", async ({ page }) => {
  await luu(page, JSON.stringify({ vung: "nam", nguoi: "bo-me", toi: "con", goi: "ba má" }));
  await page.route("**/_next/**/*.js", (route) => route.abort());
  await page.goto("/");
  await expect(goi(page)).toBeVisible({ timeout: 6000 });
});

for (const [ten, chuoi] of [
  ["không phải JSON", "{hỏng"],
  ["thiếu người nhận", '{"vung":"bac"}'],
  ["người nhận lạ", '{"vung":"bac","nguoi":"cu","toi":"a","goi":"b"}'],
])
  test(`dữ liệu trên máy hỏng (${ten}) thì về mặc định và lưu lại được`, async ({ page }) => {
    await luu(page, chuoi);
    await page.goto("/");
    await kiemMacDinh(page);
    await nguoi(page).selectOption({ label: "Ba má" });
    await page.reload();
    await expect(goi(page)).toHaveValue("ba má");
  });

test("trình duyệt chặn bộ nhớ thì biểu mẫu vẫn dùng được", async ({ page }) => {
  await page.addInitScript(() =>
    Object.defineProperty(window, "localStorage", {
      get() {
        throw new DOMException("bị chặn", "SecurityError");
      },
    }),
  );
  await page.goto("/");
  await kiemMacDinh(page);
  await nguoi(page).selectOption({ label: "Ba má" });
  await expect(xemTruoc(page)).toHaveText("“Con chúc ba má năm mới bình an!”");
});
