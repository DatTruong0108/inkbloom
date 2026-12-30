import { useRef, useState } from "react";

export default function TheLoiChuc({ chu, nhan }: { chu: string; nhan?: string }) {
  const o = useRef<HTMLParagraphElement>(null);
  const [bao, setBao] = useState("");

  const chep = async () => {
    try {
      await navigator.clipboard.writeText(chu);
      setBao("Đã chép, dán gửi được rồi.");
    } catch {
      // Zalo hoặc trình duyệt cũ có thể chặn. Bôi đen sẵn để người dùng tự chép.
      window.getSelection()?.selectAllChildren(o.current!);
      setBao("Máy chặn sao chép. Câu đã bôi đen sẵn, bạn nhấn giữ vào để chép nha.");
    }
  };

  return (
    <li className="grid gap-3 rounded-lg border-2 border-ke p-4">
      {nhan && <p className="text-sm text-mo">{nhan}</p>}
      <p ref={o} className="text-lg leading-relaxed wrap-anywhere whitespace-pre-line" data-testid="loi-chuc">
        {chu}
      </p>
      <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
        <button
          type="button"
          onClick={chep}
          className="min-h-11 rounded-lg border-2 border-muc px-4 font-bold outline-offset-2 focus-visible:outline-3 focus-visible:outline-do"
        >
          Sao chép
        </button>
        <p role="status" className="flex-1 text-sm">
          {bao}
        </p>
      </div>
    </li>
  );
}
