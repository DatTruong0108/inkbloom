/**
 * Dải vàng mai đầu mỗi tab.
 * Tựa ngắt dòng cố định và không tự xuống dòng, để lúc font về trễ (nhất là máy không có Arial) trang không nhảy.
 */
export default function DauTrang({ tua, children }: Readonly<{ tua: string[]; children: React.ReactNode }>) {
  return (
    <header className="-mr-[env(safe-area-inset-right)] -ml-[env(safe-area-inset-left)] bg-mai pt-[env(safe-area-inset-top)] pr-[env(safe-area-inset-right)] pl-[env(safe-area-inset-left)] md:pt-0">
      <div className="mx-auto grid max-w-2xl gap-3 px-5 py-8">
        <h1 className="font-tua text-3xl leading-tight font-extrabold whitespace-nowrap text-do sm:text-4xl md:text-5xl">
          {tua.map((dong) => (
            <span key={dong} className="block">
              {dong}{" "}
            </span>
          ))}
        </h1>
        {children}
      </div>
    </header>
  );
}
