import { renderToStaticMarkup } from "react-dom/server";
import { expect, test } from "vitest";
import LoiNhan from "./LoiNhan";

const html = renderToStaticMarkup(<LoiNhan />);

test("đúng từng chữ chủ dự án đã duyệt ngày 2026-12-30", () => {
  expect(html.replace(/<[^>]+>/g, "")).toBe(
    "Chuyện này nặng quá, mình thương bạn lắm. Khoan nói chuyện chúc Tết nha. Bạn gọi cho một người bạn tin nhất trước nha. Nếu đang bị đánh hay bị đe dọa, gọi 113, hoặc 117 về bạo lực gia đình. Trẻ em gọi 111. Cần cấp cứu thì gọi 115. Bạn không phải chịu chuyện này một mình đâu. Lúc này khó lắm, nhưng vẫn có người muốn nghe và giúp bạn. Đừng bao giờ đánh mất hy vọng vào cuộc sống này nhé!",
  );
});
test("bốn số đều bấm gọi được", () => {
  expect([...html.matchAll(/<a [^>]*href="tel:(\d+)"[^>]*>(\d+)<\/a>/g)].map((m) => [m[1], m[2]])).toEqual(["113", "117", "111", "115"].map((s) => [s, s]));
});
test("không màu đỏ, không hiệu ứng, không hình", () => {
  expect(html).not.toMatch(/text-do|bg-do|bg-dieu|bg-mai|animate-|transition|<svg|<img/);
});
