// Phần sàn của CONSTRAINTS.md: bắt cách đi tắt để kiểm cho qua, và key bị lộ.
// Chạy: node scripts/kiem-san.mjs [--so-voi <nhánh>]. Mặc định origin/main, không có thì main.
// Thoát 0: sạch. 1: có vi phạm. 2: không kiểm được, không bao giờ coi là đạt.
// Chỉ in luật, file và dòng. Không in nội dung dòng, vì dòng đó có thể chứa key.
import { execFileSync } from "node:child_process";
import { existsSync, readFileSync } from "node:fs";

const hong = (vi) => {
  console.error(`Không kiểm được phần sàn: ${vi}`);
  process.exit(2);
};
const git = (...thamSo) =>
  execFileSync("git", ["-c", "core.quotePath=false", ...thamSo], { encoding: "utf8", maxBuffer: 256 * 1024 * 1024, stdio: ["ignore", "pipe", "ignore"] });
const thu = (...thamSo) => {
  try {
    return git(...thamSo).trim();
  } catch {
    return null;
  }
};

const TEP_LUAT = "CONSTRAINTS.md";
const TEP_NAY = "scripts/kiem-san.mjs"; // chứa chính các mẫu cần bắt
const laCode = (f) => /\.(c|m)?(j|t)sx?$|\.css$/.test(f) && f !== TEP_NAY;
const laTest = (f) => /\.(test|spec)\.(c|m)?(j|t)sx?$/.test(f);

