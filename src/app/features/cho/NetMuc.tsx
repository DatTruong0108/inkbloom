import { type CSSProperties, useEffect, useId, useRef, useState } from "react";

/** Thời gian của một lần kéo bút, tính bằng ms. Hoa nở nối ngay sau đó. */
const KEO = 800;
const MAI = { canh: "#ffc629", nhi: "#d9610f", tam: "#ffb000" };
const DAO = { canh: "#f58aa3", nhi: "#b3123f", tam: "#ffd9e1" };
const CANH_CAY = "#4a2318";

/** Mỗi bản một cành khác nhau: vị trí, cỡ, góc xoay và loại hoa. */
const CANH = [
  [
    { x: 47, y: 15, to: 1.1, xoay: 0, hoa: MAI },
    { x: 77, y: 14, to: 0.8, xoay: 20, hoa: DAO },
  ],
  [
    { x: 49, y: 16, to: 1.05, xoay: 30, hoa: DAO },
    { x: 78, y: 12, to: 0.85, xoay: 8, hoa: MAI },
  ],
  [
    { x: 45, y: 17, to: 0.85, xoay: 12, hoa: MAI },
    { x: 74, y: 12, to: 1.1, xoay: 40, hoa: MAI },
  ],
];
/** Cánh rơi sau khi hoa nở: rơi từ bông nào, lệch ngang, quãng rơi, cỡ, thời gian một vòng và lúc bắt đầu (giây). */
const ROI = [
  { bong: 0, lech: -4, quang: 150, to: 1, vong: 7.5, tu: 0.4 },
  { bong: 1, lech: 2, quang: 125, to: 0.8, vong: 9, tu: 2.6 },
  { bong: 0, lech: 5, quang: 165, to: 0.85, vong: 8.2, tu: 5 },
];
const NU = [
  [30, 21, 0, MAI.canh],
  [92, 5, 40, DAO.canh],
  [91, 25, 110, MAI.canh],
] as const;

const CSS = `
.net-muc{--tre:0ms;--net:light-dark(#2b090c,#d69a45);position:relative;height:44px;pointer-events:none}
.net-muc svg{display:block;overflow:visible}
.nm-cat{position:absolute;inset:-8px 0 -10px;overflow:hidden;animation:nm-toi ${KEO}ms cubic-bezier(.45,.05,.35,1)}
.nm-nguoc{position:absolute;inset:8px 0 10px;animation:nm-lui ${KEO}ms cubic-bezier(.45,.05,.35,1)}
.nm-net{position:absolute;left:0;top:26px;width:calc(100% - 99px);height:16px}
.nm-canh{position:absolute;right:0;top:0;width:100px;height:44px}
.nm-hoa{animation:nm-no 520ms cubic-bezier(.3,1.6,.5,1);transform-box:fill-box;transform-origin:center}
.nm-chay{position:absolute;inset:0;animation:nm-toi ${KEO}ms cubic-bezier(.45,.05,.35,1)}
.nm-len{position:absolute;right:-46px;top:-30px;width:52px;height:64px;animation:nm-theo ${KEO}ms linear}
.nm-but{opacity:0;animation:nm-nhac ${KEO + 320}ms ease-in}
.nm-roi{position:absolute;z-index:-1;width:12px;height:12px;animation:nm-roi 8s linear infinite}
.nm-roi svg{animation:nm-dua 2.6s ease-in-out infinite alternate}
.net-muc *{animation-delay:var(--tre);animation-fill-mode:both}
@keyframes nm-toi{from{transform:translateX(-100%)}}
@keyframes nm-lui{from{transform:translateX(100%)}}
@keyframes nm-theo{0%,58%{transform:translateY(0)}76%{transform:translateY(-8px)}to{transform:translateY(-29px)}}
@keyframes nm-nhac{0%{opacity:0;transform:translate(-6px,-10px)}6%,71%{opacity:1;transform:none}to{opacity:0;transform:translate(10px,-16px) rotate(10deg)}}
@keyframes nm-no{from{opacity:0;transform:scale(0) rotate(-70deg)}40%{opacity:1}}
@keyframes nm-roi{0%{opacity:0;transform:none}6%{opacity:.95}58%{opacity:.8}78%,to{opacity:0;transform:translateY(var(--quang))}}
@keyframes nm-dua{from{transform:translateX(5px) rotate(-35deg)}to{transform:translateX(-15px) rotate(75deg)}}
.net-muc[data-khuat] *{animation-play-state:paused}
.net-muc[data-xong] :is(.nm-cat,.nm-nguoc,.nm-chay,.nm-len,.nm-but,.nm-hoa){animation:none}`;

