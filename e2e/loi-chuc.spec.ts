import type { Page } from "@playwright/test";
import khoJson from "../src/data/kho-cau.json" with { type: "json" };
import { expect, kiemKhongCuonNgang, kiemTiepCan, test } from "./ho-tro";

const nguoi = (page: Page) => page.getByLabel("Người nhận", { exact: true });
const goi = (page: Page) => page.getByLabel("Gọi người nhận là");
const nut = (page: Page, ten: string) => page.getByRole("radio", { name: ten });
const the = (page: Page) => page.getByTestId("loi-chuc");
const viet = (page: Page) => page.getByRole("button", { name: "Viết lời chúc" });
const laCauSan = (url: string) => new URL(url).pathname === "/api/cau-san";
const cauSanVe = (page: Page) => page.waitForResponse((r) => laCauSan(r.url()) && r.ok()).then((r) => r.finished());

/** Mở trang, kể đủ 10 từ và chờ câu lấy sẵn về máy. */
async function moTrang(page: Page) {
  const ve = cauSanVe(page);
  await page.goto("/");
  await ve;
  await page.getByLabel("Kể một chuyện về người này").fill("một hai ba bốn năm sáu bảy tám chín mười");
}
/** API giả, để thử thơ vì production chưa có bài nào được duyệt. */
const giaMau = (page: Page, mau: object[]) => page.route(laCauSanUrl, (route) => route.fulfill({ json: { mau } }));
const laCauSanUrl = (url: URL) => url.pathname === "/api/cau-san";
const xuoi = (id: string) => ({ id, the: "van-xuoi", giong: "am-ap", chu: `{T} chúc {g} ${id}` });
const THO_ANH = { id: "lb01", the: "luc-bat", giong: null, chu: "Chúc anh chân bước vững vàng\nViệc to hóa nhỏ, cả làng cùng vui" };

for (const mau of ["light", "dark"] as const)
  test(`bấm ra 3 thẻ khác nhau, đúng xưng hô, dễ tiếp cận, chế độ ${mau === "light" ? "sáng" : "tối"}`, async ({ page }) => {
    await page.emulateMedia({ colorScheme: mau });
    await moTrang(page);
    await viet(page).click();
    await expect(the(page)).toHaveCount(3);
    await expect(page.getByRole("heading", { name: "Lời chúc cho bạn chọn" })).toBeFocused();
    const chu = await the(page).allInnerTexts();
    expect(new Set(chu).size).toBe(3);
    for (const c of chu) {
      expect(c).toMatch(/(^|[^\p{L}])anh(?!\p{L})/iu);
      expect(c).not.toMatch(/{\w+}/);
    }
    await expect(page.getByText("Đây là câu viết sẵn, chưa dựa vào chuyện bạn kể.")).toBeVisible();
    await kiemKhongCuonNgang(page);
    await kiemTiepCan(page);
  });

test("bấm lại ra câu khác, hết câu thì quay vòng chứ không trống", async ({ page }) => {
  await moTrang(page);
  const daThay: string[] = [];
  for (let i = 0; i < 6; i++) {
    const ve = cauSanVe(page);
    await viet(page).click();
    await expect(the(page)).toHaveCount(3);
    await ve;
    daThay.push(...(await the(page).allInnerTexts()));
  }
  // Sếp có 12 câu đã duyệt, một câu quen có thể phải nhường chỗ, nên ba lần đầu không được trùng.
  expect(new Set(daThay.slice(0, 9)).size).toBe(9);
});

test("mất mạng sau khi lấy sẵn thì bấm vẫn ra 3 thẻ, bấm nữa vẫn ra câu khác", async ({ page, context }) => {
  await moTrang(page);
  await context.setOffline(true);
  await viet(page).click();
  await expect(the(page)).toHaveCount(3);
  const dau = await the(page).allInnerTexts();
  await viet(page).click();
  await expect(the(page).first()).not.toHaveText(dau[0]);
  await expect(the(page)).toHaveCount(3);
  await expect(page.getByText("Chưa lấy được lời chúc")).toHaveCount(0);
});

test("chưa lấy được câu nào thì báo rõ, bấm lại khi có mạng thì ra thẻ", async ({ page }) => {
  let hong = true;
  await page.route(laCauSanUrl, (route) => (hong ? route.fulfill({ status: 500, body: "" }) : route.continue()));
  await page.goto("/");
  await page.getByLabel("Kể một chuyện về người này").fill("một hai ba bốn năm sáu bảy tám chín mười");
  await viet(page).click();
  await expect(page.getByText("Chưa lấy được lời chúc")).toBeVisible();
  hong = false;
  await viet(page).click();
  await expect(the(page)).toHaveCount(3);
});

