import type { Page } from "@playwright/test";
import { expect, kiemKhongCuonNgang, kiemTiepCan, test } from "./ho-tro";

const nut = (page: Page, ten: string) => page.getByRole("radio", { name: ten });
const nguoi = (page: Page) => page.getByLabel("Người nhận", { exact: true });
const toi = (page: Page) => page.getByLabel("Tôi xưng");
const goi = (page: Page) => page.getByLabel("Gọi người nhận là");
const chuyen = (page: Page) => page.getByLabel("Kể một chuyện về người này");
const ten = (page: Page) => page.getByLabel("Tên người nhận");
const nutViet = (page: Page) => page.getByRole("button", { name: "Viết lời chúc" });
const demChu = (page: Page) => page.locator("#dem-tu");
const xemTruoc = (page: Page) => page.getByTestId("xem-truoc");
const luu = (page: Page, chuoi: string) =>
  page.addInitScript((c) => sessionStorage.getItem("da-gieo") || (localStorage.setItem("lua-chon", c), sessionStorage.setItem("da-gieo", "1")), chuoi);
const kiemMacDinh = async (page: Page) => {
  await expect(nut(page, "Nam")).toBeChecked();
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
    await chuyen(page).fill("một hai ba bốn năm sáu bảy tám chín mười");
    await kiemKhongCuonNgang(page);
    await kiemTiepCan(page);
    for (const o of [
      nut(page, "Bắc"),
      nguoi(page),
      toi(page),
      goi(page),
      ten(page),
      chuyen(page),
      nut(page, "Kiểu xưa"),
      nut(page, "Tứ tuyệt"),
      nutViet(page),
    ]) {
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
    await nut(page, ten).check();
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
  await nut(page, "Trung").check();
  await nguoi(page).selectOption({ label: "Chị của ba" });
  await goi(page).fill("o Ba");
  const kiem = async () => {
    await expect(nut(page, "Trung")).toBeChecked();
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

test("sửa tay trùng với mặc định của người khác, chuyển tab rồi quay lại vẫn giữ", async ({ page }) => {
  await page.goto("/");
  await nguoi(page).selectOption({ label: "Ba má" });
  await toi(page).fill("em"); // “em” là cách xưng mặc định với sếp, tức là giá trị HTML dựng sẵn
  await page.getByRole("link", { name: "Cẩm nang" }).click();
  await expect(page.getByRole("heading", { level: 1 })).toContainText("Cẩm nang");
  await page.getByRole("link", { name: "Lời chúc" }).click();
  await expect(nguoi(page)).toHaveValue("bo-me");
  await page.waitForTimeout(200);
  await expect(toi(page)).toHaveValue("em");
});

test("sang trang khác rồi bấm Back thì vẫn giữ xưng hô đã sửa tay", async ({ page }) => {
  await page.goto("/");
  await nguoi(page).selectOption({ label: "Ba má" });
  await goi(page).fill("má Hai");
  await expect(xemTruoc(page)).toContainText("má Hai");
  await page.goto("/thu-luu");
  await page.goBack();
  await expect(nguoi(page)).toHaveValue("bo-me");
  await page.waitForTimeout(300);
  await expect(goi(page)).toHaveValue("má Hai");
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

test("9 từ thì nút chưa bấm được, 10 từ thì sáng", async ({ page }) => {
  await page.goto("/");
  await expect(demChu(page)).toHaveText("0/10 từ, cần thêm 10");
  await chuyen(page).fill("Một hai ba bốn, năm sáu bảy tám chín.");
  await expect(demChu(page)).toHaveText("9/10 từ, cần thêm 1");
  await expect(nutViet(page)).toBeDisabled();
  await chuyen(page).press("End");
  await chuyen(page).pressSequentially(" mười");
  await expect(demChu(page)).toHaveText("10 từ, đủ rồi");
  await expect(page.getByRole("form").getByRole("status").filter({ hasText: "Đủ từ rồi" })).toHaveCount(1);
  await expect(nutViet(page)).toBeEnabled();
});

test("chuyện dài 601 ký tự thì chỉ giữ 600, dán hay gõ cũng vậy", async ({ page }) => {
  await page.goto("/");
  await kiemMacDinh(page);
  await chuyen(page).fill("a".repeat(601));
  await expect(chuyen(page)).toHaveValue("a".repeat(600));
  await expect(demChu(page)).toContainText("Hết chỗ rồi");
  await chuyen(page).press("End");
  await chuyen(page).pressSequentially("b");
  await expect(chuyen(page)).toHaveValue("a".repeat(600));
  await expect(page.getByRole("button", { name: "Nhớ nhất lần…" })).toBeDisabled();
});

test("câu mồi theo xưng hô, bấm thì nối vào cuối và đưa con trỏ về cuối", async ({ page }) => {
  await page.goto("/");
  await nguoi(page).selectOption({ label: "Chị của ba" });
  await nut(page, "Bắc").check();
  await expect(page.getByRole("button", { name: "Năm qua bác đã giúp cháu…" })).toBeVisible();
  await nut(page, "Nam").check();
  await goi(page).fill("cô Ba");
  await expect(page.getByRole("group", { name: "Câu mồi" }).getByRole("button")).toHaveText([
    "Năm qua cô Ba đã giúp con…",
    "Nhớ nhất lần…",
    "Cô Ba có tật là…",
    "Sang năm con mong cô Ba…",
  ]);
  await chuyen(page).fill("Cô nấu ăn ngon");
  await chuyen(page).press("Home");
  await page.getByRole("button", { name: "Nhớ nhất lần…" }).click();
  await expect(chuyen(page)).toBeFocused();
  await page.keyboard.type("về quê");
  await expect(chuyen(page)).toHaveValue("Cô nấu ăn ngon. Nhớ nhất lần về quê");
});

test("gõ xen vào giữa chuyện thì con trỏ không nhảy", async ({ page }) => {
  await page.goto("/");
  await kiemMacDinh(page);
  await chuyen(page).fill("Cô  ngon");
  await chuyen(page).evaluate((o: HTMLTextAreaElement) => o.setSelectionRange(3, 3));
  await chuyen(page).pressSequentially("nấu ăn");
  await expect(chuyen(page)).toHaveValue("Cô nấu ăn ngon");
});

test("chuyện và tên chỉ nhớ trong phiên, giọng và thể nhớ lâu dài", async ({ page, context }) => {
  await page.goto("/");
  await ten(page).fill("Lan");
  await chuyen(page).fill("Cô nấu ăn ngon");
  await nut(page, "Dí dỏm").check();
  await nut(page, "Lục bát").check();
  await page.reload();
  await expect(ten(page)).toHaveValue("Lan");
  await expect(chuyen(page)).toHaveValue("Cô nấu ăn ngon");
  expect(await page.evaluate(() => JSON.stringify(localStorage))).not.toMatch(/Lan|nấu ăn/);
  const phienMoi = await context.newPage();
  await phienMoi.goto("/");
  await expect(nut(phienMoi, "Dí dỏm")).toBeChecked();
  await expect(nut(phienMoi, "Lục bát")).toBeChecked();
  await expect(ten(phienMoi)).toHaveValue("");
  await expect(chuyen(phienMoi)).toHaveValue("");
});

test("đổi người nhận thì xóa tên, giữ chuyện, giọng và thể", async ({ page }) => {
  await page.goto("/");
  await ten(page).fill("Lan");
  await chuyen(page).fill("Cô nấu ăn ngon");
  await nut(page, "Kiểu xưa").check();
  await nut(page, "Bắc").check();
  await expect(ten(page)).toHaveValue("Lan");
  await nguoi(page).selectOption({ label: "Ba má" });
  await expect(ten(page)).toHaveValue("");
  await expect(chuyen(page)).toHaveValue("Cô nấu ăn ngon");
  await expect(nut(page, "Kiểu xưa")).toBeChecked();
});

/** Giữ JavaScript của trang lại, để thao tác trên HTML dựng sẵn. Gọi hàm trả về thì JavaScript mới tải. */
async function giuJavaScript(page: Page) {
  let tha = () => {};
  const cho = new Promise<void>((xong) => (tha = xong));
  await page.route("**/_next/**/*.js", async (route) => {
    await cho;
    await route.continue();
  });
  await page.goto("/", { waitUntil: "commit" });
  return tha;
}

test("chọn trước khi JavaScript tải xong thì không mất lựa chọn, xưng hô theo đúng người", async ({ page }) => {
  const tha = await giuJavaScript(page);
  await nguoi(page).selectOption({ label: "Chị của ba" });
  await nut(page, "Bắc").check();
  await nut(page, "Dí dỏm").check();
  await nut(page, "Tứ tuyệt").check();
  tha();
  await expect(xemTruoc(page)).toHaveText("“Cháu chúc bác năm mới bình an!”");
  await expect(nguoi(page)).toHaveValue("chi-cua-bo");
  for (const ten of ["Bắc", "Dí dỏm", "Tứ tuyệt"]) await expect(nut(page, ten)).toBeChecked();
  await page.reload();
  await expect(goi(page)).toHaveValue("bác");
});

test("sửa xưng hô trước khi JavaScript tải xong thì giữ chữ đã sửa", async ({ page }) => {
  const tha = await giuJavaScript(page);
  await nguoi(page).selectOption({ label: "Chị của ba" });
  await goi(page).fill("cô Ba");
  tha();
  await expect(xemTruoc(page)).toHaveText("“Con chúc cô Ba năm mới bình an!”");
  await expect(goi(page)).toHaveValue("cô Ba");
});

test("xóa trắng xưng hô trước khi JavaScript tải xong thì ô được điền lại", async ({ page }) => {
  const tha = await giuJavaScript(page);
  await goi(page).fill("");
  await chuyen(page).focus();
  tha();
  await expect(goi(page)).toHaveValue("anh");
  await expect(xemTruoc(page)).toHaveText("“Em chúc anh năm mới bình an!”");
});

test("gõ trước khi JavaScript tải xong thì không mất chữ", async ({ page }) => {
  const tha = await giuJavaScript(page);
  await chuyen(page).fill("Một hai ba bốn năm sáu bảy tám chín mười");
  await ten(page).fill("Lan");
  tha();
  await expect(demChu(page)).toHaveText("10 từ, đủ rồi");
  await expect(chuyen(page)).toHaveValue("Một hai ba bốn năm sáu bảy tám chín mười");
  await expect(ten(page)).toHaveValue("Lan");
});
