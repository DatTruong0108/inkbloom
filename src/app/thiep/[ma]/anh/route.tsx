// Vẽ thiệp 1080×1920 thành PNG thật ở địa chỉ https. Thêm ?tai=1 để trình duyệt tải về.
import { ImageResponse } from "next/og";
import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { giaiMa } from "@/lib/thiep";

const font = (bo: string, dam: 600 | 800) => readFile(join(process.cwd(), "assets/fonts", `phudu-${bo}-${dam}-normal.woff`));
let nho: Promise<{ name: string; data: Buffer; weight: 600 | 800 }[]> | undefined;
const taiFont = () =>
  (nho ??= Promise.all(
    (["vietnamese", "latin"] as const).flatMap((bo) =>
      ([600, 800] as const).map(async (weight) => ({ name: `Phudu-${bo}`, data: await font(bo, weight), weight })),
    ),
  ));

export async function GET(req: Request, { params }: { params: Promise<{ ma: string }> }) {
  const t = giaiMa((await params).ma);
  if (!t) return new Response("Thiệp không hợp lệ", { status: 400 });
  const dai = t.dong.join("").length;
  const co = t.dong.length === 1 ? (dai > 240 ? 46 : 54) : 50;
  const anh = new ImageResponse(
    <div
      style={{
        width: "100%",
        height: "100%",
        display: "flex",
        position: "relative",
        backgroundImage: "linear-gradient(#d3142a, #94081a)",
        fontFamily: "Phudu-vietnamese, Phudu-latin",
        color: "#ffe9b0",
      }}
    >
      <div style={{ position: "absolute", left: -110, top: 1480, width: 1300, height: 1300, borderRadius: 650, background: "#ffc629" }} />
      <div
        style={{
          position: "relative",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          width: "100%",
          padding: "420px 90px 0",
          textAlign: "center",
        }}
      >
        <div style={{ display: "flex", fontSize: 84, fontWeight: 800, color: "#ffc629", marginBottom: 60, textAlign: "center" }}>{t.tieuDe}</div>
        {t.dong.map((d, i) => (
          <div
            key={i}
            style={{ display: "flex", justifyContent: "center", fontSize: co, fontWeight: 600, lineHeight: 1.45, marginBottom: 14, textAlign: "center" }}
          >
            {d}
          </div>
        ))}
        <div style={{ display: "flex", fontSize: 42, fontWeight: 600, marginTop: 56, color: "#ffc629" }}>{t.ky}</div>
      </div>
    </div>,
    { width: 1080, height: 1920, fonts: await taiFont(), headers: { "Cache-Control": "public, max-age=31536000, immutable" } },
  );
  if (new URL(req.url).searchParams.get("tai") === "1") anh.headers.set("Content-Disposition", 'attachment; filename="thiep-tet.png"');
  return anh;
}
