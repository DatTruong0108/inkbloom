import { useEffect, useRef } from "react";
import { type KieuCau, type MauCau, chonBa, ghiChuThieu } from "@/lib/chon-cau-san";
import { type XungHo, dien } from "@/lib/xung-ho";
import TheLoiChuc from "./TheLoiChuc";

type Props = { mau: MauCau[] | null; soLanHien: number; dangCho: boolean; hong: boolean; kieu: KieuCau; xungHo: XungHo };

export default function KetQua({ mau, soLanHien, dangCho, hong, kieu, xungHo }: Props) {
  const tua = useRef<HTMLHeadingElement>(null);
  const daDua = useRef(0);
  // Mỗi lần có thẻ mới thì đưa người dùng tới đó, kể cả người dùng trình đọc màn hình.
  // Next giữ trang khi chuyển tab và chạy lại effect lúc quay về, nên phải nhớ lần đã đưa tới.
  useEffect(() => {
    if (soLanHien && soLanHien !== daDua.current) tua.current?.focus();
    daDua.current = soLanHien;
  }, [soLanHien]);

  const ba = mau && chonBa(mau, xungHo);
  const ghiChu = ba && ghiChuThieu(ba, kieu);
  return (
    <>
      <p role="status" className="mx-auto max-w-2xl px-5 font-bold not-empty:pb-6">
        {dangCho && "Đang lấy lời chúc…"}
        {hong && "Chưa lấy được lời chúc. Bạn xem lại mạng rồi bấm lần nữa nha."}
        {ba?.length === 0 && "Chưa có câu viết sẵn cho người này. Bạn chọn người khác giúp mình nha."}
      </p>
      {ba && ba.length > 0 && (
        <section aria-labelledby="tua-ket-qua" className="mx-auto grid max-w-2xl gap-4 px-5 pb-8">
          <h2 id="tua-ket-qua" ref={tua} tabIndex={-1} className="font-tua text-2xl font-extrabold text-do outline-none">
            Lời chúc cho bạn chọn
          </h2>
          <div className="grid gap-1 text-sm text-mo">
            <p>Đây là câu viết sẵn, chưa dựa vào chuyện bạn kể.</p>
            {ghiChu && <p>{ghiChu}</p>}
          </div>
          <ul className="grid gap-4">
            {ba.map((c) => {
              const chu = dien(c.chu, xungHo);
              return <TheLoiChuc key={c.id + chu} chu={chu} />;
            })}
          </ul>
          <p className="text-sm text-mo">Chưa ưng thì bấm “Viết lời chúc” lần nữa để lấy câu khác.</p>
        </section>
      )}
    </>
  );
}
