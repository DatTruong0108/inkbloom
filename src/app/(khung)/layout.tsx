import BanPhim from "../components/BanPhim";
import ThanhTab from "../components/ThanhTab";

// Khung của hai tab. Trang thiệp nằm ngoài nhóm này nên không có thanh tab (D-30).
export default function KhungLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <div className="flex min-h-dvh flex-col">
      <BanPhim />
      <ThanhTab />
      {/* Điện thoại nằm ngang: chừa tai thỏ hai bên. */}
      <main className="grow pr-[env(safe-area-inset-right)] pl-[env(safe-area-inset-left)]">{children}</main>
    </div>
  );
}
