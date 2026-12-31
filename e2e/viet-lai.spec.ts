import type { Page } from "@playwright/test";
import type { YeuCauLoiChuc } from "../src/lib/su-kien";
import { expect, kiemKhongCuonNgang, kiemTiepCan, test } from "./ho-tro";

const MA = "ma-thu";
const the = (page: Page) => page.getByTestId("loi-chuc");
const cum = (page: Page, chu: string) => the(page).getByRole("button", { name: chu });
const bang = (page: Page) => page.getByRole("group", { name: "Bạn muốn sửa hay bỏ?" });
const nut = (page: Page, ten: string) => page.getByRole("button", { name: ten, exact: true });
const oSua = (page: Page) => page.getByLabel("Sửa lời chúc");
const BAN = ["Em chúc anh {ten} về sớm ăn cơm nhà, bớt lo chuyện sổ sách.", "Năm nay nhớ ngủ đủ giấc nghen anh.", "Cảm ơn anh đã kiên nhẫn chỉ em từng chút."];

/** AI giả: lần nào cũng trả ba bản này, thêm số lần để biết là bản mới. Ghi lại mọi request có thân. */
async function mo(page: Page, { ten = "", duongDan = `/?m=${MA}` } = {}) {
  const than: YeuCauLoiChuc[] = [];
  await page.route("**/api/loi-chuc", (route) => {
    than.push(route.request().postDataJSON() as YeuCauLoiChuc);
    const ds = BAN.map((chu, i) => ({
      loai: "ban",
      id: `ai-${i + 1}`,
      the: "van-xuoi",
      chu: than.length > 1 ? `${chu} Lần ${than.length}.` : chu,
      nguon: "ai",
    }));
    return route.fulfill({ body: [...ds, { loai: "xong", nguon: "ai" }].map((s) => JSON.stringify(s)).join("\n") });
  });
  await page.goto(duongDan);
  await page.getByLabel("Tên người nhận").fill(ten);
  await page.getByLabel("Kể một chuyện về người này").fill("Anh hay ở lại muộn chỉ em sửa từng cái báo cáo");
  await nut(page, "Viết lời chúc").click();
  await expect(the(page)).toHaveCount(3);
  return than;
}

for (const mau of ["light", "dark"] as const)
  test(`bảng hỏi, gạch và danh sách tránh dễ tiếp cận, chế độ ${mau === "light" ? "sáng" : "tối"}`, async ({ page }) => {
    await page.emulateMedia({ colorScheme: mau });
    await mo(page);
    await cum(page, "bớt lo chuyện sổ sách.").click();
    await nut(page, "Bỏ").click();
    await cum(page, "Năm nay nhớ ngủ đủ giấc").click();
    await expect(bang(page)).toBeVisible();
    await page.getByText("Cụm đang tránh (1)").click();
    await kiemKhongCuonNgang(page);
    await kiemTiepCan(page);
    await nut(page, "Sửa").click();
    await kiemKhongCuonNgang(page);
    await kiemTiepCan(page);
  });

test("vùng chạm của mỗi cụm cao ít nhất 44px", async ({ page }) => {
  await mo(page);
  for (const c of await the(page).getByRole("button").all()) {
    const dong = await c.evaluate((e) => [...e.getClientRects()].map((r) => r.height));
    for (const cao of dong) expect(cao).toBeGreaterThanOrEqual(44);
  }
});

test("dùng bằng phím: Enter mở bảng, Esc đóng và về đúng cụm, phím cách cũng mở được", async ({ page }) => {
  await mo(page);
  const c = cum(page, "bớt lo chuyện sổ sách.");
  await c.focus();
  for (const phim of ["Enter", "Space"]) {
    await page.keyboard.press(phim);
    await expect(nut(page, "Sửa")).toBeFocused();
    await expect(c).toHaveAttribute("aria-expanded", "true");
    await page.keyboard.press("Escape");
    await expect(bang(page)).toHaveCount(0);
    await expect(c).toBeFocused();
  }
});

