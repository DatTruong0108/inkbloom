// npm run do:js      JavaScript trình duyệt phải tải khi mở từng trang, sau gzip, không tính file nomodule.
// Đọc thẳng bản build trong .next, nên phải build trước. Ngưỡng nằm trong CONSTRAINTS.md.
import { readFileSync } from "node:fs";
import { gzipSync } from "node:zlib";

const TOI_DA_KB = 175;
const TRANG = { "/": "index", "/cam-nang": "cam-nang" };

let hong = false;
for (const [duongDan, ten] of Object.entries(TRANG)) {
  const html = readFileSync(`.next/server/app/${ten}.html`, "utf8");
  // Tính cả thẻ script lẫn file được tải trước, mỗi file một lần.
  const the = [...html.matchAll(/<(?:script|link)\b[^>]*?(?:src|href)="\/_next\/([^"?]+\.js)[^"]*"[^>]*>/g)].filter(([t]) => !/\bnomodule\b/i.test(t));
  const file = [...new Set(the.map((m) => m[1]))];
  // Không thấy file nào nghĩa là cách đọc đã sai, không phải trang nhẹ.
  if (!file.length) throw new Error(`Không tìm thấy JavaScript trong trang ${duongDan}`);
  const co = file.map((f) => gzipSync(readFileSync(`.next/${f}`)).length);
  const kb = co.reduce((a, b) => a + b, 0) / 1024;
  const dat = kb <= TOI_DA_KB;
  hong ||= !dat;
  console.log(`${dat ? "ĐẠT " : "HỎNG"} ${duongDan}: ${kb.toFixed(1)} KB JavaScript, ${file.length} file, tối đa ${TOI_DA_KB} KB`);
}
process.exit(hong ? 1 : 0);
