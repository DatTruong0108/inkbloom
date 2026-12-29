// Chạy: npm run kiem-tra-key. Xem key dùng được model nào và thử một lượt trả JSON.
// Tốn 1 lượt cho mỗi model trong GEMINI_MODEL_NHANH và GEMINI_MODEL_MANH.
import { GoogleGenAI } from "@google/genai";

const key = process.env.GEMINI_API_KEY;
if (!key) {
  console.error("Chưa có GEMINI_API_KEY trong .env.local");
  process.exit(1);
}
const ai = new GoogleGenAI({ apiKey: key });
const ds = [];
try {
  const cac = await ai.models.list({ config: { abortSignal: AbortSignal.timeout(15_000) } });
  for await (const m of cac) if (m.supportedActions?.includes("generateContent")) ds.push(m.name.replace("models/", ""));
} catch (e) {
  console.error(`Không lấy được danh sách model (chờ tối đa 15 giây), chưa thử model nào. ${e.message}`);
  process.exit(1);
}
console.log("Model viết chữ key này thấy được:\n" + ds.map((d) => "  " + d).join("\n"));

const danhSach = (chu = "") =>
  chu
    .split(",")
    .map((m) => m.trim())
    .filter(Boolean);
const manh = danhSach(process.env.GEMINI_MODEL_MANH);
const canThu = new Set([...danhSach(process.env.GEMINI_MODEL_NHANH), ...manh]);
if (!canThu.size) {
  console.error("Chưa có GEMINI_MODEL_NHANH hoặc GEMINI_MODEL_MANH trong .env.local. Xem env.example");
  process.exit(1);
}
const HAN = 40_000; // bằng thời hạn của thơ, chậm hơn thì app cũng không chờ
console.log(`\nĐang thử ${canThu.size} model cùng lúc, chờ tối đa ${HAN / 1000} giây...`);
const hong = [];
const thu = async (model) => {
  const t = Date.now();
  const han = AbortSignal.timeout(HAN);
  try {
    const r = await ai.models.generateContent({
      model,
      contents: "Viết 2 lời chúc Tết ngắn cho cô Ba, xưng con, giọng miền Nam.",
      config: {
        abortSignal: han,
        automaticContinuation: false, // không thì SDK có thể tự gửi thêm request, tốn thêm lượt
        responseMimeType: "application/json",
        // Giống goi-ai.ts: nhóm mạnh suy nghĩ ở mức thấp.
        ...(manh.includes(model) && { thinkingConfig: { thinkingLevel: "LOW" } }),
        responseJsonSchema: { type: "object", properties: { ban: { type: "array", items: { type: "string" } } }, required: ["ban"] },
      },
    });
    console.log(`\n${model}: chạy được, ${Date.now() - t} ms\n`, JSON.parse(r.text).ban);
  } catch (e) {
    hong.push(model);
    console.log(`\n${model}: ${han.aborted ? `quá ${HAN / 1000} giây chưa trả lời xong` : `lỗi. ${e.message}`}`);
  }
};
await Promise.all([...canThu].map(thu));
const khongThay = [...canThu].filter((m) => !ds.includes(m));
if (khongThay.length) console.log(`\nKhông có trong danh sách của key này: ${khongThay.join(", ")}`);
console.log(`\n${canThu.size - hong.length}/${canThu.size} model chạy được.${hong.length ? ` Hỏng: ${hong.join(", ")}` : ""}`);