const tre = (ms: number) => ({ animationDelay: `calc(var(--tre) + ${ms}ms)` }) as CSSProperties;

/**
 * Nét mực mở đầu mỗi bản lời chúc: bút lông kéo một vệt, đuôi vệt vươn thành cành và nở hoa như logo.
 * Nền sáng viết mực đen, nền tối viết nhũ vàng. Cán bút lướt qua mép phải, nên khung bao ngoài phải có overflow-x: clip.
 * Sau đó cánh hoa rơi nhẹ phía sau chữ, nên thẻ bao ngoài phải có isolation: isolate và không tô nền đè lên.
 * Chỉ để trang trí nên trình đọc màn hình bỏ qua. Chiều cao cố định ngay từ đầu, nên không làm nhảy trang.
 */
export default function NetMuc({ kieu = 0, treMs = 0 }: { kieu?: number; treMs?: number }) {
  const id = useId();
  const hoa = CANH[kieu % CANH.length];
  const khung = useRef<HTMLDivElement>(null);
  const [khuat, setKhuat] = useState(false);
  const [xong, setXong] = useState(false);
  // Ra khỏi màn hình thì dừng, chừa thêm quãng rơi ở phía trên để cánh hoa không đứng khựng giữa thẻ. Thẻ nằm dưới chưa cuộn tới thì nét mực đợi, cuộn tới mới chạy.
  useEffect(() => {
    const mat = new IntersectionObserver(([m]) => setKhuat(!m.isIntersecting), { rootMargin: "170px 0px 0px" });
    mat.observe(khung.current!);
    return () => mat.disconnect();
  }, []);
  return (
    <div
      ref={khung}
      className="net-muc"
      aria-hidden="true"
      data-khuat={khuat || undefined}
      data-xong={xong || undefined}
      // Bông cuối nở xong thì khóa nét mực lại, để lúc quay về tab chỉ còn cánh rơi chứ không vẽ lại từ đầu.
      onAnimationEnd={(e) => (e.target as Element).hasAttribute("data-cuoi") && setXong(true)}
      style={{ "--tre": `${treMs}ms` } as CSSProperties}
    >
      <style href="net-muc" precedence="default">
        {CSS}
      </style>
      <div className="nm-cat">
        <div className="nm-nguoc">
          <svg className="nm-net" viewBox="0 0 300 16" preserveAspectRatio="none">
            <path
              fill="var(--net)"
              d="M2 6.500C5 3 12 2.600 22 3.400C70 6 120 4.200 170 5.200C220 6.200 262 5.600 300 6.400V9.800C262 10 220 10.600 172 10.200C118 9.800 70 12.600 24 12.200C12 12.400 4 12.200 1 10.400C6 9.900 9 9.600 12 9C8 8.800 4 8.500 2 6.500ZM34 7.400C60 8.200 92 7.600 118 7.200C92 8.900 60 9.400 34 7.400ZM136 7.700C152 8.100 170 7.800 186 7.500C170 8.900 152 9 136 7.700Z"
              fillRule="evenodd"
            />
          </svg>
          <svg className="nm-canh" viewBox="0 0 100 44">
            <path
              d="M0 32.400C18 32 30 31 42 26C56 20 62 13 76 9.500C83 7.600 88 7 93 4.500C89 8.500 84 10 78 12C66 15.500 60 23 46 29.500C32 35.600 18 35.800 0 35.800Z"
              fill="var(--net)"
            />
            <path
              d="M27 31C27.500 27 29 24 30 21M60 19C70 20 80 22 90 25M41 26.500C43 23 45 20 47 16"
              fill="none"
              stroke="var(--net)"
              strokeWidth="1.700"
              strokeLinecap="round"
            />
          </svg>
        </div>
      </div>
      <svg className="nm-canh" viewBox="0 0 100 44">
        <defs>
          <ellipse id={`${id}c`} cy="-5.600" rx="4" ry="4.900" />
        </defs>
        {NU.map(([x, y, xoay, mau], i) => (
          <g key={x} transform={`translate(${x} ${y}) rotate(${xoay})`}>
            <path className="nm-hoa" style={tre(KEO - 90 + i * 90)} d="M0 2C-3.200 1-3.400-3 0-6.500C3.400-3 3.200 1 0 2Z" fill={mau} />
          </g>
        ))}
        {hoa.map(({ x, y, to, xoay, hoa: h }, i) => (
          <g key={x} transform={`translate(${x} ${y}) rotate(${xoay}) scale(${to})`}>
            <g className="nm-hoa" data-cuoi={i === hoa.length - 1 || undefined} style={tre(KEO - 60 + i * 150)}>
              {[0, 72, 144, 216, 288].map((g) => (
                <use key={g} href={`#${id}c`} fill={h.canh} transform={`rotate(${g})`} />
              ))}
              <circle r="2.400" fill={h.tam} />
              <path d="M0 0V-4.600M0 0L4.400-1.400M0 0L2.700 3.700M0 0L-2.700 3.700M0 0L-4.400-1.400" stroke={h.nhi} strokeWidth=".9" strokeLinecap="round" />
              <path d="M0-4.600h0M4.400-1.400h0M2.700 3.700h0M-2.700 3.700h0M-4.400-1.400h0" stroke={h.nhi} strokeWidth="2" strokeLinecap="round" />
            </g>
          </g>
        ))}
      </svg>
      {ROI.map(({ bong, lech, quang, to, vong, tu }) => (
        <div
          key={tu}
          className="nm-roi"
          style={
            {
              ...tre(KEO + 300 + tu * 1000),
              animationDuration: `${vong}s`,
              "--quang": `${quang}px`,
              right: 100 - hoa[bong].x - lech - 6,
              top: hoa[bong].y - 2,
            } as CSSProperties
          }
        >
          <svg viewBox="-6 -6 12 12" style={{ scale: to }}>
            <path d="M-5-2C-3-5 2-3 5 3C0 5-5 3-5-2Z" fill={hoa[bong].hoa.canh} />
          </svg>
        </div>
      ))}
      <div className="nm-chay">
        <div className="nm-len">
          <svg className="nm-but" viewBox="0 0 52 64">
            {/* Ngòi bút ở góc dưới bên trái, cán ngả về bên phải như trong logo */}
            <g transform="translate(6 64) rotate(33)">
              <path d="M-2.600-66H2.600L2.900-23H-2.900Z" fill="#d9943f" />
              <path d="M-2.700-52H2.700M-2.800-38H2.800" stroke="#a8651f" strokeWidth="1.400" />
              <path d="M-2.700-67H2.700V-63H-2.700ZM-3.200-24H3.200L3.900-14H-3.900Z" fill={CANH_CAY} />
              <path d="M-3.900-14H3.900C5-7 2.600-2.500 0 0C-2.600-2.500-5-7-3.900-14Z" fill="#f3e4cf" />
              <path d="M-4.300-7L-2-9.500L0-7L1.800-9.500L4.300-7.500C3.900-4 2-1.600 0 0C-2-1.600-3.900-4-4.300-7Z" fill="var(--net)" />
            </g>
          </svg>
        </div>
      </div>
    </div>
  );
}
