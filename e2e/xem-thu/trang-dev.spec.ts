import { expect, test } from "../ho-tro";

// Next chỉ kiểm các lỗi này khi chạy dev, nên test trên bản build không bao giờ thấy.
for (const duongDan of ["/", "/cam-nang"])
  test(`${duongDan} mở ở dev không hiện bảng lỗi của Next`, async ({ page, context, baseURL }) => {
    // Đang chặn mạng thì Playwright tắt cache, mà tắt cache thì Next bỏ qua bước kiểm. Nên bỏ chặn và chỉ theo dõi.
    await context.unrouteAll();
    const loi: string[] = [];
    page.on("request", (r) => {
      const { protocol, origin } = new URL(r.url());
      if (protocol.startsWith("http") && origin !== baseURL) loi.push(`gọi ra ngoài: ${origin}`);
    });
    page.on("console", (m) => {
      if (m.type() === "error") loi.push(m.text());
    });
    await page.goto(duongDan);
    // Next kiểm xong sau khi trang đã hiện, nên phải nán lại một chút.
    await page.waitForTimeout(3000);
    expect(loi).toEqual([]);
  });