const TAT_KIEM = /@ts-ignore|@ts-nocheck|@ts-expect-error|eslint-disable|prettier-ignore|stylelint-disable|(istanbul|v8|c8) ignore|nosemgrep|gitleaks:allow/;
const DO_DANG = /[Nn]ot implemented|[Cc]hưa làm xong|\bTODO\b(?!\()|\bFIXME\b/;
const CATCH_RONG = /catch\s*(\([^)]*\))?\s*\{\s*\}|\.catch\(\s*\(\w*\)\s*=>\s*(\{\s*\}|undefined|null)\s*\)/;
const BO_TEST = /\.(skip|skipIf|runIf|only|todo|fixme)\b|\b(test|it)\.fails?\b|(^|\s)x(it|test|describe)\(/;
const KEY =
  /AIza[\w-]{30,}|\bAQ\.[\w-]{20,}|\bgh[pousr]_\w{20,}|\bgithub_pat_\w{20,}|\bsk-[\w-]{20,}|-----BEGIN [A-Z ]*PRIVATE KEY|\b(GEMINI_API_KEY|MA_MOI)=[^\s`"'<$]|(api_?key|secret|token|password)["']?\s*[:=]\s*["'][^"'\s]{16,}["']/i;

// Hướng của từng con số: "min" thì hạ là nới, "max" thì tăng là nới, không rõ thì đổi là báo.
const luatCua = (chu) => {
  const ra = new Map();
  for (const d of chu.split(/\r?\n/)) {
    const s = d.trim();
    const khoa = s.startsWith("|") ? s.split("|")[1].trim() : /^[-*] /.test(s) ? s.slice(2).split(":")[0].trim() : "";
    if (khoa && !/^:?-+:?$/.test(khoa)) ra.set(khoa, s);
  }
  return ra;
};
const so = (chu) => {
  const s = chu.replace(/`[^`]*`|\b(G1|D|R)-\d+|\d{4}-\d{2}-\d{2}/g, "").toLowerCase();
  return [...s.matchAll(/\d+(?:[.,]\d+)?/g)].map((m) => {
    const truoc = s.slice(0, m.index);
    const sau = s.slice(m.index + m[0].length, m.index + m[0].length + 40);
    const huong =
      /(tối thiểu|ít nhất|không dưới|từ|>=|≥)\s*$/.test(truoc) || /trở lên|không được giảm/.test(sau)
        ? "min"
        : /(tối đa|không quá|dưới|<=|≤)\s*$/.test(truoc) || /trở xuống|không được tăng/.test(sau)
          ? "max"
          : "";
    return { n: Number(m[0].replace(",", ".")), huong };
  });
};
// Số nằm trong cấu hình của từng cổng phải bằng số trong bảng, nếu không thì bảng chỉ để trưng.
const soTrongCauHinh = () => {
  const lay = (f, m) => Number(m.exec(readFileSync(f, "utf8"))?.[1]);
  const { collect, assert } = JSON.parse(readFileSync("lighthouserc.json", "utf8")).ci;
  if (!(collect.numberOfRuns >= 3)) bao("nới cổng", "lighthouserc.json: phải đo ít nhất 3 lần");
  // Mặc định của Lighthouse là mobile. Có settings là có thể đổi sang desktop hoặc bỏ giả lập mạng chậm.
  if (collect.settings) bao("nới cổng", "lighthouserc.json: không đặt collect.settings, phải đo bằng cấu hình mobile mặc định");
  const vitest = readFileSync("vitest.config.mts", "utf8");
  for (const dong of ['include: ["src/lib/**/*.{ts,tsx}"]', 'exclude: ["src/lib/**/*.test.{ts,tsx}"]'])
    if (!vitest.includes(dong)) bao("nới cổng", `vitest.config.mts: độ phủ phải có ${dong}`);
  const lh = (ten, khoa, chia = 1) => {
    const [muc, luat] = assert.assertions[ten] ?? [];
    if (muc !== "error" || luat?.aggregationMethod !== "median") bao("nới cổng", `lighthouserc.json: ${ten} phải là error và lấy median`);
    return ["lighthouserc.json", (luat?.[khoa] ?? NaN) / chia];
  };
  const phu = (ten) => ["vitest.config.mts", lay("vitest.config.mts", new RegExp(`\\b${ten}: ([\\d.]+)\\s*[,}]`))];
  return [
    ["JavaScript lần đầu", "scripts/do-js.mjs", lay("scripts/do-js.mjs", /TOI_DA_KB = ([\d.]+);/)],
    ["Cảnh ông đồ", "scripts/do-canh.mjs", lay("scripts/do-canh.mjs", /TOI_DA_KB = ([\d.]+);/)],
    ["Lighthouse Performance", ...lh("categories:performance", "minScore", 0.01)],
    ["Lighthouse Accessibility", ...lh("categories:accessibility", "minScore", 0.01)],
    ["Lighthouse Best Practices", ...lh("categories:best-practices", "minScore", 0.01)],
    ["LCP", ...lh("largest-contentful-paint", "maxNumericValue", 1000)],
    ["CLS", ...lh("cumulative-layout-shift", "maxNumericValue")],
    ["TBT", ...lh("total-blocking-time", "maxNumericValue")],
    ...["lines", "branches", "functions", "statements"].map((t) => ["Độ phủ `src/lib`", ...phu(t)]),
  ];
};
const biNoi = (cu, moi) =>
  ["min", "max", ""].some((h) => {
    const b = so(moi).filter((x) => x.huong === h);
    return so(cu)
      .filter((x) => x.huong === h)
      .some((x, i) => !b[i] || (h === "min" ? b[i].n < x.n : h === "max" ? b[i].n > x.n : b[i].n !== x.n));
  });

const loi = [];
const bao = (luat, noi) => loi.push(`  [${luat}] ${noi}`);
const xetDong = (file, dong, chu) => {
  const noi = `${file}:${dong}`;
  if (KEY.test(chu) && file !== TEP_NAY) bao("có thể lộ key", noi);
  if (file === TEP_LUAT && /^\|\s*N\d+\s*\|/.test(chu)) bao("ngoại lệ mới", noi);
  if (!laCode(file)) return;
  if (TAT_KIEM.test(chu)) bao("tắt công cụ kiểm", noi);
  if (DO_DANG.test(chu)) bao("việc bỏ dở", noi);
  if (CATCH_RONG.test(chu)) bao("nuốt lỗi", noi);
  if (laTest(file) && BO_TEST.test(chu)) bao("bỏ qua test", noi);
};
const xetTen = (file) => /(^|\/)\.env(?!\.example$)/.test(file) && bao("file chứa key", file);

try {
  const goc = thu("rev-parse", "--show-toplevel");
  if (!goc) hong("không ở trong repo git");
  process.chdir(goc);
  const i = process.argv.indexOf("--so-voi");
  const nhanh = i > -1 ? process.argv[i + 1] : ["origin/main", "main"].find((n) => thu("rev-parse", "--verify", "--quiet", `${n}^{commit}`));
  const moc = nhanh && thu("merge-base", nhanh, "HEAD");
  if (!moc) hong("không tìm được điểm chung với main. Trên CI phải tải đủ lịch sử git");

  // Dòng thêm vào: đã commit trên nhánh, đã stage và chưa stage.
  let file = "";
  let dong = 0;
  let trongDau = false;
  for (const l of git("diff", "--unified=0", "--no-color", "--no-ext-diff", "--src-prefix=a/", "--dst-prefix=b/", moc, "--").split("\n")) {
    if (l.startsWith("diff --git ")) trongDau = true;
    else if (l.startsWith("@@")) {
      trongDau = false;
      dong = Number(/\+(\d+)/.exec(l)[1]);
    } else if (trongDau && l.startsWith("+++ ")) file = l.slice(4).replace(/^b\//, "").replace(/\t$/, "");
    else if (!trongDau && l.startsWith("+")) xetDong(file, dong++, l.slice(1));
  }
  // File mới chưa track: git diff không thấy.
  for (const f of git("ls-files", "--others", "--exclude-standard", "-z").split("\0").filter(Boolean)) {
    xetTen(f);
    const chu = readFileSync(f, "utf8");
    if (!chu.includes("\0")) chu.split(/\r?\n/).forEach((d, k) => xetDong(f, k + 1, d));
  }

  // Test bị xóa hoặc bớt. Đếm theo file, nên xuống dòng lại không bị báo nhầm.
  const dem = (chu) => [/\bexpect(\.soft)?\(/g, /\b(test|it)(\.each)?\(/g].map((m) => (chu.match(m) ?? []).length);
  const doi = git("diff", "--name-status", "-M", "-z", moc, "--").split("\0");
  for (let k = 0; k < doi.length - 1;) {
    const kieu = doi[k++];
    const cu = doi[k++];
    const moi = /^[RC]/.test(kieu) ? doi[k++] : cu;
    if (kieu !== "D") xetTen(moi);
    if (kieu.startsWith("A") || !laTest(cu)) continue;
    if (kieu === "D" || !laTest(moi)) bao("xóa file test", cu);
    else {
      const [a, b] = [dem(git("show", `${moc}:${cu}`)), dem(readFileSync(moi, "utf8"))];
      if (b[0] < a[0] || b[1] < a[1]) bao("bớt test hoặc bớt expect", moi);
    }
  }

  // Cấu hình của các cổng lệch với bảng.
  if (!existsSync(TEP_LUAT)) hong(`thiếu ${TEP_LUAT}`);
  const bang = luatCua(readFileSync(TEP_LUAT, "utf8"));
  for (const [ten, file, n] of soTrongCauHinh()) {
    const can = so(bang.get(ten)?.split("|")[2] ?? "")[0]?.n;
    if (!(Math.abs(n - can) < 1e-9)) bao("lệch ngưỡng", `${file}: ${ten} là ${n}, ${TEP_LUAT} ghi ${can ?? "không có"}`);
  }

  // CONSTRAINTS.md bị nới so với main.
  if (git("ls-tree", "--name-only", moc, "--", TEP_LUAT).trim()) {
    const moi = bang;
    for (const [khoa, chu] of luatCua(git("show", `${moc}:${TEP_LUAT}`))) {
      if (/^N\d+$/.test(khoa)) continue; // bỏ ngoại lệ là siết lại
      if (!moi.has(khoa)) bao("xóa hoặc đổi tên luật", `${TEP_LUAT}: ${khoa}`);
      else if (biNoi(chu, moi.get(khoa))) bao("nới ngưỡng", `${TEP_LUAT}: ${khoa}`);
    }
  }
} catch (e) {
  hong(e.message.split("\n")[0]);
}

if (loi.length) {
  console.error(`Phần sàn có ${loi.length} vi phạm:\n${loi.join("\n")}\nSửa code, không nới luật. Cần ngoại lệ thì hỏi chủ dự án, xem CONSTRAINTS.md.`);
  process.exit(1);
}
console.log("Phần sàn sạch.");
