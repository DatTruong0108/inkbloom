import { type ComponentProps, type RefObject, useRef, useState } from "react";
import { useGhiKhiDoi } from "./use-ghi-khi-doi";

export type OGo = HTMLInputElement | HTMLTextAreaElement;
type Props = Pick<ComponentProps<"textarea">, "id" | "name" | "className" | "autoComplete" | "autoCapitalize" | "aria-describedby"> & {
  giaTri: string;
  doi: (moi: string) => void;
  toiDa: number;
  /** Sửa lại chữ khi rời ô. */
  khiRoi?: (chu: string) => string;
  /** Có số dòng thì là ô nhiều dòng. */
  rows?: number;
  ref?: RefObject<OGo | null>;
};

/** Ô gõ chữ không bị mất chữ khi trang vẽ lại đúng lúc đang gõ, xem useGhiKhiDoi. */
export default function OChu({ giaTri, doi, toiDa, khiRoi, rows, ref, ...conLai }: Props) {
  const rieng = useRef<OGo>(null);
  const o = ref ?? rieng;
  const [lucDau] = useState(giaTri);

  useGhiKhiDoi(giaTri, (moi) => {
    if (o.current!.value !== moi) o.current!.value = moi; // ghi lại y hệt cũng làm con trỏ nhảy
  });

  const chung = {
    ...conLai,
    defaultValue: lucDau,
    maxLength: toiDa,
    onChange: ({ target }: { target: OGo }) => {
      const chu = target.value.slice(0, toiDa);
      if (chu !== target.value) target.value = chu;
      doi(chu);
    },
    onBlur:
      khiRoi &&
      (({ target }: { target: OGo }) => {
        const chu = khiRoi(target.value);
        if (chu !== target.value) target.value = chu;
        doi(chu);
      }),
  };
  return rows ? <textarea ref={o as RefObject<HTMLTextAreaElement>} rows={rows} {...chung} /> : <input ref={o as RefObject<HTMLInputElement>} {...chung} />;
}