test("bấm khi câu chưa về thì chờ rồi hiện, không cần bấm lại", async ({ page }) => {
  let tha = () => {};
  const cho = new Promise<void>((xong) => (tha = xong));
  await page.route(laCauSanUrl, async (route) => {
    await cho;
    await route.continue();
  });
  await page.goto("/");
  await page.getByLabel("Kể một chuyện về người này").fill("một hai ba bốn năm sáu bảy tám chín mười");
  await viet(page).click();
  await expect(page.getByText("Đang lấy lời chúc…")).toBeVisible();
  tha();
  await expect(the(page)).toHaveCount(3);
});

test("sửa “anh” thành “chị” sau khi lấy sẵn thì thẻ đúng, thẻ đang hiện cũng đổi theo", async ({ page }) => {
  await moTrang(page);
  await goi(page).fill("chị");
  await viet(page).click();
  await expect(the(page)).toHaveCount(3);
  for (const c of await the(page).allInnerTexts()) expect(c).toMatch(/chị/i);
  await goi(page).fill("cô Ba");
  await expect(the(page).first()).toContainText(/cô Ba/i);
  for (const c of await the(page).allInnerTexts()) expect(c).not.toMatch(/chị/i);
});

test("thơ ghi cứng “anh” biến mất khi gọi là chị, thay bằng câu khác", async ({ page }) => {
  await giaMau(page, [THO_ANH, xuoi("an"), xuoi("vui"), xuoi("khỏe")]);
  await page.goto("/");
  await nut(page, "Lục bát").check();
  await page.getByLabel("Kể một chuyện về người này").fill("một hai ba bốn năm sáu bảy tám chín mười");
  await viet(page).click();
  await expect(the(page).first()).toHaveText(THO_ANH.chu);
  await expect(page.getByText("Chưa đủ thơ viết sẵn cho người này")).toBeVisible();
  await goi(page).fill("chị");
  await expect(the(page)).toHaveText(["Em chúc chị an", "Em chúc chị vui", "Em chúc chị khỏe"]);
  await expect(page.getByText("Chưa có thơ viết sẵn cho người này, gửi bạn lời văn xuôi")).toBeVisible();
});

test("đổi người nhận, giọng hoặc thể thì ẩn thẻ cũ và lấy lại câu", async ({ page }) => {
  await moTrang(page);
  for (const { can, doi } of [
    { can: "giong=di-dom", doi: () => nut(page, "Dí dỏm").check() },
    { can: "the=tu-tuyet", doi: () => nut(page, "Tứ tuyệt").check() },
    { can: "nhom=dn", doi: () => nguoi(page).selectOption({ label: "Đồng nghiệp" }) },
  ]) {
    await viet(page).click();
    await expect(the(page)).toHaveCount(3);
    // Bấm xong app lấy thêm câu ở nền, đổi lựa chọn thì yêu cầu đó bị hủy. Phải chờ đúng yêu cầu của lựa chọn mới.
    const ve = page.waitForResponse((r) => laCauSan(r.url()) && r.url().includes(can) && r.ok());
    await doi();
    await expect(the(page)).toHaveCount(0);
    await ve;
  }
});

test("đổi giọng rồi đổi lại thật nhanh thì thẻ cũ không tự hiện lại", async ({ page }) => {
  await moTrang(page);
  const ve = cauSanVe(page);
  await viet(page).click();
  await expect(the(page)).toHaveCount(3);
  await ve;
  // Giữ mọi phản hồi lại, để cả hai lần đổi đều xảy ra trước khi có câu mới.
  await page.route(laCauSanUrl, () => new Promise<void>(() => {}));
  await nut(page, "Dí dỏm").check();
  await expect(the(page)).toHaveCount(0);
  await nut(page, "Ấm áp").check();
  await page.waitForTimeout(200);
  await expect(the(page)).toHaveCount(0);
  await expect(nut(page, "Ấm áp")).toBeFocused();
});

test("sửa xưng hô làm đổi thẻ thơ, bấm lại không gặp câu vừa hiện", async ({ page }) => {
  await giaMau(page, [THO_ANH, ...["an", "vui", "khỏe", "giàu", "may", "trẻ"].map(xuoi)]);
  await page.goto("/");
  await nut(page, "Lục bát").check();
  await page.getByLabel("Kể một chuyện về người này").fill("một hai ba bốn năm sáu bảy tám chín mười");
  await viet(page).click();
  await goi(page).fill("chị");
  await expect(the(page)).toHaveText(["Em chúc chị an", "Em chúc chị vui", "Em chúc chị khỏe"]);
  await viet(page).click();
  await expect(the(page)).toHaveText(["Em chúc chị giàu", "Em chúc chị may", "Em chúc chị trẻ"]);
});

