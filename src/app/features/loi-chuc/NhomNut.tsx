import { useRef, useState } from "react";
import { useGhiKhiDoi } from "./use-ghi-khi-doi";

type Props<K extends string> = { ten: string; nhan: string; cac: Record<K, string>; chon: K; doi: (moi: K) => void; cot: string };

/**
 * Hàng nút chọn một. Bên trong là radio thật nên dùng được phím mũi tên.
 * Không dùng `checked`, xem useGhiKhiDoi.
 */
export default function NhomNut<K extends string>({ ten, nhan, cac, chon, doi, cot }: Props<K>) {
  const khung = useRef<HTMLFieldSetElement>(null);
  const [lucDau] = useState(chon);

  useGhiKhiDoi(chon, (moi) => {
    // Ghi cả nút không chọn, vì React nhớ trạng thái từng nút để biết lần bấm sau có đổi không.
    for (const o of khung.current!.querySelectorAll("input")) o.checked = o.value === moi;
  });

  return (
    <fieldset ref={khung}>
      <legend className="mb-1.5 font-bold">{nhan}</legend>
      <div className={`grid gap-2 ${cot}`}>
        {(Object.keys(cac) as K[]).map((k) => (
          <label
            key={k}
            className="relative flex min-h-12 cursor-pointer items-center justify-center rounded-lg border-2 border-muc px-1 text-center font-bold outline-offset-2 has-checked:border-dieu has-checked:bg-dieu has-checked:text-tren-dieu has-focus-visible:outline-3 has-focus-visible:outline-do"
          >
            <input
              type="radio"
              name={ten}
              value={k}
              defaultChecked={k === lucDau}
              onChange={() => doi(k)}
              className="absolute inset-0 size-full cursor-pointer appearance-none opacity-0"
            />
            {cac[k]}
          </label>
        ))}
      </div>
    </fieldset>
  );
}
