import { Suspense } from "react";
import { nhomDangMo } from "@/lib/kho";
import DauTrang from "../components/DauTrang";
import ChonBieuMau from "../features/loi-chuc/ChonBieuMau";
import GiuMaMoi from "../features/loi-chuc/GiuMaMoi";

export default function TrangLoiChuc() {
  return (
    <>
      <DauTrang tua={["Những ngày Xuân đi,", "Xuân lại lại"]}>
        <p>Kể một chuyện nhỏ về người thân, app viết giúp bạn lời chúc Tết đúng cách xưng hô nhà mình.</p>
      </DauTrang>
      <Suspense>
        <GiuMaMoi />
      </Suspense>
      <ChonBieuMau nhomMo={nhomDangMo()} />
    </>
  );
}