test("sang Cẩm nang rồi quay lại thì trang không tự nhảy xuống kết quả, bấm lần nữa thì có", async ({ page }) => {
  await moTrang(page);
  await viet(page).click();
  const tua = page.getByRole("heading", { name: "Lời chúc cho bạn chọn" });
  await expect(tua).toBeFocused();
  await page.getByRole("link", { name: "Cẩm nang" }).click();
  await expect(page.getByRole("heading", { level: 1 })).toContainText("Cẩm nang");
  await page.getByRole("link", { name: "Lời chúc" }).click();
  await expect(viet(page)).toBeVisible();
  await page.waitForTimeout(300);
  await expect(tua).not.toBeFocused();
  await viet(page).click();
  await expect(tua).toBeFocused();
});

/** Cho câu lấy sẵn về đúng lúc trình duyệt vừa đưa chữ vào ô, trước khi React nhận được sự kiện gõ. */
const cauVeDungLucGo = (page: Page) =>
  page.addInitScript(() => {
    const goc = window.fetch;
    let tha = () => {};
    const cho = new Promise<void>((xong) => (tha = xong));
    window.fetch = async (...a) => {
      const r = await goc(...a);
      if (!String(a[0]).startsWith("/api/cau-san")) return r;
      const mau = (await r.json()) as unknown;
      (window as unknown as { daVe: boolean }).daVe = true;
      await cho;
      return { ok: true, json: () => Promise.resolve(mau) } as Response;
    };
    for (const t of ["input", "click"]) window.addEventListener(t, () => tha(), true);
  });

for (const { ten, nhan, chu } of [
  { ten: "chuyện", nhan: "Kể một chuyện về người này", chu: "một hai ba bốn năm sáu bảy tám chín mười" },
  { ten: "tên", nhan: "Tên người nhận", chu: "Lan" },
  { ten: "xưng hô", nhan: "Gọi người nhận là", chu: "chị" },
])
  test(`trang vẽ lại đúng lúc đang gõ thì không mất chữ (${ten})`, async ({ page }) => {
    await cauVeDungLucGo(page);
    await page.goto("/");
    await page.waitForFunction(() => (window as unknown as { daVe?: boolean }).daVe);
    const o = page.getByLabel(nhan);
    await o.fill(chu); // fill của Playwright đi qua sự kiện thật của trình duyệt
    await expect(o).toHaveValue(chu);
    if (ten === "chuyện") await expect(viet(page)).toBeEnabled();
    await page.reload();
    await expect(o).toHaveValue(chu);
  });

test("trang vẽ lại đúng lúc đang bấm chọn vùng thì không mất lựa chọn", async ({ page }) => {
  await cauVeDungLucGo(page);
  await page.goto("/");
  await page.waitForFunction(() => (window as unknown as { daVe?: boolean }).daVe);
  await nut(page, "Trung").click();
  await expect(nut(page, "Trung")).toBeChecked();
  // Nút sáng chưa chắc app đã nhận. Tải lại mà còn thì mới là đã nhận.
  await page.reload();
  await expect(nut(page, "Trung")).toBeChecked();
});

test("trang vẽ lại đúng lúc đang chọn người nhận thì không mất lựa chọn", async ({ page }) => {
  await cauVeDungLucGo(page);
  await page.goto("/");
  await page.waitForFunction(() => (window as unknown as { daVe?: boolean }).daVe);
  await nguoi(page).focus();
  await page.keyboard.press("ArrowDown"); // phím đi qua sự kiện thật, selectOption thì không
  await page.keyboard.press("Enter");
  await expect(goi(page)).toHaveValue("bạn");
  await expect(nguoi(page)).toHaveValue("dong-nghiep");
});

