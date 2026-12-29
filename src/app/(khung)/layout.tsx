import ThanhTab from "../components/ThanhTab";

// Khung của hai tab. Trang thiệp nằm ngoài nhóm này nên không có thanh tab (D-30).
export default function KhungLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <div className="flex min-h-dvh flex-col">
      <ThanhTab />
      <main className="grow">{children}</main>
    </div>
  );
}