test("sửa chữ tại chỗ: không tạo request nào, sao chép ra chữ đã sửa, “Thôi” thì trả lại", async ({ page }) => {
  await page.addInitScript(() =>
    Object.defineProperty(navigator, "clipboard", { configurable: true, value: { writeText: (s: string) => Promise.resolve(void (document.title = s)) } }),
  );
  await mo(page, { ten: "Nam" });
  const goi: string[] = [];
  page.on("request", (r) => {
    // Next tự tải trước tab kia mỗi khi link hiện lại trên màn hình, không liên quan việc sửa.
    if (!r.url().includes("/cam-nang?_rsc=")) goi.push(r.url());
  });
  await cum(page, "bớt lo chuyện sổ sách.").click();
  await nut(page, "Sửa").click();
  await expect(oSua(page)).toBeFocused();
  // Cụm vừa chạm được bôi đen sẵn, gõ là thay đúng cụm đó.
  await page.keyboard.type("bớt uống cà phê.");
  await nut(page, "Xong").click();
  const moi = "Em chúc anh Nam về sớm ăn cơm nhà, bớt uống cà phê.";
  await expect(the(page).first()).toHaveText(moi);
  await expect(page.getByText("Bạn đã sửa", { exact: true })).toHaveCount(1);
  await expect(cum(page, "bớt uống cà phê.")).toBeFocused();
  await nut(page, "Sao chép").first().click();
  await expect(page).toHaveTitle(moi);

  for (const cach of ["Escape", "nút", "xóa trắng"]) {
    await cum(page, "bớt uống cà phê.").click();
    await nut(page, "Sửa").click();
    await oSua(page).fill(cach === "xóa trắng" ? "  " : "bỏ đi");
    if (cach === "Escape") await page.keyboard.press("Escape");
    else await nut(page, cach === "nút" ? "Thôi, không sửa" : "Xong").click();
    await expect(the(page).first()).toHaveText(moi);
  }
  expect(goi).toEqual([]);
});

test("viết lại: thẻ đã sửa ở lại trên cùng, kể cả đang gõ dở. Đổi giọng còn, đổi người nhận thì mất", async ({ page }) => {
  await mo(page);
  await cum(page, "Năm nay nhớ ngủ đủ giấc").click();
  await nut(page, "Sửa").click();
  await oSua(page).fill("Ngủ sớm nghen anh, em lo.");
  await nut(page, "Viết lại").click();
  const daSua = page.getByRole("region", { name: "Lời bạn đã sửa" });
  await expect(the(page)).toHaveCount(4);
  await expect(daSua.getByTestId("loi-chuc")).toHaveText(["Ngủ sớm nghen anh, em lo."]);
  // Thẻ chỉ đổi chỗ nên nét mực có sẵn, không vẽ lại. Còn lại là cánh hoa rơi.
  const dangVe = await daSua
    .locator(".net-muc")
    .evaluate((n) => [...new Set(n.getAnimations({ subtree: true }).map((a) => (a as CSSAnimation).animationName))].sort());
  expect(dangVe).toEqual(["nm-dua", "nm-roi"]);
  await expect(the(page).nth(1)).toContainText("Lần 2");
  await expect(page.getByRole("heading", { name: "Lời chúc cho bạn chọn" })).toBeFocused();
  await page.getByRole("radio", { name: "Dí dỏm" }).check();
  await expect(the(page)).toHaveText(["Ngủ sớm nghen anh, em lo."]);
  // Thẻ ở trên cùng vẫn sửa tiếp được.
  await cum(page, "Ngủ sớm nghen anh,").click();
  await nut(page, "Sửa").click();
  await oSua(page).fill("Ngủ sớm nha anh, em lo lắm.");
  await nut(page, "Xong").click();
  await expect(the(page)).toHaveText(["Ngủ sớm nha anh, em lo lắm."]);
  await page.getByLabel("Người nhận", { exact: true }).selectOption({ label: "Đồng nghiệp" });
  await expect(the(page)).toHaveCount(0);
});

