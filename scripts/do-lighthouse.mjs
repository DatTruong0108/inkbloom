// npm run do:lighthouse     Lighthouse mobile, đo 3 lần, chấm theo trung vị. Phải build trước.
// Ngưỡng nằm trong lighthouserc.json. LHCI quyết định đạt hay hỏng, file này chỉ in thêm số đo.
import { spawnSync } from "node:child_process";
import { once } from "node:events";
import { readdirSync, readFileSync, realpathSync, rmSync } from "node:fs";
import { connect } from "node:net";

process.chdir(realpathSync.native("."));
const THU_MUC = "bao-cao-lighthouse";
const { collect, assert } = JSON.parse(readFileSync("lighthouserc.json", "utf8")).ci;

// Cổng đang bận thì LHCI đo nhầm máy chủ khác mà vẫn báo đạt.
const { hostname, port } = new URL(collect.url[0]);
const thu = connect({ host: hostname, port: Number(port) });
const ban = await once(thu, "connect").then(
  () => true,
  () => false,
);
thu.destroy();
if (ban) {
  console.error(`Cổng ${port} đang có chương trình khác dùng. Tắt nó rồi đo lại.`);
  process.exit(1);
}

rmSync(THU_MUC, { recursive: true, force: true }); // không in nhầm số của lần trước
const { status } = spawnSync(process.execPath, ["node_modules/@lhci/cli/src/cli.js", "autorun"], {
  stdio: "inherit",
  env: { ...process.env, GEMINI_API_KEY: "", MA_MOI: "" },
});

const nguong = assert.assertions;
const theoTrang = Object.groupBy(
  readdirSync(THU_MUC)
    .filter((f) => f.endsWith(".report.json"))
    .map((f) => JSON.parse(readFileSync(`${THU_MUC}/${f}`, "utf8"))),
  (r) => new URL(r.requestedUrl).pathname,
);
for (const [trang, lan] of Object.entries(theoTrang)) {
  console.log(`\nTrang ${trang}, ${lan.length} lần đo:`);
  console.table(
    Object.fromEntries(
      Object.entries(nguong).map(([ten, [, luat]]) => {
        const so = lan.map((r) => (ten.startsWith("categories:") ? r.categories[ten.slice(11)].score * 100 : r.audits[ten].numericValue)).sort((a, b) => a - b);
        const tron = (n) => Number(n.toFixed(n < 1 ? 3 : 0));
        const gioiHan = luat.minScore ? `từ ${luat.minScore * 100}` : `tối đa ${luat.maxNumericValue}`;
        return [ten.replace("categories:", ""), { "trung vị": tron(so[so.length >> 1]), ngưỡng: gioiHan, "các lần": so.map(tron).join(" / ") }];
      }),
    ),
  );
}
process.exit(status ?? 1);
