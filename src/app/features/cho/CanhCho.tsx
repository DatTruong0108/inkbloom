"use client";
import { useEffect, useState } from "react";
import OngDo, { type Viec } from "./OngDo";

/** Thời gian mờ, tính bằng ms. Dùng setTimeout, không chờ transitionend, vì khi giảm chuyển động sẽ không có sự kiện đó. */
const TAT = 600;
const DOI = 450;

const CSS = `
.canh-cho{display:grid;transition:opacity ${TAT}ms ease-in-out,transform ${TAT}ms ease-in-out}
.canh-cho>*{grid-area:1/1;animation:canh-cho-vao ${DOI}ms ease-out}
.canh-cho[data-tat]{opacity:0;transform:translateY(-6px);pointer-events:none}
@keyframes canh-cho-vao{from{opacity:0}}`;

/**
 * Bọc cảnh chờ để không bao giờ bật tắt đột ngột. Hết chờ thì cảnh vẫn chạy và mờ dần rồi mới gỡ khỏi trang.
 * Đổi việc giữa chừng thì cảnh mới hiện dần đè lên cảnh cũ, nền và người trùng nhau nên không bị nháy.
 */
export default function CanhCho({ cho, viec }: { cho: boolean; viec: Viec }) {
  const [con, setCon] = useState(cho);
  const [nay, setNay] = useState(viec);
  const [cu, setCu] = useState<Viec | null>(null);
  if (cho && !con) setCon(true);
  if (viec !== nay) {
    setCu(nay);
    setNay(viec);
  }
  useEffect(() => {
    if (cho || !con) return;
    const hen = setTimeout(() => setCon(false), TAT);
    return () => clearTimeout(hen);
  }, [cho, con]);
  useEffect(() => {
    if (!cu) return;
    const hen = setTimeout(() => setCu(null), DOI);
    return () => clearTimeout(hen);
  }, [cu, nay]);
  if (!con) return null;
  return (
    <div className="canh-cho" data-tat={cho ? undefined : ""}>
      <style href="canh-cho" precedence="default">
        {CSS}
      </style>
      {[cu, nay].map(
        (v) =>
          v && (
            <div key={v}>
              <OngDo viec={v} />
            </div>
          ),
      )}
    </div>
  );
}
