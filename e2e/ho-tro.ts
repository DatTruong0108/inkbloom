import AxeBuilder from "@axe-core/playwright";
import { expect, type Page, test as goc } from "@playwright/test";
import { maHoa } from "../src/lib/thiep";

export { expect };

export const LINK_THIEP_MAU = `/thiep/${maHoa({ v: 1, nen: "do", tieuDe: "Xuân lại lại", dong: ["Xuân đi xuân lại lại về", "Mong cho ai cũng có quê để về"], ky: "Thiệp chạy thử" })}/anh`;

/** Dùng thay cho test của Playwright. Mọi test đều chặn mạng ngoài, và hỏng nếu trang gọi ra ngoài hoặc có lỗi JavaScript. */
export const test = goc.extend<{ canhGac: void }>({
  canhGac: [
    async ({ context, page, baseURL }, dung) => {
      const loi: string[] = [];
      await context.route(
        (url) => /^(https?|wss?):$/.test(url.protocol) && url.origin !== baseURL,
        (route) => {
          loi.push(`gọi ra ngoài: ${new URL(route.request().url()).origin}`);
          return route.abort();
        },
      );
      page.on("pageerror", (e) => loi.push(`lỗi JavaScript: ${e.message}`));
      await dung();
      expect(loi).toEqual([]);
    },
    { auto: true },
  ],
});

/** Chạy mọi luật của axe, gồm cả nhóm khuyến nghị. Chỉ in luật và phần tử để dễ đọc. */
export async function kiemTiepCan(page: Page) {
  // Chữ đang hiện dần thì axe đo ra độ tương phản của lúc dở dang, nên chờ xong đã.
  await page.waitForFunction(() => !document.getAnimations().some((a) => a instanceof CSSTransition && a.playState === "running"));
  const { violations } = await new AxeBuilder({ page }).analyze();
  expect(violations.map((v) => `${v.id} (${v.impact}): ${v.nodes.map((n) => n.target.join(" ")).join(", ")}`)).toEqual([]);
}

/** Đo cả html và body, vì mỗi trình duyệt cuộn một chỗ. So với khung nhìn thật chứ không so với clientWidth. */
export async function kiemKhongCuonNgang(page: Page) {
  const rong = await page.evaluate(() => Math.max(document.documentElement.scrollWidth, document.body.scrollWidth));
  expect(rong).toBeLessThanOrEqual(page.viewportSize()!.width);
}
