import type { Page } from "@playwright/test";
import type { SuKien, YeuCauLoiChuc } from "../src/lib/su-kien";
import { expect, kiemKhongCuonNgang, kiemTiepCan, test } from "./ho-tro";

// AI ở đây luôn là giả. Máy chủ test để trống key và mã mời, nên không bao giờ gọi Gemini.
const MA = "ma-thu";
const CHUYEN = "Anh hay ở lại muộn chỉ em sửa từng cái báo cáo";
const NANG = "Tối nào chồng tui cũng nhậu say rồi đánh tui trước mặt con";

const the = (page: Page) => page.getByTestId("loi-chuc");
const viet = (page: Page) => page.getByRole("button", { name: "Viết lời chúc" });
const chuyen = (page: Page) => page.getByLabel("Kể một chuyện về người này");
const loiNhan = (page: Page) => page.getByTestId("loi-nhan");
const status = (page: Page, chu: string) => page.getByRole("status").filter({ hasText: chu });
const cauSanVe = (page: Page) => page.waitForResponse((r) => new URL(r.url()).pathname === "/api/cau-san" && r.ok()).then((r) => r.finished());

const ban = (so: number, chu: string): SuKien => ({ loai: "ban", id: `ai-${so}`, the: "van-xuoi", chu, nguon: "ai" });
const BA = [ban(1, "Em nhớ anh {ten} ở lại chỉ báo cáo tới khuya."), ban(2, "Năm mới mong anh về sớm ăn cơm nhà."), ban(3, "Cảm ơn anh kiên nhẫn với em nha.")];
const XONG: SuKien = { loai: "xong", nguon: "ai" };

type MayAi = { gui: (s: SuKien) => void; dut: () => void; yeuCau: YeuCauLoiChuc[]; daHuy: number };
/** Thay fetch của riêng /api/loi-chuc, để test tự quyết lúc nào có bản nào. */
const giaAi = (page: Page) =>
  page.addInitScript(() => {
    const goc = window.fetch;
    const may: MayAi = { gui: () => {}, dut: () => {}, yeuCau: [], daHuy: 0 };
    (window as unknown as { may: MayAi }).may = may;
    window.fetch = async (vao, cauHinh) => {
      if (vao !== "/api/loi-chuc") return goc(vao, cauHinh);
      may.yeuCau.push(JSON.parse(cauHinh!.body as string) as YeuCauLoiChuc);
      const dong = new ReadableStream<Uint8Array>({
        start(c) {
          may.gui = (s) => c.enqueue(new TextEncoder().encode(JSON.stringify(s) + "\n"));
          may.dut = () => c.error(new TypeError("mất mạng"));
          cauHinh!.signal!.addEventListener("abort", () => {
            may.daHuy++;
            c.error(new DOMException("hủy", "AbortError"));
          });
        },
      });
      return new Response(dong);
    };
  });
const gui = (page: Page, ...ds: SuKien[]) => page.evaluate((d) => d.forEach((s) => (window as unknown as { may: MayAi }).may.gui(s)), ds);
const dut = (page: Page) => page.evaluate(() => (window as unknown as { may: MayAi }).may.dut());
const may = (page: Page) =>
  page.evaluate(() => {
    const { yeuCau, daHuy } = (window as unknown as { may: MayAi }).may;
    return { yeuCau, daHuy };
  });
const soYeuCau = async (page: Page) => (await may(page)).yeuCau.length;

async function mo(page: Page, duongDan = `/?m=${MA}`) {
  const ve = cauSanVe(page);
  await page.goto(duongDan);
  await ve;
}
async function moVaViet(page: Page) {
  await giaAi(page);
  await mo(page);
  await chuyen(page).fill(CHUYEN);
  await viet(page).click();
  await expect.poll(() => soYeuCau(page)).toBe(1);
}

