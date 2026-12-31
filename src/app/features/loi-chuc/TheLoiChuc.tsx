import { type KeyboardEvent, useId, useMemo, useRef, useState } from "react";
import { flushSync } from "react-dom";
import { tachCum } from "@/lib/tach-cum";
import NetMuc from "../cho/NetMuc";

const NUT = "min-h-11 rounded-lg border-2 border-muc px-4 font-bold outline-offset-2 focus-visible:outline-3 focus-visible:outline-do";
const DAI_NHAT = 1000;

const laEsc = (e: KeyboardEvent) => {
  if (e.key !== "Escape" || e.nativeEvent.isComposing) return false;
  e.preventDefault();
  return true;
};

export type GachCum = { daGach: (cum: string) => boolean; doi: (cum: string) => void };
type Props = {
  /** Chữ đang có, đã tính cả phần người dùng sửa. */
  chu: string;
  nhan?: string;
  sua: (moi: string) => void;
  gach: GachCum;
  /** Thứ tự của thẻ, để mỗi thẻ một cành hoa khác nhau. */
  kieu: number;
  /** Nhiều thẻ hiện cùng lúc thì nét mực chạy lần lượt. */
  treMs?: number;
  /** Thẻ đã có từ trước, chỉ đổi chỗ: cành hoa có sẵn, không vẽ lại. */
  daVe?: boolean;
};

