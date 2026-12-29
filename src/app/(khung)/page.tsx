import DauTrang from "../components/DauTrang";
import BieuMau from "../features/loi-chuc/BieuMau";

export default function TrangLoiChuc() {
  return (
    <>
      <DauTrang tua={["Những ngày Xuân đi,", "Xuân lại lại"]}>
        <p>Kể một chuyện nhỏ về người thân, app viết giúp bạn lời chúc Tết đúng cách xưng hô nhà mình.</p>
      </DauTrang>
      <BieuMau />
    </>
  );
}