for (const mau of ["light", "dark"] as const)
  test(`thẻ hiện dần, tên thay ngay trên máy, dễ tiếp cận, chế độ ${mau === "light" ? "sáng" : "tối"}`, async ({ page }) => {
    await page.emulateMedia({ colorScheme: mau });
    await giaAi(page);
    await mo(page);
    await page.getByLabel("Tên người nhận").fill("Nam");
    await chuyen(page).fill(CHUYEN);
    await viet(page).click();
    await expect(status(page, "Ông đồ đang mài mực")).toBeVisible();
    await expect(page.getByTestId("canh-cho")).toBeInViewport();
    await kiemTiepCan(page);

    await gui(page, { loai: "trang-thai", viec: "viet" }, BA[0]);
    await expect(the(page)).toHaveText(["Em nhớ anh Nam ở lại chỉ báo cáo tới khuya."]);
    const tua = page.getByRole("heading", { name: "Lời chúc cho bạn chọn" });
    await expect(tua).toBeFocused();
    await expect(status(page, "Đang viết thêm")).toBeVisible();
    await page.getByRole("button", { name: "Sao chép" }).focus();
    await gui(page, BA[1]);
    await expect(the(page)).toHaveCount(2);
    await expect(tua).not.toBeFocused(); // thẻ sau không kéo người đang đọc về đầu
    await gui(page, BA[2], XONG);
    await expect(the(page)).toHaveCount(3);
    await expect(status(page, "Đang viết thêm")).toHaveCount(0);
    await expect(page.getByText("câu viết sẵn", { exact: false })).toHaveCount(0);
    await expect(viet(page)).toBeEnabled();
    await kiemKhongCuonNgang(page);
    await kiemTiepCan(page);
  });

test("lời chúc ra thì cảnh mờ dần phía sau, tiêu đề không nhảy chỗ", async ({ page }) => {
  await moVaViet(page);
  await expect(page.getByTestId("canh-cho").locator("svg")).toBeVisible();
  await gui(page, BA[0]);
  // Theo dõi tới sau khi cảnh được gỡ, không đếm khung hình, vì máy bận thì vẽ được ít khung hơn.
  const ds = await page.evaluate(async () => {
    const ds: { y: number; conCanh: boolean }[] = [];
    for (let conCanh = true, them = 0; them < 3; them += conCanh ? 0 : 1) {
      await new Promise(requestAnimationFrame);
      conCanh = Boolean(document.querySelector('[data-testid="canh-cho"]'));
      const tua = document.querySelector("#tua-ket-qua");
      if (tua) ds.push({ y: Math.round(tua.getBoundingClientRect().top + scrollY), conCanh });
    }
    return ds;
  });
  expect(ds[0].conCanh).toBe(true); // lời chúc hiện trong lúc cảnh còn đang mờ
  expect(new Set(ds.map((d) => d.y)).size).toBe(1);
  await expect(page.getByTestId("canh-cho")).toHaveCount(0);
});

test("bản nào ra thì chạy nét mực của thẻ đó, không vẽ lại thẻ trước", async ({ page }) => {
  await moVaViet(page);
  await gui(page, BA[0]);
  await expect(page.locator(".net-muc")).toHaveCount(1);
  await page.locator(".net-muc").evaluate((n) => (n.dataset.cu = "1"));
  await gui(page, BA[1]);
  await expect(page.locator(".net-muc")).toHaveCount(2);
  await gui(page, BA[2], XONG);
  await expect(page.locator(".net-muc")).toHaveCount(3);
  // Thẻ đầu vẫn là phần tử cũ, và không thẻ nào phải chờ lượt.
  expect(await page.locator(".net-muc").evaluateAll((ds) => ds.map((n) => [n.dataset.cu ?? "", n.style.getPropertyValue("--tre")]))).toEqual([
    ["1", "0ms"],
    ["", "0ms"],
    ["", "0ms"],
  ]);
});

