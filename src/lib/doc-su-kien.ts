// Đọc dòng NDJSON của POST /api/loi-chuc ở trình duyệt. Hợp đồng ở su-kien.ts.
import type { SuKien } from "./su-kien";

/** Trả từng sự kiện ngay khi trọn dòng. Dòng hỏng thì ném lỗi, nơi gọi coi như đứt giữa chừng. */
export async function* docSuKien(than: ReadableStream<Uint8Array>): AsyncGenerator<SuKien, void, undefined> {
  // Không dùng `for await` trên luồng, vì Safari cũ chưa có.
  const doc = than.getReader();
  const giaiMa = new TextDecoder();
  let con = "";
  try {
    for (;;) {
      const { done, value } = await doc.read();
      con += done ? giaiMa.decode() : giaiMa.decode(value, { stream: true });
      const dong = con.split("\n");
      con = done ? "" : dong.pop()!;
      for (const d of dong) if (d.trim()) yield JSON.parse(d) as SuKien;
      if (done) return;
    }
  } finally {
    await doc.cancel().catch((e: unknown) => e); // luồng đã đứt thì hủy cũng báo lỗi, không cần làm gì thêm
  }
}
