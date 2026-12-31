import { useRef } from "react";
import { flushSync } from "react-dom";
import { boTranh } from "@/lib/tach-cum";

const NUT = "min-h-11 shrink-0 rounded-lg border-2 border-muc px-4 font-bold outline-offset-2 focus-visible:outline-3 focus-visible:outline-do";

/** Danh sách cụm người dùng đã gạch, dùng chung cho mọi người nhận (D-52). */
export default function CumTranh({ tranh, dat, ten }: { tranh: string[]; dat: (moi: string[]) => void; ten: string }) {
  const khung = useRef<HTMLDivElement>(null);
  const xoa = (moi: string[]) => {
    flushSync(() => dat(moi));
    // Nút vừa bấm đã mất, đưa về chỗ gần nhất để người dùng bàn phím không bị rơi về đầu trang.
    (khung.current!.querySelector("summary") ?? khung.current!).focus();
  };
  return (
    <div ref={khung} tabIndex={-1} className="mx-auto max-w-2xl px-5 pb-8 outline-none empty:hidden">
      {tranh.length > 0 && (
        <details className="rounded-lg border-2 border-ke px-4 py-1">
          <summary className="min-h-11 cursor-pointer content-center font-bold outline-offset-2 focus-visible:outline-3 focus-visible:outline-do">
            Cụm đang tránh ({tranh.length})
          </summary>
          <p className="pb-2 text-sm text-mo">Lần viết sau sẽ né các cụm này, viết cho ai cũng vậy. Danh sách nhớ trên máy bạn và gửi kèm cho AI.</p>
          <ul className="grid gap-2 pb-3">
            {tranh.map((t) => {
              const chu = t.replaceAll("{ten}", ten.trim() || "(tên)");
              return (
                <li key={t} className="flex items-center justify-between gap-3">
                  <span className="wrap-anywhere">{chu}</span>
                  <button type="button" aria-label={`Xóa “${chu}”`} onClick={() => xoa(boTranh(tranh, t))} className={NUT}>
                    Xóa
                  </button>
                </li>
              );
            })}
          </ul>
          <button type="button" onClick={() => xoa([])} className={`${NUT} mb-3`}>
            Xóa hết
          </button>
        </details>
      )}
    </div>
  );
}