test("không tải được cảnh thì vẫn có dòng chữ và lời chúc", async ({ page }) => {
  // Tắt lượt tải trước lúc rảnh, để lần hỏng đếm được là lần tải sau khi bấm viết. Chỉ lần đó mới có thể làm sập trang.
  await page.addInitScript(() => Object.assign(window, { requestIdleCallback: () => 0, cancelIdleCallback: () => {} }));
  let daChan = 0;
  await page.route("**/_next/static/**/*.js*", async (route) => {
    const r = await route.fetch();
    const chu = await r.text();
    if (!chu.includes("@keyframes ong-do-")) return route.fulfill({ response: r, body: chu });
    daChan++;
    return route.abort();
  });
  await moVaViet(page);
  await expect(status(page, "Ông đồ đang mài mực")).toBeVisible();
  // Chờ cảnh hỏng thật rồi mới gửi lời chúc, không thì máy chậm sẽ kiểm trang lúc cảnh chưa hỏng.
  await expect(() => expect(daChan).toBeGreaterThan(0)).toPass({ timeout: 5000 });
  await page.waitForTimeout(500); // trang có sập thì sập sau khi file hỏng một chút, kiểm ngay sẽ không thấy
  await expect(status(page, "Ông đồ đang mài mực")).toBeVisible();
  await gui(page, ...BA, XONG);
  await expect(the(page)).toHaveCount(3);
  expect(await (await page.request.get("/")).text()).not.toContain("@keyframes ong-do");
  await page.unrouteAll({ behavior: "ignoreErrors" }); // file tải trước có thể còn dở khi test kết thúc
});

test("không request nào có tên người nhận, dù tên nằm trong chuyện hay ô xưng hô", async ({ page }) => {
  const gui: string[] = [];
  page.on("request", (r) => gui.push(decodeURIComponent(r.url()), r.postData() ?? "", JSON.stringify(r.headers())));
  let than: YeuCauLoiChuc | undefined;
  await page.route("**/api/loi-chuc", (route) => {
    than = route.request().postDataJSON() as YeuCauLoiChuc;
    return route.fulfill({ body: [...BA, XONG].map((s) => JSON.stringify(s)).join("\n"), contentType: "application/x-ndjson" });
  });
  await mo(page);
  await page.getByLabel("Tên người nhận").fill("Quỳnh Trâm");
  await page.getByLabel("Gọi người nhận là").fill("chị Trâm");
  await chuyen(page).fill("Chị Quỳnh Trâm hay pha trà, ai cũng khen trà của Trâm, quỳnh trâm cười hoài");
  await viet(page).click();
  await expect(the(page)).toHaveCount(3);
  await expect(the(page).first()).toContainText("Quỳnh Trâm");
  await page.getByRole("link", { name: "Cẩm nang" }).click();
  await expect(page.getByRole("heading", { level: 1 })).toContainText("Cẩm nang");
  expect(than).toMatchObject({ ma: MA, goi: "chị", the: "van-xuoi", chuyen: "Chị {ten} hay pha trà, ai cũng khen trà của {ten}, {ten} cười hoài" });
  expect(gui.join("\n")).not.toMatch(/quỳnh|trâm/i);
});

test("bấm hai lần chỉ có một request, viết xong bấm nữa thì có request mới với mã khác", async ({ page }) => {
  await giaAi(page);
  await mo(page);
  await chuyen(page).fill(CHUYEN);
  await viet(page).dblclick();
  await page.getByRole("button", { name: "Đang viết…" }).click({ force: true });
  await chuyen(page).press("Tab");
  expect(await soYeuCau(page)).toBe(1);
  await gui(page, ...BA, XONG);
  await expect(the(page)).toHaveCount(3);
  await viet(page).click();
  await expect(the(page)).toHaveCount(0); // không để thẻ cũ nằm lại trong lúc viết
  await expect.poll(() => soYeuCau(page)).toBe(2);
  const { yeuCau } = await may(page);
  expect(yeuCau[0].id).not.toBe(yeuCau[1].id);
});

test("chuyển tab thì hủy, quay lại vẫn dùng tiếp được", async ({ page }) => {
  await moVaViet(page);
  await gui(page, BA[0]);
  await expect(the(page)).toHaveCount(1);
  await page.getByRole("link", { name: "Cẩm nang" }).click();
  await expect.poll(async () => (await may(page)).daHuy).toBe(1);
  await page.getByRole("link", { name: "Lời chúc" }).click();
  await expect(viet(page)).toBeEnabled();
  await viet(page).click();
  await expect.poll(() => soYeuCau(page)).toBe(2);
  await gui(page, ...BA, XONG);
  await expect(the(page)).toHaveCount(3);
});