test("phản hồi cũ về muộn bị bỏ", async ({ page }) => {
  let tha = () => {};
  const cho = new Promise<void>((xong) => (tha = xong));
  await page.route(laCauSanUrl, async (route) => {
    const cu = new URL(route.request().url()).searchParams.get("giong") === "am-ap";
    if (cu) await cho;
    // Yêu cầu cũ đã bị hủy thì không trả lời được nữa, đó là điều đang mong đợi.
    await route.fulfill({ json: { mau: ["một", "hai", "ba"].map((c) => xuoi(cu ? `cũ ${c}` : `mới ${c}`)) } }).catch((e: Error) => expect(e).toBeTruthy());
  });
  await page.goto("/");
  await page.getByLabel("Kể một chuyện về người này").fill("một hai ba bốn năm sáu bảy tám chín mười");
  await nut(page, "Dí dỏm").check();
  await viet(page).click();
  await expect(the(page)).toHaveCount(3);
  tha();
  await page.waitForTimeout(300);
  await expect(the(page)).toHaveCount(3);
  for (const c of await the(page).allInnerTexts()) expect(c).toContain("mới");
});

test("người nhận chưa có câu nào thì nói rõ, không để trống", async ({ page }) => {
  await giaMau(page, []);
  await page.goto("/");
  await page.getByLabel("Kể một chuyện về người này").fill("một hai ba bốn năm sáu bảy tám chín mười");
  await viet(page).click();
  await expect(page.getByText("Chưa có câu viết sẵn cho người này")).toBeVisible();
});

test("sao chép đúng câu trên thẻ", async ({ page }) => {
  await page.addInitScript(() =>
    Object.defineProperty(navigator, "clipboard", { configurable: true, value: { writeText: (s: string) => Promise.resolve(void (document.title = s)) } }),
  );
  await moTrang(page);
  await viet(page).click();
  await page.getByRole("button", { name: "Sao chép" }).nth(1).click();
  await expect(page.getByText("Đã chép, dán gửi được rồi.")).toHaveCount(1);
  await expect(page).toHaveTitle(await the(page).nth(1).innerText());
});

for (const [ten, giaTri] of [
  ["từ chối", "tu-choi"],
  ["không có", "khong-co"],
])
  test(`trình duyệt chặn bộ nhớ tạm (${ten}) thì bôi đen sẵn câu`, async ({ page }) => {
    await page.addInitScript((g) => {
      const value = g === "khong-co" ? undefined : { writeText: () => Promise.reject(new DOMException("bị chặn", "NotAllowedError")) };
      Object.defineProperty(navigator, "clipboard", { configurable: true, value });
    }, giaTri);
    await moTrang(page);
    await viet(page).click();
    await page.getByRole("button", { name: "Sao chép" }).first().click();
    await expect(page.getByText("Máy chặn sao chép")).toBeVisible();
    expect(await page.evaluate(() => getSelection()!.toString().trim())).toBe((await the(page).first().innerText()).trim());
  });

test("bản production không trả câu chưa duyệt", async ({ page }) => {
  const chuaDuyet = new Set(khoJson.filter((c) => !c.duyet).map((c) => c.id));
  for (const nhom of new Set(khoJson.map((c) => c.nhom).filter((n) => n !== "tg")))
    for (const loai of ["van-xuoi", "luc-bat", "tu-tuyet"]) {
      const r = await page.request.get(`/api/cau-san?nhom=${nhom}&the=${loai}&giong=am-ap`);
      expect(r.headers()["cache-control"]).toContain("no-store");
      const { mau } = (await r.json()) as { mau: { id: string }[] };
      expect(mau.filter((c) => chuaDuyet.has(c.id))).toEqual([]);
    }
});

/* ---------- Nét mực nở hoa trên đầu mỗi thẻ ---------- */

const theNgoai = (page: Page) => page.getByRole("listitem").filter({ has: page.getByTestId("loi-chuc") });
/** Tên các animation đang có trong nét mực của một thẻ. nm-roi và nm-dua là cánh rơi, còn lại là phần vẽ. */
const dangVe = (page: Page, thu: number) =>
  theNgoai(page)
    .nth(thu)
    .evaluate((li) =>
      [...new Set(li.getAnimations({ subtree: true }).map((a) => (a as CSSAnimation).animationName))].filter((t) => t?.startsWith("nm-")).sort(),
    );
const CANH_ROI = ["nm-dua", "nm-roi"];

