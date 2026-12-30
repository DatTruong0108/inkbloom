import { type RefObject, useEffect, useRef } from "react";
import { type KieuCau, type MauCau, chonBa, ghiChuThieu } from "@/lib/chon-cau-san";
import { thayTen } from "@/lib/ten-nguoi";
import { type XungHo, dien } from "@/lib/xung-ho";
import KhungCho from "../cho/KhungCho";
import TheLoiChuc from "./TheLoiChuc";
import type { Ban } from "./use-loi-chuc";

type Props = {
  /** Chuyện nặng thì không vẽ gì. Vẫn giữ component, để lúc hiện lại không giật con trỏ khỏi ô đang gõ. */
  giau: boolean;
  /** Người dùng đã quay lại biểu mẫu sau khi bấm. */
  dangSua: RefObject<boolean>;
  /** Bản nhận từ API trong lần bấm này. */
  ban: Ban[];
  lan: number;
  dangViet: boolean;
  cham: boolean;
  layCauSan: () => void;
  /** Câu lấy sẵn ở trình duyệt. Có bản từ API thì chỉ bù cho đủ 3. */
  san: { mau: MauCau[] | null; soLanHien: number; dangCho: boolean; hong: boolean };
  kieu: KieuCau;
  xungHo: XungHo;
  ten: string;
  /** Xưng hô lúc nhờ AI viết. Chữ AI không tự đổi theo khi người dùng sửa sau đó. */
  xungHoLucViet: XungHo;
};

export default function KetQua({ giau, dangSua, ban, lan, dangViet, cham, layCauSan, san, kieu, xungHo, ten, xungHoLucViet }: Props) {
  const tua = useRef<HTMLHeadingElement>(null);
  const khungCho = useRef<HTMLDivElement>(null);
  const daDua = useRef("");

  const daDoiXungHo = (["vung", "toi", "goi"] as const).some((k) => xungHo[k] !== xungHoLucViet[k]);
  // Câu viết sẵn còn mã {t} {g} nên luôn theo xưng hô đang chọn. Chữ AI chỉ còn {ten}.
  const nhan = ban.map(({ id, nguon, chu }) => {
    const laAi = nguon === "ai";
    return { id, laAi, chu: laAi ? thayTen(chu, ten, xungHoLucViet) : dien(chu, xungHo) };
  });
  const bu =
    san.mau &&
    chonBa(
      san.mau,
      xungHo,
      nhan.map((b) => b.chu),
    );
  const the = [...nhan, ...(bu ?? []).map((c) => ({ id: c.id, laAi: false, chu: dien(c.chu, xungHo) }))];
  const coAi = nhan.some((b) => b.laAi);
  const ghiChu = !nhan.length && bu && bu.length > 0 && ghiChuThieu(bu, kieu);

  // Mỗi lần bấm chỉ đưa người dùng tới kết quả một lần, lúc thẻ đầu tiên hiện ra. Thẻ sau không kéo họ về lại đầu.
  // Next giữ trang khi chuyển tab và chạy lại effect lúc quay về, nên phải nhớ lần đã đưa tới.
  const dot = nhan.length ? `ai-${lan}` : san.mau ? `san-${san.soLanHien}` : "";
  useEffect(() => {
    const dangGo = dangSua.current && document.activeElement?.matches("input:not([type=radio]), textarea");
    if (dot && dot !== daDua.current && !dangGo) tua.current?.focus();
    daDua.current = dot; // về rỗng cũng phải ghi, vì đổi giọng thì số lần hiện đếm lại từ đầu
  }, [dot, dangSua]);

  const choBanDau = dangViet && !nhan.length;
  useEffect(() => {
    if (choBanDau) khungCho.current?.scrollIntoView({ block: "nearest" });
  }, [choBanDau]);

  if (giau) return null;
  return (
    <>
      {/* Giữ chỗ sẵn khi đang chờ, để cảnh hiện ra không đẩy trang. */}
      <div ref={khungCho} className={`mx-auto max-w-2xl scroll-my-24 px-5 ${choBanDau ? "min-h-56" : ""}`}>
        <KhungCho dangCho={choBanDau} chu="Ông đồ đang mài mực" />
      </div>
      <p role="status" className="mx-auto max-w-2xl px-5 font-bold not-empty:pb-6">
        {!nhan.length && san.dangCho && "Đang lấy lời chúc…"}
        {!nhan.length && san.hong && "Chưa lấy được lời chúc. Bạn xem lại mạng rồi bấm lần nữa nha."}
        {!nhan.length && bu?.length === 0 && "Chưa có câu viết sẵn cho người này. Bạn chọn người khác giúp mình nha."}
      </p>
      {the.length > 0 && (
        <section aria-labelledby="tua-ket-qua" className="mx-auto grid max-w-2xl gap-4 px-5 pb-8">
          <h2 id="tua-ket-qua" ref={tua} tabIndex={-1} className="font-tua text-2xl font-extrabold text-do outline-none">
            Lời chúc cho bạn chọn
          </h2>
          <div className="grid gap-1 text-sm text-mo empty:hidden">
            {!coAi && <p>Đây là câu viết sẵn, chưa dựa vào chuyện bạn kể.</p>}
            {ghiChu && <p>{ghiChu}</p>}
            {coAi && daDoiXungHo && <p>Lời này viết theo cách xưng hô cũ. Bấm “Viết lời chúc” lần nữa để đổi.</p>}
          </div>
          <ul className="grid gap-4">
            {the.map(({ id, laAi, chu }) => (
              <TheLoiChuc key={id + chu} chu={chu} nhan={coAi && !laAi ? "Câu viết sẵn" : undefined} />
            ))}
          </ul>
        </section>
      )}
      <div className="mx-auto grid max-w-2xl justify-items-start gap-4 px-5 pb-8 empty:hidden">
        <p role="status" className="font-bold empty:absolute">
          {dangViet && nhan.length > 0 && "Đang viết thêm…"}
        </p>
        {dangViet && cham && (
          <button
            type="button"
            onClick={() => {
              layCauSan();
              tua.current?.focus(); // nút sắp biến mất, đừng để người dùng bàn phím bị rơi về đầu trang
            }}
            className="min-h-12 rounded-lg border-2 border-muc px-5 font-bold outline-offset-2 focus-visible:outline-3 focus-visible:outline-do"
          >
            Lấy câu viết sẵn
          </button>
        )}
        {!dangViet && the.length > 0 && (
          <p className="text-sm text-mo">Chưa ưng thì bấm “Viết lời chúc” lần nữa để {coAi ? "mình viết bản khác" : "lấy câu khác"}.</p>
        )}
      </div>
    </>
  );
}