test("đổi giọng giữa chừng thì hủy, bản cũ không hiện ra nữa", async ({ page }) => {
  await moVaViet(page);
  await gui(page, BA[0]);
  await expect(the(page)).toHaveCount(1);
  await page.getByRole("radio", { name: "Dí dỏm" }).check();
  await expect(the(page)).toHaveCount(0);
  expect((await may(page)).daHuy).toBe(1);
  await expect(viet(page)).toBeEnabled();
});

test("mất mạng giữa chừng thì giữ bản đã có, bù câu viết sẵn cho đủ 3, có nhãn", async ({ page }) => {
  await moVaViet(page);
  await gui(page, BA[1]);
  await expect(the(page)).toHaveCount(1);
  await dut(page);
  await expect(the(page)).toHaveCount(3);
  await expect(the(page).first()).toHaveText((BA[1] as { chu: string }).chu);
  await expect(page.getByText("Câu viết sẵn", { exact: true })).toHaveCount(2);
  await expect(page.getByText("Chưa lấy được lời chúc")).toHaveCount(0);
});

for (const [ten, tra] of [
  ["sai mã mời", { status: 403, json: { error: { code: "SAI_MA_MOI", message: "Mã mời không đúng" } } }],
  ["gọi quá dày", { status: 429, json: { error: { code: "GOI_QUA_DAY", message: "" } } }],
  ["trả rác", { status: 200, body: "<html>" }],
] as const)
  test(`API ${ten} thì ra 3 câu viết sẵn, không báo lỗi`, async ({ page }) => {
    await page.route("**/api/loi-chuc", (route) => route.fulfill(tra));
    await mo(page);
    await chuyen(page).fill(CHUYEN);
    await viet(page).click();
    await expect(the(page)).toHaveCount(3);
    await expect(page.getByText("Đây là câu viết sẵn, chưa dựa vào chuyện bạn kể.")).toBeVisible();
    await expect(page.getByText(/lỗi|không đúng|Chưa lấy được/)).toHaveCount(0);
  });

for (const [ten, duongDan, theLoai] of [
  ["không có mã mời", "/", "Văn xuôi"],
  ["chọn thơ", `/?m=${MA}`, "Lục bát"],
])
  test(`${ten} thì không gọi AI mà vẫn có thẻ`, async ({ page }) => {
    await giaAi(page);
    await page.goto(duongDan);
    await page.getByRole("radio", { name: theLoai }).check();
    await chuyen(page).fill(CHUYEN);
    await viet(page).click();
    await expect(the(page)).toHaveCount(3);
    await expect(page.getByText("Đây là câu viết sẵn, chưa dựa vào chuyện bạn kể.")).toBeVisible();
    await expect(page.getByText("Chưa có thơ viết sẵn cho người này")).toHaveCount(theLoai === "Lục bát" ? 1 : 0);
    expect(await soYeuCau(page)).toBe(0);
  });

test("quá 10 giây mới có nút “Lấy câu viết sẵn”, bấm thì hủy AI và ra đủ 3 thẻ", async ({ page }) => {
  await giaAi(page);
  await page.clock.install();
  await mo(page);
  await chuyen(page).fill(CHUYEN);
  await viet(page).click();
  await expect.poll(() => soYeuCau(page)).toBe(1);
  const nut = page.getByRole("button", { name: "Lấy câu viết sẵn" });
  await gui(page, BA[0]);
  await expect(the(page)).toHaveCount(1);
  await page.clock.runFor(8000);
  await expect(nut).toHaveCount(0);
  await page.clock.runFor(2500);
  await nut.click();
  await expect(the(page)).toHaveCount(3);
  await expect(nut).toHaveCount(0);
  await expect(page.getByRole("heading", { name: "Lời chúc cho bạn chọn" })).toBeFocused();
  expect((await may(page)).daHuy).toBe(1);
});

