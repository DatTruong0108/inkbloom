import { readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";
import type { Page } from "@playwright/test";
import { NGUOI_NHAN } from "../src/lib/xung-ho";
import { expect, kiemKhongCuonNgang, kiemTiepCan, test } from "./ho-tro";

const nguoi = (page: Page) => page.getByLabel("Người nhận", { exact: true });
const TAT_CA = [...new Set(NGUOI_NHAN.map((n) => n.nhom)), "ch"];

/** Sửa danh sách nhóm đã mở ngay trong HTML tải về, để test không phụ thuộc hôm nay chủ dự án đã duyệt nhóm nào. */
async function khoaNhom(page: Page, khoa: string[]) {
  await page.route("/", async (route) => {
    const r = await route.fetch();
    let html = await r.text();
    const cu = /(\\"nhomMo\\":)\[[^\]]*\]/;
    expect(html).toMatch(cu);
    html = html.replace(cu, `$1${JSON.stringify(TAT_CA.filter((n) => !khoa.includes(n))).replaceAll('"', '\\"')}`);
    for (const n of NGUOI_NHAN)
      html = html.replace(new RegExp(`(<option value="${n.id}")(?: disabled="")?([^>]*>)[^<]*`), (_, a: string, b: string) =>
        khoa.includes(n.nhom) ? `${a} disabled=""${b}${n.ten} (sắp có)` : `${a}${b}${n.ten}`,
      );
    await route.fulfill({ response: r, body: html });
  });
}
const nho = (page: Page) =>
  page.addInitScript(() => {
    if (sessionStorage.getItem("chuyen-dang-ke")) return;
    localStorage.setItem("lua-chon", JSON.stringify({ vung: "bac", nguoi: "bo-me", toi: "con", goi: "bố mẹ", giong: "xua", the: "van-xuoi" }));
    sessionStorage.setItem("chuyen-dang-ke", JSON.stringify({ ten: "Lan", chuyen: "Bố hay pha trà" }));
  });

test("nhóm chưa đủ câu hiện “sắp có” và không chọn được", async ({ page }) => {
  await khoaNhom(page, ["bm", "hh"]);
  await page.goto("/");
  const moc = (ten: string) => nguoi(page).getByRole("option", { name: ten, exact: true });
  await expect(moc("Ba má (sắp có)")).toBeDisabled();
  await expect(moc("Chị của ba (sắp có)")).toBeDisabled();
  await expect(moc("Ông bà")).toBeEnabled();
  await kiemKhongCuonNgang(page);
  await kiemTiepCan(page);
});

test("lựa chọn cũ trỏ vào nhóm đã khóa thì về người đầu tiên dùng được, giữ phần còn lại, không ghi đè", async ({ page }) => {
  await nho(page);
  await khoaNhom(page, ["bm"]);
  await page.goto("/");
  await expect(nguoi(page)).toHaveValue("sep");
  await expect(page.getByLabel("Gọi người nhận là")).toHaveValue("anh");
  await expect(page.getByRole("radio", { name: "Bắc" })).toBeChecked();
  await expect(page.getByRole("radio", { name: "Kiểu xưa" })).toBeChecked();
  await expect(page.getByLabel("Tên người nhận")).toHaveValue("");
  await expect(page.getByLabel("Kể một chuyện về người này")).toHaveValue("Bố hay pha trà");
  // Nhóm mở lại thì lựa chọn cũ trở về nguyên vẹn.
  await page.unroute("/");
  await khoaNhom(page, []);
  await page.reload();
  await expect(nguoi(page)).toHaveValue("bo-me");
  await expect(page.getByLabel("Tên người nhận")).toHaveValue("Lan");
});

test("đang tạm về người khác: đổi giọng không làm tên cũ hiện lại, ô tên vẫn gõ được", async ({ page }) => {
  await nho(page);
  await khoaNhom(page, ["bm"]);
  await page.goto("/");
  await expect(nguoi(page)).toHaveValue("sep");
  await page.getByRole("radio", { name: "Dí dỏm" }).check();
  await expect(page.getByLabel("Tên người nhận")).toHaveValue("");
  await page.reload();
  // HTML dựng sẵn cũng là “sep” và tên trống, nên chờ form hiện, tức là app đã nạp, rồi mới kiểm.
  await expect(page.getByLabel("Tên người nhận")).toBeVisible();
  await expect(nguoi(page)).toHaveValue("sep");
  await expect(page.getByLabel("Tên người nhận")).toHaveValue("");
});

test("đang tạm về người khác mà gõ tên thì giữ tên mới", async ({ page }) => {
  await nho(page);
  await khoaNhom(page, ["bm"]);
  await page.goto("/");
  await expect(nguoi(page)).toHaveValue("sep");
  // HTML dựng sẵn cũng là “sep”, mà form còn ẩn tới khi nạp xong. pressSequentially không chờ ô hiện, gõ lúc đó là mất chữ.
  await expect(page.getByLabel("Tên người nhận")).toBeVisible();
  await page.getByLabel("Tên người nhận").pressSequentially("Hoa");
  await expect(page.getByLabel("Tên người nhận")).toHaveValue("Hoa");
});

test("bản production không có bảng thử của dev", async ({ page }) => {
  await page.goto("/");
  await expect(page.getByText("Bảng thử")).toHaveCount(0);
  // File của bảng thử lọt vào bản build mà chưa được nạp thì vẫn là lộ.
  const file = readdirSync(".next/static", { recursive: true, encoding: "utf8" }).filter((f) => f.endsWith(".js"));
  expect(file.length).toBeGreaterThan(0);
  expect(file.filter((f) => /Bảng thử|chi=duyet/.test(readFileSync(join(".next/static", f), "utf8")))).toEqual([]);
  expect((await page.request.get("/api/cau-san?nhom=sep&the=van-xuoi&giong=am-ap&chi=duyet")).status()).toBe(400);
});

test("bản production không có trang xem thử hiệu ứng", async ({ page }) => {
  expect((await page.request.get("/xem-thu")).status()).toBe(404);
  // .next/dev là của npm run dev, .next/cache không được phục vụ.
  for (const thuMuc of [".next/server", ".next/static"])
    expect(readdirSync(thuMuc, { recursive: true, encoding: "utf8" }).filter((f) => f.includes("xem-thu"))).toEqual([]);
  expect(readFileSync(".next/server/app-paths-manifest.json", "utf8")).not.toContain("xem-thu");
});
