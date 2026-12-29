import dynamic from "next/dynamic";
import { nhomDuCau } from "@/lib/dem-cau";
import { KHO } from "@/lib/kho";
import DauTrang from "../components/DauTrang";
import BieuMau from "../features/loi-chuc/BieuMau";

// Điều kiện này được tính lúc build, nên bảng thử không có trong bản production.
const BieuMauThu = process.env.NODE_ENV === "development" ? dynamic(() => import("../features/loi-chuc/BieuMauThu")) : null;

export default function TrangLoiChuc() {
  const nhomDuyet = nhomDuCau(KHO);
  return (
    <>
      <DauTrang tua={["Những ngày Xuân đi,", "Xuân lại lại"]}>
        <p>Kể một chuyện nhỏ về người thân, app viết giúp bạn lời chúc Tết đúng cách xưng hô nhà mình.</p>
      </DauTrang>
      {BieuMauThu ? <BieuMauThu nhomDuyet={nhomDuyet} /> : <BieuMau nhomMo={nhomDuyet} />}
    </>
  );
}