test("đường truyền treo quá 20 giây thì tự lấy câu viết sẵn", async ({ page }) => {
  await giaAi(page);
  await page.clock.install();
  await mo(page);
  await chuyen(page).fill(CHUYEN);
  await viet(page).click();
  await expect.poll(() => soYeuCau(page)).toBe(1);
  await page.clock.runFor(21_000);
  await expect(the(page)).toHaveCount(3);
});

test("sửa xưng hô sau khi AI viết xong thì thẻ giữ nguyên và có lời nhắc", async ({ page }) => {
  await moVaViet(page);
  await gui(page, ...BA, XONG);
  await expect(the(page)).toHaveCount(3);
  const cu = await the(page).allInnerTexts();
  expect(cu[0]).toBe("Em nhớ anh ở lại chỉ báo cáo tới khuya."); // không điền tên
  const nhac = page.getByText("Lời này viết theo cách xưng hô cũ");
  await expect(nhac).toHaveCount(0);
  await page.getByLabel("Gọi người nhận là").fill("chị");
  await expect(nhac).toBeVisible();
  expect(await the(page).allInnerTexts()).toEqual(cu);
});

test("đổi giọng rồi bấm lấy câu viết sẵn lần nữa thì vẫn được đưa tới kết quả", async ({ page }) => {
  await page.goto("/");
  await chuyen(page).fill(CHUYEN);
  const tua = page.getByRole("heading", { name: "Lời chúc cho bạn chọn" });
  for (const giong of ["Ấm áp", "Dí dỏm", "Kính trọng"]) {
    await page.getByRole("radio", { name: giong }).check();
    await expect(the(page)).toHaveCount(0);
    await viet(page).click();
    await expect(the(page)).toHaveCount(3);
    await expect(tua).toBeFocused();
  }
});

test("tên là chữ thường gặp như “Năm” làm chuyện mất dấu người đã mất thì vẫn xin AI viết giọng ấm áp", async ({ page }) => {
  await giaAi(page);
  await mo(page);
  await page.getByRole("radio", { name: "Dí dỏm" }).check();
  await page.getByLabel("Tên người nhận").fill("chú Năm");
  await chuyen(page).fill("Bà ngoại mất năm ngoái, chú Năm lo hết mọi việc trong nhà");
  await viet(page).click();
  await expect.poll(() => soYeuCau(page)).toBe(1);
  expect((await may(page)).yeuCau[0]).toMatchObject({ giong: "am-ap", chuyen: "Bà ngoại mất {ten} ngoái, chú {ten} lo hết mọi việc trong nhà" });
});