test("gạch rồi viết lại: gửi kèm cụm, tên thành {ten}, chạm lại thì bỏ gạch", async ({ page }) => {
  const than = await mo(page, { ten: "Quỳnh" });
  const gui: string[] = [];
  page.on("request", (r) => gui.push(r.url(), r.postData() ?? ""));
  await cum(page, "Em chúc anh Quỳnh về sớm").click();
  await nut(page, "Bỏ").click();
  const daGach = the(page).getByRole("button", { name: "(đã gạch)" });
  await expect(daGach).toHaveCount(1);
  await expect(daGach).toBeFocused();
  await expect(daGach).toHaveCSS("text-decoration-line", "line-through");
  await cum(page, "bớt lo chuyện sổ sách.").click();
  await nut(page, "Bỏ").click();
  await expect(daGach).toHaveCount(2);
  await cum(page, "bớt lo chuyện sổ sách.").click(); // chạm lại
  await expect(daGach).toHaveCount(1);
  await expect(bang(page)).toHaveCount(0);

  await nut(page, "Viết lại").click();
  await expect(the(page).first()).toContainText("Lần 2");
  expect(than[0].tranh).toEqual([]);
  expect(than[1].tranh).toEqual(["về sớm ăn cơm nhà"]);
  expect(decodeURIComponent(gui.join("\n"))).not.toMatch(/quỳnh/i);
});

for (const ten of ["An", "anh An"])
  test(`tên trùng chữ thường: tên ${ten} mà gạch “bình an” thì bản mới có “bình an” vẫn bị loại, bù câu khác`, async ({ page }) => {
    await page.addInitScript(() => localStorage.setItem("cum-tranh", JSON.stringify(["bình an cả năm"])));
    await page.route("**/api/loi-chuc", (route) => {
      const chu = ["Chúc anh bình an cả năm, bớt lo sổ sách.", "Cuối năm anh nhớ ghé nhà em ăn cơm.", "Cảm ơn anh đã kiên nhẫn chỉ em từng chút."];
      const ds = chu.map((c, i) => ({ loai: "ban", id: `ai-${i + 1}`, the: "van-xuoi", chu: c, nguon: "ai" }));
      return route.fulfill({ body: [...ds, { loai: "xong", nguon: "ai" }].map((s) => JSON.stringify(s)).join("\n") });
    });
    await page.goto(`/?m=${MA}`);
    await page.getByLabel("Tên người nhận").fill(ten);
    await page.getByLabel("Kể một chuyện về người này").fill("Anh hay ở lại muộn chỉ em sửa từng cái báo cáo");
    await nut(page, "Viết lời chúc").click();
    await expect(the(page)).toHaveCount(3);
    await expect(the(page).first()).toContainText("ghé nhà em ăn cơm");
    await expect(page.getByText("bình an cả năm, bớt lo")).toHaveCount(0);
    await expect(page.getByText("Câu viết sẵn", { exact: true })).toHaveCount(1);
  });

test("Gemini chặn vì an toàn mà máy phải bù thêm thì chỉ lấy câu ấm áp, không lấy câu đùa", async ({ page }) => {
  await page.addInitScript(() => localStorage.setItem("cum-tranh", JSON.stringify(["bình an cả năm"])));
  const cau = (id: string, giong: string, chu: string) => ({ id, the: "van-xuoi", giong, chu });
  const DUA = [cau("d1", "di-dom", "Câu đùa số một nha"), cau("d2", "di-dom", "Thêm trò vui thứ hai"), cau("d3", "di-dom", "Chọc cười lần ba nè")];
  await page.route("**/api/cau-san?**", (route) => route.fulfill({ json: { mau: [...DUA, cau("a1", "am-ap", "Mong mọi điều dịu dàng tìm tới")] } }));
  await page.route("**/api/loi-chuc", (route) => {
    const chu = ["Chúc bình an cả năm, bớt lo sổ sách.", "Cuối năm nhớ ghé nhà ăn cơm nghen.", "Cảm ơn vì đã kiên nhẫn từng chút."];
    const ds = chu.map((c, i) => ({ loai: "ban", id: `san-${i + 1}`, the: "van-xuoi", chu: c, nguon: "san" }));
    return route.fulfill({ body: [...ds, { loai: "xong", nguon: "san", chiAmAp: true }].map((s) => JSON.stringify(s)).join("\n") });
  });
  await page.goto(`/?m=${MA}`);
  await page.getByRole("radio", { name: "Dí dỏm" }).check();
  await page.getByLabel("Tên người nhận").fill("An");
  await page.getByLabel("Kể một chuyện về người này").fill("Anh hay ở lại muộn chỉ em sửa từng cái báo cáo");
  await nut(page, "Viết lời chúc").click();
  await expect(the(page)).toHaveText([/ghé nhà ăn cơm/, /kiên nhẫn từng chút/, /điều dịu dàng tìm tới/]);
});