export default function TheLoiChuc({ chu, nhan, sua, gach, kieu, treMs, daVe }: Props) {
  const the = useRef<HTMLLIElement>(null);
  const o = useRef<HTMLParagraphElement>(null);
  const oSua = useRef<HTMLTextAreaElement>(null);
  const [bao, setBao] = useState("");
  /** Đang gõ sửa. `cu` để bấm “Thôi” thì trả lại, `i` để đưa con trỏ về cụm đã chạm. */
  const [dangSua, setDangSua] = useState<{ cu: string; i: number } | null>(null);
  /** Ô đang bị xóa trắng. Bên trên vẫn giữ chữ trước khi sửa, để bản sửa không bao giờ rỗng. */
  const [trang, setTrang] = useState(false);
  const cum = useMemo(() => tachCum(chu), [chu]);
  const [moTai, setMo] = useState<number | null>(null);
  // Cụm đang mở bảng hỏi. Gõ tên hay sửa xưng hô làm chữ trên thẻ đổi theo, số cụm có thể ít đi.
  const mo = moTai !== null && moTai < cum.length ? moTai : null;
  const idBang = useId();

  const chep = async () => {
    try {
      await navigator.clipboard.writeText(chu);
      setBao("Đã chép, dán gửi được rồi.");
    } catch {
      // Zalo hoặc trình duyệt cũ có thể chặn. Bôi đen sẵn để người dùng tự chép.
      if (o.current) window.getSelection()?.selectAllChildren(o.current);
      else oSua.current?.select();
      setBao("Máy chặn sao chép. Câu đã bôi đen sẵn, bạn nhấn giữ vào để chép nha.");
    }
  };

  const veCum = (i: number) => {
    const cac = the.current!.querySelectorAll<HTMLElement>("[data-cum]");
    cac[Math.min(i, cac.length - 1)]?.focus();
  };
  const dong = (i: number) => {
    flushSync(() => setMo(null));
    veCum(i);
  };
  const cham = (i: number) => {
    if (gach.daGach(cum[i].cum)) {
      setMo(null);
      gach.doi(cum[i].cum);
    } else if (mo === i) dong(i);
    else {
      flushSync(() => setMo(i));
      the.current!.querySelector<HTMLElement>("[data-bang] button")!.focus();
    }
  };
  const moSua = (i: number) => {
    const dau = cum.slice(0, i).reduce((n, m) => n + m.cum.length + m.noi.length, chu.length - chu.trimStart().length);
    flushSync(() => {
      setMo(null);
      setBao("");
      setDangSua({ cu: chu, i });
    });
    oSua.current!.focus();
    oSua.current!.setSelectionRange(dau, dau + cum[i].cum.length);
  };
  const xongSua = (traLai: boolean) => {
    const { cu, i } = dangSua!;
    flushSync(() => {
      if (traLai || trang) sua(cu); // xóa trắng thì coi như không sửa
      setTrang(false);
      setDangSua(null);
    });
    veCum(i);
  };
  return (
    // Cánh hoa rơi phía sau chữ, nên thẻ phải có isolate và không được tô nền.
    <li ref={the} data-da-ve={daVe || undefined} className="relative isolate grid gap-3 rounded-lg border-2 border-ke p-4">
      {/* Vệt mực nằm đúng trên viền trên của thẻ, không chiếm chỗ trong thẻ. */}
      <div className="pointer-events-none absolute -inset-x-0.5 -top-[35px]">
        <NetMuc kieu={kieu} treMs={treMs} />
      </div>
      {nhan && <p className="text-sm text-mo">{nhan}</p>}
      {dangSua ? (
        <div data-tren-ban-phim className="grid gap-3">
          <textarea
            ref={oSua}
            data-o-sua
            aria-label="Sửa lời chúc"
            value={trang ? "" : chu}
            maxLength={DAI_NHAT}
            rows={6}
            onChange={(e) => {
              const coChu = Boolean(e.target.value.trim());
              setTrang(!coChu);
              sua(coChu ? e.target.value : dangSua.cu); // xóa trắng thì về chữ trước khi sửa, không để sót chữ cái cuối
            }}
            onKeyDown={(e) => {
              if (laEsc(e)) xongSua(true);
            }}
            className="w-full resize-y rounded-lg border-2 border-muc bg-nen px-3 py-2.5 text-lg leading-relaxed outline-offset-2 focus-visible:outline-3 focus-visible:outline-do"
          />
          <div className="flex flex-wrap gap-2">
            <button type="button" onClick={() => xongSua(false)} className={NUT}>
              Xong
            </button>
            <button type="button" onClick={() => xongSua(true)} className={NUT}>
              Thôi, không sửa
            </button>
          </div>
        </div>
      ) : (
        <p ref={o} className="text-lg leading-11 wrap-anywhere whitespace-pre-line" data-testid="loi-chuc">
          {cum.map((m, i) => {
            const daGach = gach.daGach(m.cum);
            // Không dùng <button>: chữ trong nút không bôi đen được trên iPhone, mà nhấn giữ để chép là đường lui trong Zalo.
            return (
              <span key={i}>
                <span
                  role="button"
                  tabIndex={0}
                  data-cum
                  data-gach={daGach || undefined}
                  aria-label={daGach ? `${m.cum} (đã gạch)` : undefined}
                  aria-expanded={daGach ? undefined : mo === i}
                  aria-controls={mo === i ? idBang : undefined}
                  onClick={() => cham(i)}
                  onKeyDown={(e) => {
                    if (e.key !== "Enter" && e.key !== " ") return;
                    e.preventDefault();
                    cham(i);
                  }}
                  className="cursor-pointer touch-manipulation rounded-sm py-3 underline decoration-ke decoration-dotted decoration-2 underline-offset-4 focus-visible:outline-3 focus-visible:outline-do aria-expanded:bg-mai data-gach:text-mo data-gach:line-through data-gach:decoration-do data-gach:decoration-solid"
                >
                  {m.cum}
                </span>
                {m.noi}
              </span>
            );
          })}
        </p>
      )}
      {mo !== null && (
        <div
          id={idBang}
          data-bang
          role="group"
          aria-labelledby={`${idBang}-tua`}
          onKeyDown={(e) => {
            if (laEsc(e)) dong(mo);
          }}
          className="grid gap-2 rounded-lg border-2 border-muc bg-nen p-3"
        >
          <p id={`${idBang}-tua`} className="font-bold">
            Bạn muốn sửa hay bỏ?
          </p>
          <p className="text-sm wrap-anywhere text-mo">“{cum[mo].cum}”</p>
          <div className="flex flex-wrap gap-2">
            <button type="button" onClick={() => moSua(mo)} className={NUT}>
              Sửa
            </button>
            <button
              type="button"
              onClick={() => {
                gach.doi(cum[mo].cum);
                dong(mo);
              }}
              className={NUT}
            >
              Bỏ
            </button>
          </div>
        </div>
      )}
      <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
        <button type="button" onClick={chep} className={NUT}>
          Sao chép
        </button>
        <p role="status" className="flex-1 text-sm">
          {bao}
        </p>
      </div>
    </li>
  );
}
