import type { Metadata } from "next";
import DauTrang from "../../components/DauTrang";

export const metadata: Metadata = { title: "Cẩm nang đối đáp họ hàng" };

export default function TrangCamNang() {
  return (
    <DauTrang tua={["Cẩm nang đối đáp", "họ hàng"]}>
      <p>Họ hàng hỏi khó, mình đáp cho khéo. Phần này đang soạn, sắp có nha.</p>
    </DauTrang>
  );
}