test.describe("chuyện nặng", () => {
  test("đang gõ dở thoáng thành chuyện nặng thì thẻ hiện lại mà không giật con trỏ khỏi ô chuyện", async ({ page }) => {
    await moVaViet(page);
    await gui(page, ...BA, XONG);
    await expect(the(page)).toHaveCount(3);
    await chuyen(page).fill("Em hay bị ảnh");
    await chuyen(page).press("End");
    await chuyen(page).pressSequentially(" đánh");
    await expect(the(page)).toHaveCount(0);
    await chuyen(page).pressSequentially(" giá");
    await expect(the(page)).toHaveCount(3);
    await expect(chuyen(page)).toBeFocused();
    await expect(chuyen(page)).toHaveValue("Em hay bị ảnh đánh giá");
  });

  test("ngừng gõ là hiện lời nhắn, dù dưới 10 từ, mất mạng và không có mã mời", async ({ page, context }) => {
    await giaAi(page);
    await mo(page, "/");
    await context.setOffline(true);
    await chuyen(page).fill("Em không muốn sống nữa");
    await expect(viet(page)).toBeDisabled();
    await expect(loiNhan(page)).toBeVisible();
    await expect(the(page)).toHaveCount(0);
    await expect(chuyen(page)).toHaveValue("Em không muốn sống nữa");
    await kiemTiepCan(page);
    await chuyen(page).fill("Em muốn sống ở quê");
    await expect(loiNhan(page)).toHaveCount(0);
  });

  test("bấm ngay khi vừa gõ xong: không gọi AI, không thẻ nào, đưa tới lời nhắn", async ({ page }) => {
    await giaAi(page);
    await mo(page);
    await chuyen(page).fill(NANG);
    await viet(page).click();
    await expect(loiNhan(page)).toBeInViewport();
    await page.waitForTimeout(500);
    await expect(the(page)).toHaveCount(0);
    expect(await soYeuCau(page)).toBe(0);
  });

  test("thẻ đang hiện mà sửa chuyện thành nặng thì thẻ biến mất, lượt AI bị hủy", async ({ page }) => {
    await moVaViet(page);
    await gui(page, BA[0]);
    await expect(the(page)).toHaveCount(1);
    await chuyen(page).fill(NANG);
    await expect(the(page)).toHaveCount(0);
    await expect(loiNhan(page)).toBeVisible();
    expect((await may(page)).daHuy).toBe(1);
  });

  test("AI báo nặng thì bỏ hết thẻ, giữ chuyện, bấm lại hay đổi giọng cũng không ra câu đùa", async ({ page }) => {
    await moVaViet(page);
    await gui(page, BA[0]);
    await expect(the(page)).toHaveCount(1);
    await gui(page, { loai: "loi-nhan" });
    await expect(loiNhan(page)).toBeInViewport();
    await expect(the(page)).toHaveCount(0);
    await expect(chuyen(page)).toHaveValue(CHUYEN);
    await viet(page).click();
    await page.getByRole("radio", { name: "Dí dỏm" }).check();
    await viet(page).click();
    await page.getByRole("radio", { name: "Lục bát" }).check();
    await viet(page).click();
    await page.waitForTimeout(300);
    await expect(the(page)).toHaveCount(0);
    await expect(loiNhan(page)).toBeVisible();
    expect(await soYeuCau(page)).toBe(1);
    // Sửa sang chuyện khác thì dùng tiếp bình thường.
    await page.getByRole("radio", { name: "Văn xuôi" }).check();
    await chuyen(page).fill("Anh hay pha trà mời cả phòng mỗi sáng thứ hai");
    await viet(page).click();
    await expect.poll(() => soYeuCau(page)).toBe(2);
    await gui(page, ...BA, XONG);
    await expect(the(page)).toHaveCount(3);
    await expect(loiNhan(page)).toHaveCount(0);
  });
});

test("chuyện có người mới mất thì chỉ bù câu ấm áp, dù chọn dí dỏm", async ({ page }) => {
  const giongDaLay: string[] = [];
  await page.route(
    (url) => url.pathname === "/api/cau-san",
    (route) => {
      giongDaLay.push(new URL(route.request().url()).searchParams.get("giong")!);
      const mau = ["di-dom", "am-ap", "di-dom", "am-ap", "di-dom"].map((giong, i) => ({
        id: `x${i}`,
        the: "van-xuoi",
        giong,
        chu: `{T} chúc ${giong} số${i}`,
      }));
      return route.fulfill({ json: { mau } });
    },
  );
  await page.goto("/");
  await page.getByRole("radio", { name: "Dí dỏm" }).check();
  await chuyen(page).fill("Bà ngoại mất năm ngoái, anh chở em về quê ngay trong đêm");
  await viet(page).click();
  // Chỉ có 2 câu ấm áp thì thà thiếu còn hơn thêm câu đùa.
  await expect(the(page)).toHaveCount(2);
  for (const c of await the(page).allInnerTexts()) expect(c).toContain("am-ap");
  expect(giongDaLay.at(-1)).toBe("am-ap");
  await expect(page.getByText(/tang|mất|giọng khác/)).toHaveCount(0);
});

