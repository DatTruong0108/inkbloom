// Chạy: npm run kiem-tra-key. Xem key dùng được model nào và thử một lượt trả JSON.
import { GoogleGenAI } from "@google/genai";

const key = process.env.GEMINI_API_KEY;
if (!key) {
  console.error("Chưa có GEMINI_API_KEY trong .env.local");
  process.exit(1);
}
const ai = new GoogleGenAI({ apiKey: key });
const ds = [];
for await (const m of await ai.models.list()) if (/flash/.test(m.name ?? "")) ds.push(m.name.replace("models/", ""));
console.log("Model Flash key này thấy được:\n" + ds.map((d) => "  " + d).join("\n"));

for (const model of [process.env.GEMINI_MODEL, process.env.GEMINI_MODEL_DU_PHONG].filter(Boolean)) {
  const t = Date.now();
  try {
    const r = await ai.models.generateContent({
      model,
      contents: "Viết 2 lời chúc Tết ngắn cho cô Ba, xưng con, giọng miền Nam.",
      config: {
        responseMimeType: "application/json",
        responseJsonSchema: { type: "object", properties: { ban: { type: "array", items: { type: "string" } } }, required: ["ban"] },
      },
    });
    console.log(`\n${model}: chạy được, ${Date.now() - t} ms\n`, JSON.parse(r.text).ban);
  } catch (e) {
    console.log(`\n${model}: lỗi. ${e.message}`);
  }
}