test("nét mực: chữ và nút dùng được ngay lúc bút còn chạy, ba thẻ chạy lần lượt, trang không nhảy", async ({ page }) => {
  await moTrang(page);
  await viet(page).click();
  await expect(the(page)).toHaveCount(3);
  // Giữ bút đứng giữa chừng rồi mới thử, để không phụ thuộc máy nhanh hay chậm.
  const giuaChung = await page.evaluate(() => {
    for (const a of document.getAnimations())
      if ((a as CSSAnimation).animationName?.startsWith("nm-")) {
        a.pause();
        a.currentTime = 400;
      }
    return [...document.querySelectorAll<HTMLElement>(".net-muc")].map((n) => n.style.getPropertyValue("--tre"));
  });
  expect(giuaChung).toEqual(["0ms", "180ms", "360ms"]);
  expect(await dangVe(page, 0)).toContain("nm-toi");
  const dauTien = theNgoai(page).first();
  await expect(dauTien.getByTestId("loi-chuc")).toBeVisible();
  await dauTien.getByRole("button", { name: "Sao chép" }).click();
  await expect(dauTien.getByRole("status")).not.toBeEmpty();

  const viTri = () => theNgoai(page).evaluateAll((ds) => ds.map((d) => [d.getBoundingClientRect().top + scrollY, d.getBoundingClientRect().height]));
  const truoc = await viTri();
  await page.evaluate(() => document.getAnimations().forEach((a) => (a as CSSAnimation).animationName?.startsWith("nm-") && (a.currentTime = 6000)));
  expect(await viTri()).toEqual(truoc);
});

test("nét mực chỉ vẽ một lần: bấm Sao chép hay chuyển tab rồi quay lại chỉ còn cánh rơi", async ({ page }) => {
  await moTrang(page);
  await viet(page).click();
  await expect(the(page)).toHaveCount(3);
  await theNgoai(page).first().scrollIntoViewIfNeeded();
  await expect.poll(() => dangVe(page, 0)).toEqual(CANH_ROI);
  await theNgoai(page).first().getByRole("button", { name: "Sao chép" }).click();
  expect(await dangVe(page, 0)).toEqual(CANH_ROI);
  await page.getByRole("link", { name: "Cẩm nang" }).click();
  await expect(page.getByRole("heading", { level: 1 })).toContainText("Cẩm nang");
  await page.getByRole("link", { name: "Lời chúc" }).click();
  await expect(the(page).first()).toBeVisible();
  expect(await dangVe(page, 0)).toEqual(CANH_ROI);
});

for (const rong of [320, 390])
  test(`nét mực không làm trang trượt ngang ở ${rong}px, cánh hoa nằm sau chữ và không chặn bấm`, async ({ page }) => {
    await page.setViewportSize({ width: rong, height: 740 });
    await moTrang(page);
    await viet(page).click();
    await expect(the(page)).toHaveCount(3);
    const kq = await page.evaluate(() => {
      const ds = document.getAnimations().filter((a) => (a as CSSAnimation).animationName?.startsWith("nm-"));
      const goc = document.scrollingElement!;
      let rongNhat = 0;
      let chan = 0;
      const the = document.querySelector<HTMLElement>('li:has([data-testid="loi-chuc"])')!;
      const cum = [...the.querySelectorAll("[data-cum]")];
      the.scrollIntoView({ block: "center" });
      for (let t = 0; t <= 9000; t += 100) {
        for (const a of ds) {
          a.pause();
          a.currentTime = t;
        }
        rongNhat = Math.max(rongNhat, goc.scrollWidth, document.body.scrollWidth);
        for (const c of cum) {
          const r = c.getClientRects()[0];
          if (!c.contains(document.elementFromPoint(r.x + r.width / 2, r.y + r.height / 2))) chan++;
        }
      }
      goc.scrollLeft = 50;
      return {
        rongNhat,
        chan,
        truot: goc.scrollLeft,
        lop: getComputedStyle(the.querySelector(".nm-roi")!).zIndex,
        tach: getComputedStyle(the).isolation,
        nen: getComputedStyle(the).backgroundColor,
      };
    });
    expect(kq).toEqual({ rongNhat: rong, chan: 0, truot: 0, lop: "-1", tach: "isolate", nen: "rgba(0, 0, 0, 0)" });
  });

test("giảm chuyển động: cành và hoa có sẵn, đứng yên, không có cánh rơi", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await moTrang(page);
  await viet(page).click();
  await expect(the(page)).toHaveCount(3);
  expect(await dangVe(page, 0)).toEqual([]);
  const kq = await theNgoai(page)
    .first()
    .evaluate((li) => {
      const rong = (s: string) => li.querySelector(s)!.getBoundingClientRect().width;
      return { net: rong(".nm-net") > 100, hoa: rong(".nm-hoa") > 3, but: getComputedStyle(li.querySelector(".nm-but")!).opacity, canh: rong(".nm-roi") };
    });
  expect(kq).toEqual({ net: true, hoa: true, but: "0", canh: 0 });
});
