// npm run do:canh    dung lượng cảnh ông đồ sau gzip: hình SVG, nhịp chuyển động và code đi kèm.
// Chỉ bỏ kiểu và chú thích, chưa rút gọn tên biến, nên số thật khi lên production nhỏ hơn. Ngưỡng nằm trong CONSTRAINTS.md.
import { readdirSync, readFileSync } from "node:fs";
import { gzipSync } from "node:zlib";
import ts from "typescript";

const TOI_DA_KB = 12;
const THU_MUC = "src/app/features/cho/";

// Lấy mọi file của cảnh theo tên, để tách thêm file thì vẫn bị tính.
const file = readdirSync(THU_MUC).filter((f) => /^(ong-?do|canh-?cho)/i.test(f) && !f.includes(".test."));
if (!file.includes("OngDo.tsx")) throw new Error(`Không tìm thấy OngDo.tsx trong ${THU_MUC}`);
const compilerOptions = { jsx: ts.JsxEmit.ReactJSX, target: ts.ScriptTarget.ES2022, module: ts.ModuleKind.ESNext, removeComments: true };
const chu = file.map((f) => {
  const goc = readFileSync(THU_MUC + f, "utf8");
  return /\.tsx?$/.test(f) ? ts.transpileModule(goc, { fileName: f, compilerOptions }).outputText : goc;
});
const kb = gzipSync(chu.join("\n")).length / 1024;
const dat = kb <= TOI_DA_KB;
console.log(`${dat ? "ĐẠT " : "HỎNG"} cảnh ông đồ: ${kb.toFixed(1)} KB nén, ${file.join(", ")}, tối đa ${TOI_DA_KB} KB`);
process.exit(dat ? 0 : 1);
