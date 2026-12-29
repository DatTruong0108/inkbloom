import { type LuaChon, TEN_GIONG, TEN_THE } from "@/lib/lua-chon";
import NhomNut from "./NhomNut";

export default function ChonGiong({ chon, doi }: { chon: LuaChon; doi: (moi: LuaChon) => void }) {
  return (
    <>
      <NhomNut ten="giong" nhan="Giọng" cac={TEN_GIONG} chon={chon.giong} doi={(giong) => doi({ ...chon, giong })} cot="grid-cols-2 sm:grid-cols-4" />
      <NhomNut ten="the" nhan="Thể" cac={TEN_THE} chon={chon.the} doi={(the) => doi({ ...chon, the })} cot="grid-cols-3" />
    </>
  );
}
