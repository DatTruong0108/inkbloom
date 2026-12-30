// Đo tỷ lệ thơ đạt luật (G1-16). GỌI GEMINI THẬT, mỗi lần chạy tốn tới 30 lượt. Cách dùng: docs/RUNBOOK.md
//   npm run thu-tho                                      cách a và d, lục bát, 5 chuyện
//   npm run thu-tho -- --cach a --lan 2                  chạy cách khác, bớt chuyện
//   npm run thu-tho -- --model gemini-3.8-flash          model mạnh: cách d, 3 chuyện, tối đa 9 lượt
//   npm run thu-tho -- --cham do-tho/<thư mục>           tính điểm từ cham.md, không gọi AI
import { spawn } from "node:child_process";
import { realpathSync } from "node:fs";
import { parseArgs } from "node:util";
import { chamTho } from "./cham-tho.mjs";

const dung = (vi) => {
  console.error(`${vi}\nXem cách dùng ở docs/RUNBOOK.md`);
  process.exit(1);
};
const docThamSo = () => {
  try {
    const chu = { type: "string" };
    return parseArgs({ options: { cach: chu, the: { ...chu, default: "luc-bat" }, lan: chu, model: { ...chu, default: "gemini-3.5-flash-lite" }, cham: chu } })
      .values;
  } catch (e) {
    return dung(e.message);
  }
};
const thamSo = docThamSo();
if (thamSo.cham !== undefined) {
  try {
    console.log(chamTho(thamSo.cham));
  } catch (e) {
    dung(e.message);
  }
  process.exit(0);
}

if (process.env.CI) dung("Lệnh này gọi Gemini thật, không chạy trong CI.");
const { the, model } = thamSo;
const manh = !model.includes("lite");
const cach = (thamSo.cach ?? (manh ? "d" : "a,d")).split(",");
const lan = thamSo.lan ?? (manh ? "3" : "5");
const CACH = ["a", "c", "d", "d-cao"];
if (!cach.every((c) => CACH.includes(c)) || new Set(cach).size !== cach.length)
  dung(`--cach phải là ${CACH.join(", ")}, nhiều cách thì cách nhau bằng dấu phẩy`);
if (!["luc-bat", "tu-tuyet"].includes(the)) dung("--the phải là luc-bat hoặc tu-tuyet");
if (the === "tu-tuyet" && cach.some((c) => c.startsWith("d"))) dung("Cách d mới có cho lục bát. Tứ tuyệt chỉ chạy được cách a và c");
if (manh && cach.includes("d-cao")) dung("Model mạnh luôn suy nghĩ ở mức thấp (D-43), nên d-cao giống hệt d");
if (!/^[1-5]$/.test(lan) || (manh && Number(lan) > 3)) dung(`--lan phải từ 1 đến ${manh ? "3 với model mạnh" : "5"}`);
if (!/^[\w.-]+$/.test(model)) dung("--model không hợp lệ");
if (!process.env.GEMINI_API_KEY?.trim()) dung("Chưa có GEMINI_API_KEY trong .env.local");

// Vitest nạp hai lần khi terminal mở bằng "d:" chữ thường, nên đưa về đường dẫn thật của ổ đĩa.
process.chdir(realpathSync.native("."));
const THU_THO = JSON.stringify({ cach, the: [the], lan: Number(lan), model });
spawn(process.execPath, ["node_modules/vitest/vitest.mjs", "run", "--config", "vitest.thu.config.mts"], {
  stdio: "inherit",
  env: { ...process.env, THU_THO },
}).on("close", (ma) => process.exit(ma ?? 1));