test("giữ phím xóa tới khi ô trống: chép và viết lại đều dùng chữ trước khi sửa, không sót một chữ cái", async ({ page }) => {
  await page.addInitScript(() =>
    Object.defineProperty(navigator, "clipboard", { configurable: true, value: { writeText: (s: string) => Promise.resolve(void (document.title = s)) } }),
  );
  await mo(page);
  const goc = await the(page).nth(1).innerText();
  await cum(page, "Năm nay nhớ ngủ đủ giấc").click();
  await nut(page, "Sửa").click();
  await oSua(page).fill("Em");
  await oSua(page).press("End");
  await oSua(page).press("Backspace");
  await oSua(page).press("Backspace");
  await expect(oSua(page)).toHaveValue("");
  await page
    .getByRole("listitem")
    .filter({ has: oSua(page) })
    .getByRole("button", { name: "Sao chép" })
    .click();
  await expect(page).toHaveTitle(goc);
  await nut(page, "Viết lại").click();
  await expect(the(page).first()).toContainText("Lần 2");
  await expect(page.getByRole("region", { name: "Lời bạn đã sửa" })).toHaveCount(0);
});

test("cụm gạch lúc chưa điền tên, sau đó điền tên trùng thì vẫn được che", async ({ page }) => {
  await page.addInitScript(() => localStorage.setItem("cum-tranh", JSON.stringify(["ghé nhà Trâm ăn cơm"])));
  const than = await mo(page, { ten: "Trâm" });
  expect(than[0].tranh).toEqual(["ghé nhà {ten} ăn cơm"]);
});

test("danh sách tránh: nhớ qua lần tải lại, dùng cho người khác, xóa từng cụm và xóa hết", async ({ page }) => {
  await mo(page);
  for (const c of ["bớt lo chuyện sổ sách.", "Năm nay nhớ ngủ đủ giấc"]) {
    await cum(page, c).click();
    await nut(page, "Bỏ").click();
  }
  await page.reload();
  await page.getByLabel("Người nhận", { exact: true }).selectOption({ label: "Đồng nghiệp" });
  const tua = page.getByText(/Cụm đang tránh/);
  await expect(tua).toHaveText("Cụm đang tránh (2)");
  await tua.click();
  await nut(page, "Xóa “bớt lo chuyện sổ sách”").click();
  await expect(tua).toHaveText("Cụm đang tránh (1)");
  await expect(tua).toBeFocused();
  await nut(page, "Xóa hết").click();
  await expect(tua).toHaveCount(0);
  await page.reload();
  await expect(page.getByLabel("Tên người nhận")).toBeVisible();
  await expect(tua).toHaveCount(0);
});

test("câu viết sẵn cũng né cụm đã gạch, gạch xong thẻ đang hiện không biến mất", async ({ page }) => {
  const mau = ["một con cá", "hai con cua", "ba con ốc", "bốn con tôm"].map((c, i) => ({
    id: `x${i}`,
    the: "van-xuoi",
    giong: "am-ap",
    chu: `{T} chúc {g} ${c}`,
  }));
  await page.route(
    (url) => url.pathname === "/api/cau-san",
    (route) => route.fulfill({ json: { mau } }),
  );
  await mo(page, { duongDan: "/" });
  await cum(page, "Em chúc anh một con cá").click();
  await nut(page, "Bỏ").click();
  await expect(the(page)).toHaveCount(3);
  for (let i = 0; i < 3; i++) {
    await nut(page, "Viết lại").click();
    await expect(the(page)).toHaveCount(3);
    for (const c of await the(page).allInnerTexts()) expect(c).not.toContain("con cá");
  }
});

test("chuyện chưa đủ từ thì nút “Viết lại” bị khóa", async ({ page }) => {
  await mo(page);
  await expect(nut(page, "Viết lại")).toBeEnabled();
  await page.getByLabel("Kể một chuyện về người này").fill("Anh hay cười");
  await expect(nut(page, "Viết lại")).toBeDisabled();
});