test("AI từng báo nặng thì cả phiên chỉ đưa câu ấm áp, dù sửa chuyện, tải lại, đổi giọng hay chọn thơ", async ({ page }) => {
  const giongDaLay: string[] = [];
  page.on("request", (r) => {
    const { pathname, searchParams } = new URL(r.url());
    if (pathname === "/api/cau-san") giongDaLay.push(`${searchParams.get("the")} ${searchParams.get("giong")}`);
  });
  await moVaViet(page);
  await gui(page, { loai: "loi-nhan" });
  await expect(loiNhan(page)).toBeVisible();
  // Chỉ nhớ có hay không, không chép thêm chuyện ra chỗ nào.
  expect(await page.evaluate(() => sessionStorage.getItem("tung-bao-nang"))).toBe("true");
  await page.reload();
  giongDaLay.length = 0;
  await page.getByRole("radio", { name: "Dí dỏm" }).check();
  await page.getByRole("radio", { name: "Lục bát" }).check();
  await chuyen(page).fill(`${CHUYEN} nha`);
  await viet(page).click();
  await expect(the(page).first()).toBeVisible();
  expect([...new Set(giongDaLay)]).toEqual(["van-xuoi am-ap"]);
  await page.getByRole("radio", { name: "Văn xuôi" }).check();
  await viet(page).click();
  await expect.poll(() => soYeuCau(page)).toBe(1);
  expect((await may(page)).yeuCau[0].giong).toBe("am-ap");
});

test("vùng đọc lời nhắn có sẵn từ đầu cho trình đọc màn hình", async ({ page }) => {
  await mo(page, "/");
  const vung = page.locator('form [role="status"][tabindex="-1"]');
  // display: none thì trình đọc màn hình không theo dõi vùng này, lời nhắn hiện ra sẽ không được đọc.
  await expect(vung).not.toHaveCSS("display", "none");
  await chuyen(page).fill("Em không muốn sống nữa");
  await expect(vung.getByTestId("loi-nhan")).toBeVisible();
});

test("đang sửa chuyện trong lúc chờ thì thẻ đầu tiên không kéo con trỏ đi", async ({ page }) => {
  await moVaViet(page);
  await chuyen(page).press("End");
  await page.keyboard.type(" và");
  await gui(page, BA[0]);
  await expect(the(page)).toHaveCount(1);
  await expect(chuyen(page)).toBeFocused();
  await page.keyboard.type(" cười");
  await expect(chuyen(page)).toHaveValue(/ và cười$/);
});

test("bấm Enter trong ô tên thì vẫn được đưa tới kết quả", async ({ page }) => {
  await giaAi(page);
  await mo(page);
  await chuyen(page).fill(CHUYEN);
  await page.getByLabel("Tên người nhận").fill("Nam");
  await page.getByLabel("Tên người nhận").press("Enter");
  await expect.poll(() => soYeuCau(page)).toBe(1);
  await gui(page, BA[0]);
  await expect(page.getByRole("heading", { name: "Lời chúc cho bạn chọn" })).toBeFocused();
});

test.describe("mã mời trên địa chỉ", () => {
  const conMa = (page: Page) => expect(page).toHaveURL(new RegExp(`/\\?m=${MA}$`));
  test("chuyển tab, bấm lại tab đang mở, tải lại, mở thẳng trang chủ đều còn mã", async ({ page }) => {
    await mo(page);
    await conMa(page);
    await page.getByRole("link", { name: "Cẩm nang" }).click();
    await expect(page).toHaveURL("/cam-nang");
    await page.getByRole("link", { name: "Lời chúc" }).click();
    await conMa(page);
    await page.getByRole("link", { name: "Lời chúc" }).click();
    await page.waitForTimeout(500);
    await conMa(page);
    await page.reload();
    await conMa(page);
    await page.goto("/");
    await conMa(page);
  });
  test("mở địa chỉ đó ở trình duyệt chưa có dữ liệu thì AI dùng được, link mời mới thắng mã đã nhớ", async ({ page }) => {
    await moVaViet(page);
    expect((await may(page)).yeuCau[0].ma).toBe(MA);
    await mo(page, "/?m=ma-moi-hon");
    await viet(page).click();
    await expect.poll(async () => (await may(page)).yeuCau[0]?.ma).toBe("ma-moi-hon");
  });
});
