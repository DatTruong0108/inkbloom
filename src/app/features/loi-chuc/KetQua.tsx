import { type RefObject, useEffect, useRef, useState } from "react";
import { type KieuCau, type MauCau, chonBa, ghiChuThieu } from "@/lib/chon-cau-san";
import { thayTen } from "@/lib/ten-nguoi";
import { type XungHo, dien } from "@/lib/xung-ho";
import KhungCho from "../cho/KhungCho";
import TheLoiChuc, { type GachCum } from "./TheLoiChuc";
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
  nguoi: string;
  gach: GachCum;
  /** null khi chuyện chưa đủ từ. */
  vietLai: (() => void) | null;
};
/** `khoa` gồm lần bấm và mã câu, để biết thẻ này còn nằm trong lần bấm đang hiện hay không. */
type BanSua = { khoa: string; chu: string };

export default function KetQua({ giau, dangSua, ban, lan, dangViet, cham, layCauSan, san, kieu, xungHo, ten, xungHoLucViet, nguoi, gach, vietLai }: Props) {
  const tua = useRef<HTMLHeadingElement>(null);
  const khungCho = useRef<HTMLDivElement>(null);
  const daDua = useRef("");

  // Bản sửa tay ở lại qua các lần viết, tới khi đổi người nhận.
  const [daSua, datDaSua] = useState<{ nguoi: string; ban: BanSua[] }>({ nguoi, ban: [] });
  if (daSua.nguoi !== nguoi) datDaSua({ nguoi, ban: [] });
  /** Lưu theo từng chữ gõ, nên bấm viết lại giữa lúc đang sửa cũng không mất. Giống `goc` thì coi như chưa sửa. */
  const sua = (khoa: string, chu: string, goc?: string) =>
    datDaSua((s) => {
      if (chu === goc) return { ...s, ban: s.ban.filter((b) => b.khoa !== khoa) };
      const co = s.ban.some((b) => b.khoa === khoa);
      return { ...s, ban: co ? s.ban.map((b) => (b.khoa === khoa ? { khoa, chu } : b)) : [...s.ban, { khoa, chu }] };
    });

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
    const dangSuaThe = document.activeElement?.matches("[data-o-sua]");
    if (dot && dot !== daDua.current && !dangGo && !dangSuaThe) tua.current?.focus();
    daDua.current = dot; // về rỗng cũng phải ghi, vì đổi giọng thì số lần hiện đếm lại từ đầu
  }, [dot, dangSua]);

  const khoaCua = (id: string) => `${dot}|${id}`;
  const tuTruoc = daSua.ban.filter((b) => !the.some((c) => khoaCua(c.id) === b.khoa));

  const choBanDau = dangViet && !nhan.length;
  useEffect(() => {
    if (!choBanDau) return;
    khungCho.current?.scrollIntoView({ block: "nearest" });
    // Bấm “Viết lại” thì nút đó biến mất, đừng để người dùng bàn phím bị rơi về đầu trang.
    if (document.activeElement === document.body) khungCho.current?.focus({ preventScroll: true });
  }, [choBanDau]);

  if (giau) return null;
  return (
    <>
      <p role="status" className="mx-auto max-w-2xl px-5 font-bold not-empty:pb-6">
        {!nhan.length && san.dangCho && "Đang lấy lời chúc…"}
        {!nhan.length && san.hong && "Chưa lấy được lời chúc. Bạn xem lại mạng rồi bấm lần nữa nha."}
        {!nhan.length && bu?.length === 0 && "Chưa có câu viết sẵn cho người này. Bạn chọn người khác giúp mình nha."}
      </p>
      {tuTruoc.length > 0 && (
        <section aria-labelledby="tua-da-sua" className="mx-auto grid max-w-2xl gap-4 overflow-x-clip px-5 pb-8">
          <h2 id="tua-da-sua" className="font-tua text-2xl font-extrabold text-do">
            Lời bạn đã sửa
          </h2>
          <ul className="mt-6 grid gap-12">
            {tuTruoc.map(({ khoa, chu }, i) => (
              <TheLoiChuc key={khoa} chu={chu} nhan="Bạn đã sửa" sua={(moi) => sua(khoa, moi)} gach={gach} kieu={i} daVe />
            ))}
          </ul>
        </section>
      )}
      {/* Cảnh chờ và lời chúc chung một ô: cảnh mờ đi phía sau trong lúc lời chúc hiện dần.
          Giữ chỗ cho cảnh tới khi viết xong, để cảnh hiện ra hay mất đi đều không đẩy trang. */}
      <div ref={khungCho} tabIndex={-1} className={`relative isolate mx-auto max-w-2xl scroll-my-24 outline-none ${dangViet || san.dangCho ? "min-h-80" : ""}`}>
        <KhungCho dangCho={choBanDau} chu="Ông đồ đang mài mực" />
        {the.length > 0 && (
          <section
            aria-labelledby="tua-ket-qua"
            className="grid gap-4 overflow-x-clip px-5 pb-8 transition-opacity duration-600 ease-in-out starting:opacity-0"
          >
            <h2 id="tua-ket-qua" ref={tua} tabIndex={-1} className="font-tua text-2xl font-extrabold text-do outline-none">
              Lời chúc cho bạn chọn
            </h2>
            <div className="grid gap-1 text-sm text-mo empty:hidden">
              <p>Chạm vào chỗ chưa ưng để sửa hoặc bỏ.</p>
              {!coAi && <p>Đây là câu viết sẵn, chưa dựa vào chuyện bạn kể.</p>}
              {ghiChu && <p>{ghiChu}</p>}
              {coAi && daDoiXungHo && <p>Lời này viết theo cách xưng hô cũ. Bấm “Viết lời chúc” lần nữa để đổi.</p>}
            </div>
            {/* Chừa chỗ cho cành hoa vươn lên trên mỗi thẻ. */}
            <ul className="mt-6 grid gap-12">
              {the.map(({ id, laAi, chu }, i) => {
                const ban = daSua.ban.find((b) => b.khoa === khoaCua(id));
                // Bản AI ra tới đâu chạy nét tới đó. Câu viết sẵn ra cùng lúc nên chạy lần lượt.
                const treMs = laAi ? 0 : 180 * the.slice(0, i).filter((t) => !t.laAi).length;
                const nhanThe = ban ? "Bạn đã sửa" : coAi && !laAi ? "Câu viết sẵn" : undefined;
                return (
                  <TheLoiChuc
                    key={khoaCua(id)}
                    chu={ban?.chu ?? chu}
                    nhan={nhanThe}
                    sua={(moi) => sua(khoaCua(id), moi, chu)}
                    gach={gach}
                    kieu={i}
                    treMs={treMs}
                  />
                );
              })}
            </ul>
          </section>
        )}
      </div>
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
          <>
            <p className="text-sm text-mo">Chưa ưng thì gạch chỗ không thích, rồi viết lại{coAi ? "" : " để lấy câu khác"}.</p>
            <button
              type="button"
              disabled={!vietLai}
              onClick={() => vietLai?.()}
              className="min-h-12 rounded-lg border-2 border-muc px-5 font-bold outline-offset-2 focus-visible:outline-3 focus-visible:outline-do disabled:border-ke disabled:text-mo"
            >
              Viết lại
            </button>
          </>
        )}
      </div>
    </>
  );
}
