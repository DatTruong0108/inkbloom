// npm run check:fast            typecheck, lint, format, phần sàn của CONSTRAINTS.md
// npm run check:task            thêm unit test. Thêm tên để chỉ chạy file test đó: npm run check:task -- goi-ai
// npm run check:full            thêm độ phủ src/lib, build, dung lượng, tốc độ và e2e
import { spawn } from "node:child_process";
import { globSync, realpathSync } from "node:fs";

// Vitest nạp hai lần khi terminal mở bằng "d:" chữ thường, nên đưa về đường dẫn thật của ổ đĩa.
process.chdir(realpathSync.native("."));

const chay = (ten, file, ...thamSo) =>
  new Promise((xong) => {
    const batDau = Date.now();
    const p = spawn(process.execPath, [file, ...thamSo], { env: { FORCE_COLOR: "1", ...process.env } });
    let chu = "";
    p.stdout.on("data", (d) => (chu += d));
    p.stderr.on("data", (d) => (chu += d));
    p.on("close", (ma) => {
      const dat = ma === 0;
      console.log(`${dat ? "ĐẠT " : "HỎNG"} ${ten} (${((Date.now() - batDau) / 1000).toFixed(1)}s)`);
      if (!dat) console.log(chu);
      xong(dat);
    });
  });
const dungNeuHong = (ketQua) => ketQua.every(Boolean) || process.exit(1);

const [muc, ...ten] = process.argv.slice(2);
if (!["fast", "task", "full"].includes(muc)) {
  console.error("Dùng: node scripts/kiem.mjs fast|task|full");
  process.exit(1);
}

if (muc === "full" && ten.length) {
  console.error("check:full luôn chạy hết. Muốn chạy một file test thì dùng: npm run check:task -- <tên>");
  process.exit(1);
}

dungNeuHong(
  await Promise.all([
    chay("typecheck", "node_modules/typescript/bin/tsc", "--noEmit"),
    chay("lint", "node_modules/eslint/bin/eslint.js", "--max-warnings=0"),
    chay("format", "node_modules/prettier/bin/prettier.cjs", "--check", "."),
    chay("sàn", "scripts/kiem-san.mjs"),
  ]),
);
if (muc !== "fast") {
  // Tên không khớp file nào thì chạy hết, để không bao giờ báo đạt mà chưa kiểm gì.
  const file = ten.length ? globSync("src/**/*.test.{ts,tsx}").filter((f) => ten.some((t) => f.replaceAll("\\", "/").includes(t))) : [];
  if (ten.length && !file.length) console.log(`Không có file test tên “${ten.join(" ")}”, chạy mọi unit test.`);
  const phu = muc === "full" ? ["--coverage"] : [];
  dungNeuHong([await chay(["test", ...phu, ...file].join(" "), "node_modules/vitest/vitest.mjs", "run", ...phu, ...file)]);
}
if (muc === "full") {
  dungNeuHong([await chay("build", "node_modules/next/dist/bin/next", "build")]);
  dungNeuHong([await chay("dung lượng", "scripts/do-js.mjs"), await chay("cảnh ông đồ", "scripts/do-canh.mjs")]);
  // Đo tốc độ một mình, chạy chung với việc khác thì số bị xấu oan.
  dungNeuHong([await chay("tốc độ", "scripts/do-lighthouse.mjs")]);
  dungNeuHong([await chay("e2e", "scripts/e2e.mjs")]);
}
