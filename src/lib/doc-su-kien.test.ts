import { expect, test } from "vitest";
import { docSuKien } from "./doc-su-kien";
import type { SuKien } from "./su-kien";

const luong = (...manh: Uint8Array[]) =>
  new ReadableStream<Uint8Array>({
    start(c) {
      manh.forEach((m) => c.enqueue(m));
      c.close();
    },
  });
const het = async (l: ReadableStream<Uint8Array>) => {
  const ra: SuKien[] = [];
  for await (const s of docSuKien(l)) ra.push(s);
  return ra;
};
const CAC: SuKien[] = [
  { loai: "trang-thai", viec: "viet" },
  { loai: "ban", id: "ai-1", the: "van-xuoi", chu: "Chúc anh khỏe\nvui", nguon: "ai" },
  { loai: "xong", nguon: "ai" },
];
const chu = CAC.map((s) => JSON.stringify(s)).join("\n");

test("cắt ở bất kỳ byte nào, kể cả giữa chữ có dấu, vẫn đọc đủ", async () => {
  const byte = new TextEncoder().encode(chu + "\n");
  for (let i = 0; i <= byte.length; i++) expect(await het(luong(byte.slice(0, i), byte.slice(i)))).toEqual(CAC);
});
test("dòng cuối thiếu dấu xuống dòng vẫn được đọc", async () => {
  expect(await het(luong(new TextEncoder().encode(chu)))).toEqual(CAC);
});
test("dòng dở dang thì ném lỗi", async () => {
  await expect(het(luong(new TextEncoder().encode('{"loai":"ba')))).rejects.toThrow();
});
test("thôi đọc giữa chừng thì hủy luồng, để server ngừng viết", async () => {
  let daHuy = false;
  const l = new ReadableStream<Uint8Array>({
    pull: (c) => c.enqueue(new TextEncoder().encode(JSON.stringify(CAC[0]) + "\n")),
    cancel: () => void (daHuy = true),
  });
  for await (const s of docSuKien(l)) if (s) break;
  expect(daHuy).toBe(true);
});
