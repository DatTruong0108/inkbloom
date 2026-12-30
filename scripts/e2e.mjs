// npm run e2e                               mọi trình duyệt và cỡ màn hình
// npm run e2e -- khung                      chỉ file test có tên đó
// npm run e2e -- --project=chromium-360     chỉ một cỡ
// npm run e2e -- --project=xem-thu          trang xem thử hiệu ứng, chạy trên next dev. Tắt npm run dev trước
// Trên Windows, WebKit chạy trong WSL, vì Smart App Control chặn DLL chưa ký của nó. Cài một lần:
//   wsl -u root -- npx -y playwright@<phiên bản trong package.json> install-deps webkit
import { spawn } from "node:child_process";
import { randomUUID } from "node:crypto";
import { globSync, readFileSync, realpathSync } from "node:fs";

process.chdir(realpathSync.native("."));
const thamSo = process.argv.slice(2);
const duAn = thamSo.flatMap((t, i) => (t.startsWith("--project=") ? [t.slice(10)] : t === "--project" ? [thamSo[i + 1] ?? ""] : []));

// Chỉ mở máy chủ cần dùng: dev cho e2e/xem-thu, bản build cho phần còn lại. Không chắc thì mở cả hai.
const tenFile = thamSo.filter((t, i) => !t.startsWith("-") && thamSo[i - 1] !== "--project");
const tuyChonKhac = thamSo.some((t) => t.startsWith("-") && !t.startsWith("--project"));
const duocChon = globSync("e2e/**/*.spec.ts")
  .map((f) => f.replaceAll("\\", "/"))
  .filter((f) => !tenFile.length || tuyChonKhac || tenFile.some((t) => new RegExp(t.replace(/(:\d+)+$/, ""), "i").test(f)));
const canDev = duocChon.some((f) => f.startsWith("e2e/xem-thu/")) && (!duAn.length || duAn.some((d) => /^(xem|\*)/.test(d)));
const canBuild = duocChon.some((f) => !f.startsWith("e2e/xem-thu/")) && (!duAn.length || duAn.some((d) => !d.startsWith("xem")));
const mayChu = canDev === canBuild ? "" : canDev ? "dev" : "build";

const canWsl = process.platform === "win32" && mayChu !== "dev" && (!duAn.length || duAn.some((d) => !/^(chromium|xem)/.test(d)));

/** Mở máy chủ WebKit trong WSL. Đóng stdin là máy chủ tự tắt, kể cả khi tiến trình này bị ngắt giữa chừng. */
async function moWebkit() {
  const { version } = JSON.parse(readFileSync("node_modules/playwright-core/package.json", "utf8"));
  const nguon = realpathSync
    .native("node_modules/playwright-core")
    .replace(/^(\w):/, (_, o) => `/mnt/${o.toLowerCase()}`)
    .replaceAll("\\", "/");
  const lenh = `set -e
export PATH=/usr/local/bin:/usr/bin:/bin
D="$HOME/.cache/inkbloom-webkit/${version}"
if [ ! -f "$D/xong" ]; then
  rm -rf "$D" && mkdir -p "$D" && cp -r "${nguon}" "$D/playwright-core"
  node "$D/playwright-core/cli.js" install webkit >&2
  touch "$D/xong"
fi
node "$D/playwright-core/cli.js" run-server --host 127.0.0.1 --port 0 --path /${randomUUID()} &
cat > /dev/null
kill $!`;
  const p = spawn("wsl.exe", ["--exec", "bash", "-c", lenh], { stdio: ["pipe", "pipe", "pipe"] });
  let chu = "";
  const diaChi = await new Promise((xong, hong) => {
    const doc = (d) => {
      chu += d.toString().replaceAll("\0", "");
      const m = /Listening on (ws:\/\/\S+)/.exec(chu);
      if (m) xong(m[1]);
    };
    p.stdout.on("data", doc);
    p.stderr.on("data", doc);
    p.on("error", hong);
    p.on("close", () => hong(new Error(`Không mở được WebKit trong WSL.\n${chu}`)));
  });
  return { diaChi, dong: () => p.stdin.end() };
}

let webkit;
try {
  webkit = canWsl ? await moWebkit() : undefined;
} catch (e) {
  // Không bỏ qua WebKit trong im lặng: thiếu trình duyệt thì coi là chưa kiểm được.
  console.error(`${e.message}\nXem cách cài ở đầu scripts/e2e.mjs, hoặc chỉ chạy Chromium: npm run e2e -- --project=chromium*`);
  process.exit(1);
}
const chay = spawn(process.execPath, ["node_modules/@playwright/test/cli.js", "test", ...thamSo], {
  stdio: "inherit",
  env: { ...process.env, E2E_MAY_CHU: mayChu, ...(webkit && { WEBKIT_WS: webkit.diaChi }) },
});
chay.on("close", (ma) => {
  webkit?.dong();
  process.exitCode = ma ?? 1;
});
