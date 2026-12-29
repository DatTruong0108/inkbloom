import { expect, test } from "./ho-tro";

const HEADER = {
  "content-security-policy": "frame-ancestors 'none'",
  "x-frame-options": "DENY",
  "x-content-type-options": "nosniff",
  "referrer-policy": "strict-origin-when-cross-origin",
  "x-robots-tag": "noindex, nofollow",
};

test("trang và ảnh thiệp đều có header bảo vệ, không lộ công nghệ", async ({ page }) => {
  const trang = await page.goto("/");
  const link = await page.getByRole("link", { name: "Xem thiệp chạy thử" }).getAttribute("href");
  const anh = await page.request.get(link!);
  for (const h of [trang!.headers(), anh.headers()]) {
    expect(h).toMatchObject(HEADER);
    expect(h["x-powered-by"]).toBeUndefined();
  }
  // Header chung không được làm mất cache dài hạn của ảnh.
  expect(anh.headers()["cache-control"]).toBe("public, max-age=31536000, immutable");
});

test("công cụ tìm kiếm không lập chỉ mục, nhưng Zalo vẫn đọc được trang", async ({ page }) => {
  await page.goto("/");
  await expect(page.locator('meta[name="robots"]')).toHaveAttribute("content", "noindex, nofollow");
  // Chặn bằng robots.txt thì Zalo có thể không lấy được ảnh xem trước (D-14).
  const robots = await page.request.get("/robots.txt");
  expect(robots.status()).toBe(404);
});

test("mã mời trong link không bị gửi sang trang khác", async ({ page, context }) => {
  let referer: string | undefined;
  await context.route("https://trang-khac.example/**", (route) => {
    referer = route.request().headers()["referer"];
    return route.fulfill({ contentType: "text/html", body: "<title>Trang khác</title>" });
  });
  await page.goto("/?m=ma-thu");
  await page.evaluate(() => {
    const a = document.createElement("a");
    a.href = "https://trang-khac.example/";
    document.body.append(a);
    a.click();
  });
  await page.waitForURL("https://trang-khac.example/");
  expect(referer ?? "").not.toContain("ma-thu");
});
