import { type CSSProperties, useId } from "react";
import { CHU, CSS_CANH, CSS_ROI, DAI_KHUC, GOC_CHAM, GOC_VIET, KHUON_CHU, NGOI, VAI, VONG_MAI, VONG_VIET, YEN } from "./ong-do-nhip";

/** Tranh vẽ tay bằng SVG, màu phẳng. Màu cố định vì cảnh có nền tròn riêng, không đổi theo sáng tối. */
const AO = "#2f4a63";
const AO_TOI = "#263750";
const NEP = "#1c2b3f";
/** Tay áo khi viết sáng hơn thân áo, để cánh tay vắt trước ngực vẫn nhìn ra. */
const AO_SANG = "#3f6283";
const DA = "#fdbb92";
const DA_BONG = "#f3a077";
const DA_NET = "#d0704a";
const TOC = "#fdf1e2";
const TOC_BONG = "#dccbb6";
const KHAN = "#402929";
const KHAN_TOI = "#290b0f";
const GO = "#bd6c3e";
const GO_TOI = "#9a5030";
const GO_NET = "#743721";
const MUC = "#160b0d";

export type Viec = "mai" | "viet";

const HOA = [
  [73, 93, 1.15, 0],
  [133, 34, 0.92, 10],
  [344, 119, 1.1, 12],
  [29, 189, 1, -30],
  [315, 201, 0.95, 20],
];
/** Vị trí, cỡ, độ xoay, và quãng rơi lên xuống. Hai cánh ở trên cao rơi ngắn để không bị cắt và không chạm khăn. */
const CANH_SAU = [
  [38, 125, 1, 20, 42],
  [226, 38, 0.8, 40, 16],
  [283, 74, 0.9, -50, 42],
  [288, 150, 0.9, -60, 42],
];
const CANH_TRUOC = [
  [50, 226, 0.95, -60, 42],
  [310, 44, 1, 50, 26],
  [360, 240, 0.95, -40, 42],
];

const nhip = (ten: string, giay: number, cach = "linear infinite"): CSSProperties => ({ animation: `ong-do-${ten} ${giay}s ${cach}` });
/** Cảnh viết bày đồ khác cảnh mài. Tắt animation thì mọi thứ về lại cảnh mài mực đứng yên. */
const AN_KHI_CHAY = nhip("an", 0.001, "forwards");
const HIEN_KHI_CHAY = { opacity: 0, ...nhip("hien", 0.001, "forwards") };

/** Bàn tay mài và chấm, gốc ở đầu thỏi mực hoặc ngòi bút. Vật cầm nằm giữa hai lớp này. */
const LONG_BAN_TAY = (
  <>
    <path
      d="M-1-53.500C5-52 11-49 14-46C18-40 19-33 18.500-26C14-22 4-20-4-21L-11-19C-16-19-19-21-19-24C-22.500-26-23-29-21.500-32C-23.500-36-23-40-21-43C-22-50-16-53.500-8-53.500Z"
      fill={DA}
    />
    <path d="M2-29C7-26 13-28 18.500-30V-26C14-22 4-20-4-21Z" fill={DA_BONG} />
  </>
);
const NGON_TAY = (
  <g fill="none">
    <path d="M-17-46Q-16-40-11.500-38M-18-35Q-16-31-11.500-30M-16-25.500Q-14-23.500-11-23" stroke={DA_NET} strokeWidth="9" />
    <path d="M-17-46Q-16-40-11.500-38M-18-35Q-16-31-11.500-30M-16-25.500Q-14-23.500-11-23" stroke={DA} strokeWidth="7" />
    <path d="M10-41C5-42 1-39-2-35" stroke={DA_NET} strokeWidth="10.500" />
    <path d="M12-41C5-42 1-39-2-35" stroke={DA} strokeWidth="8.500" />
  </g>
);
/** Đưa bàn tay viết về gốc ở ngòi, bút dựng đứng, nắm thấp hơn hình gốc một chút. */
const DAT_TAY_VIET = `translate(0 6) rotate(${-GOC_VIET}) translate(${-NGOI.x} ${-NGOI.y})`;

/** Cảnh chờ chính. `mai`: mài mực. `viet`: chấm bút rồi viết, dùng khi đang sửa thơ. */
export default function OngDo({ viec = "mai" }: { viec?: Viec }) {
  const id = useId();
  const hoa = `${id}h`;
  const canh = `${id}c`;
  const but = `${id}b`;
  const than0 = `${id}t`;
  const tayAo = `${id}a`;
  const khuon = `${id}k`;
  const viet = viec === "viet";
  // Khi viết, tay giữ giấy dạt ra mép để chừa giữa tờ giấy cho chữ. Xoay quanh vai nên tay áo vẫn liền thân.
  const giuGiay = viet ? "rotate(-20 255 222)" : undefined;
  const vong = viet ? VONG_VIET : VONG_MAI;
  const than = nhip(`${viec}-than`, vong);
  const khuc = (ten: "bap" | "khuyu" | "cang" | "co"): CSSProperties => ({ ...YEN[ten], ...nhip(`${viec}-${ten}`, vong) });
  // Mỗi cánh một nhịp riêng, bắt đầu giữa chừng để cánh nào cũng đang rơi ngay từ đầu.
  const raiCanh = (ds: number[][]) =>
    ds.map(([x, y, to, xoay, roi]) => (
      <g key={x} transform={`translate(${x} ${y})`}>
        <g style={{ ...nhip("roi", 8 + (x % 5)), animationDelay: `-${(x * 7) % 9}s`, "--roi": `${roi}px` } as CSSProperties}>
          <use href={`#${canh}`} transform={`rotate(${xoay}) scale(${to})`} />
        </g>
      </g>
    ));
  return (
    <svg viewBox="0 10 386 350" data-viec={viec} className="ong-do h-auto w-72 max-w-full" strokeLinecap="round" strokeLinejoin="round">
      <style href="ong-do" precedence="default">
        {CSS_ROI}
      </style>
      <style href={`ong-do-${viec}`} precedence="default">
        {CSS_CANH[viec]}
      </style>
      <defs>
        {/* Bắp tay sáng dần từ vai xuống khuỷu, nên chỗ nối vai không có vệt màu */}
        <linearGradient id={tayAo} x1="0" y1="0" x2="0" y2="1">
          <stop offset=".15" stopColor={AO} />
          <stop offset=".9" stopColor={AO_SANG} />
        </linearGradient>
        {viet && (
          <clipPath id={khuon}>
            <path d={KHUON_CHU} clipRule="evenodd" />
          </clipPath>
        )}
        <clipPath id={than0}>
          <path d="M173 204C157 208 143 218 138.500 237.400L151 283H270L281.500 268C279 252 270 238 262 226C254 212 244 206 228 201Z" />
        </clipPath>
        <g id={hoa}>
          {[0, 72, 144, 216, 288].map((g) => (
            <ellipse key={g} cy="-11.500" rx="7" ry="8.500" fill="#fdc52a" transform={`rotate(${g})`} />
          ))}
          <circle r="6" fill="#fdc52a" />
          <path d="M0 0V-6M0 0L5.700-1.900M0 0L3.500 4.900M0 0L-3.500 4.900M0 0L-5.700-1.900" stroke="#e9731f" />
          <path d="M0-6h0M5.700-1.900h0M3.500 4.900h0M-3.500 4.900h0M-5.700-1.900h0" stroke="#e9731f" strokeWidth="2.600" />
        </g>
        <path id={canh} d="M-11-5C-7-9 2-1 11 5C0 8-8 6-10 1C-11-1-12-3-11-5Z" fill="#fdc52a" />
        {/* Bút dựng đứng, ngòi ở gốc tọa độ */}
        <g id={but}>
          <path d="M-2.800-82H2.800L3-29H-3Z" fill="#94502c" />
          <path d="M-3-79V-82Q-3-84 0-84T3-82V-79ZM-3.200-30H3.200L4.200-17H-4.200Z" fill={KHAN} />
          <path d="M-4.200-17H4.200C5.500-9 3-4 0 0C-3-4-5.500-9-4.200-17Z" fill="#eadccb" />
          <path d="M-4.600-9L-2.500-11.500L-1-9L.800-11.500L2.200-9L4.600-10.500C4.300-6 2.500-3 0 0C-2.500-3-4.200-6-4.600-9Z" fill={MUC} />
        </g>
      </defs>

      <circle cx="192" cy="186" r="166" fill="#fdda9a" />
      {HOA.map(([x, y, to, xoay]) => (
        <use key={x} href={`#${hoa}`} transform={`translate(${x} ${y}) rotate(${xoay}) scale(${to})`} />
      ))}
      {raiCanh(CANH_SAU)}

      {/* Thân ngả theo tay, đầu nằm trong thân và nghiêng thêm. Vạt áo kéo xuống sau mặt bàn để không hở khi ngả */}
      <g data-testid="than" style={than}>
        <path d="M173 204C157 208 143 218 138.500 237.400L151 284L153 304H270L281.500 268C279 252 270 238 262 226C254 212 244 206 228 201Z" fill={AO} />
        <path d="M166 207C173 220 185 226 198 226C215 226 230 217 240 205L228 200Z" fill={AO_TOI} />
        <g fill="none" stroke={NEP} strokeWidth="1.800">
          <path d="M228 201C226 213 214 220 199 222C191 225 186 228 182 232C174.500 242 168.500 257 166 284V304" />
          <circle cx="180" cy="228" r="2.300" />
          <circle cx="184.500" cy="235" r="2.300" />
        </g>

        <path d="M209 196L229 193V197C224 205 217 208 209 209Z" fill={DA_BONG} />
        <g data-testid="dau" style={nhip(`${viec}-dau`, vong)}>
          <ellipse cx="143" cy="166" rx="7.500" ry="14" fill={DA_BONG} transform="rotate(-10 143 166)" />
          <ellipse cx="253.500" cy="164.500" rx="10" ry="16" fill={DA_BONG} transform="rotate(12 253.500 164.500)" />
          <path d="M141 160C142 166 144 170 146 173M249 172C248 163 252 156 258 158C257 165 254 170 249 172" fill="none" stroke={DA_NET} strokeWidth="1.500" />
          <path d="M158 77C170 61 224 58 243 83Z" fill={TOC} />
          <path d="M145 124C143 145 146 165 146 178C147 196 163 206 188 207C215 208 236 197 244 180C249 165 247 140 240 122L186 106Z" fill={DA} />
          <path d="M242 158C243 184 232 200 209 205.500C227 203 239 193 244 180C247 171 247 160 246 150Z" fill={DA_BONG} />
          <path
            d="M139 142C139 134 142 128 147 125C143 140 144 152 146 164C142 156 139 150 139 142ZM234 123C246 128 258 136 257.500 148C252 148 249 151 248 153L243 165L241 148C237 142 235 134 234 123Z"
            fill={TOC}
          />
          <path
            d="M138.500 143C129 138 128 130 129 122C129 105 129 97 134 90C150 76 172 70.500 194 70.500C222 70.500 268 84 268 107C269 118 268 128 266 138C264 143 261 146 257 147C260 140 246 130 234 125L186 110L150 125C141 129 138 135 138.500 143Z"
            fill={KHAN}
          />
          <path
            d="M130 134C135 114 157 104 177 103C205 98 254 111 266 138C264 143 261 146 257 147C260 140 246 130 234 125L186 110L150 125C141 129 138 135 138.500 143C133 140 131 137 130 134Z"
            fill={KHAN_TOI}
          />
          <path
            d="M136 90C150 91 163 97 177 102C200 94 222 83 244 82M131 115C136 109 141 104 148 101M236 98C243 101 248 104 252 107"
            fill="none"
            stroke={KHAN_TOI}
            strokeWidth="1.600"
          />
          <path
            d="M142 124C152 113 164 108 178 106M186 106C212 107 232 114 245 124M190 103C212 102 236 110 250 122"
            fill="none"
            stroke="#5c4040"
            strokeWidth="1.400"
          />
          <path
            d="M175 125C183 127 190 124 198 124M167 131.500C180 128 190 135 206 130M149 163L153 164.500M149 169L153 167M226 161L232 158.500M226 164.500L232 166M175 179C170 183 168 187 169 191M204 178C210 181 213 185 213 190M186 195.500H194"
            fill="none"
            stroke={DA_BONG}
            strokeWidth="1.500"
          />
          <path d="M153 146C158 141.500 164 140.500 169 142M204 140C211 138 218 139.500 223 143" fill="none" stroke={TOC} strokeWidth="5.400" />
          <path
            d="M157.500 163.500C161 158.500 168 158.500 172 162.500M205 161.500C209 156.500 217 156.500 221 161"
            fill="none"
            stroke="#380d10"
            strokeWidth="3.200"
          />
          <ellipse cx="157" cy="177" rx="8" ry="6" fill="#f99f85" />
          <ellipse cx="224" cy="174" rx="8.700" ry="6.200" fill="#f99f85" />
          <path d="M182 169.500C178 174 180 179 188 178.500" fill="none" stroke={DA_NET} strokeWidth="2.200" />
          <path d="M177 186.500C184 191.500 197 191.500 204 184.500" fill="none" stroke="#bf583a" strokeWidth="2.400" />
          <path
            d="M172 198C173 196 176 200 179 201C184 203 184 198 188 198H194C197 201 201 204 210 196C212 196 212 199 211.500 202C211 209 207 215 202 218L201 215.500C199 218 195 221 192 222.500C188 221 184 218 182 215L182 217C176 213 172 205 172 198Z"
            fill={TOC}
          />
          <path
            d="M180 209C181 212 183 215 186 217M198 208C198 212 197 215 195 217M206 206C205 209 204 211 202 213"
            fill="none"
            stroke={TOC_BONG}
            strokeWidth="1.600"
          />
        </g>
      </g>

      {/* Bàn */}
      <path d="M49 338H337V353H49Z" fill={GO_TOI} />
      <path d="M49 338H337V345H49Z" fill={GO_NET} />
      <path d="M79 282H307Q312 282 315 286L349 327H37L71 286Q74 282 79 282Z" fill={GO} />
      <path d="M37 326.500H349V336Q349 340 345 340H41Q37 340 37 336Z" fill={GO_TOI} />

      {/* Giấy và nét mực */}
      <path d="M129 318H285V321.500H129Z" fill={GO_TOI} />
      <path d="M147 287.500H270L285.500 319.500H128Z" fill="#c91322" />
      {viet && (
        <g opacity="0" style={nhip("net", VONG_VIET)}>
          <g data-testid="chu" clipPath={`url(#${khuon})`} stroke={MUC}>
            {CHU.map(({ d, rong }, i) => (
              <path key={d} d={d} strokeWidth={rong} style={nhip(`chu${i}`, VONG_VIET, "step-end infinite")} />
            ))}
          </g>
        </g>
      )}

      {/* Gác bút */}
      <path d="M289 304H296C297 309 303 309 304 304H309C310 309 316 309 317 304H323V315H289Z" fill={GO_TOI} stroke={GO_NET} strokeWidth="1.500" />
      <use href={`#${but}`} transform="translate(321 322) rotate(-40) scale(.9 .62)" style={viet ? AN_KHI_CHAY : undefined} />

      {/* Nghiên */}
      <path d="M72 295V306A28.300 9.500 0 0 0 128.600 306V295Z" fill="#33211f" />
      <ellipse cx="100.300" cy="295" rx="28.300" ry="9.500" fill="#65514e" />
      <ellipse cx="100.300" cy="295.500" rx="23.500" ry="7" fill="#3b2827" />
      <ellipse cx="100.300" cy="297" rx="20" ry="5" fill={MUC} />
      <path d="M112 299C108 301 102 301.500 97 301" fill="none" stroke="#65514e" strokeWidth="1.400" />
      {viet && (
        <g style={HIEN_KHI_CHAY}>
          <path d="M58 311L66 307L102 312V320L94 324L58 318Z" fill={KHAN_TOI} />
          <path d="M58 311L66 307L102 312L94 316.500Z" fill="#5a4443" />
        </g>
      )}

      {/* Tay giữ giấy: tay áo theo thân, bàn tay nằm yên trên giấy */}
      <g style={than}>
        {/* Vai bên này nâng lên khi tay dạt ra, vá cho đường vai liền */}
        {viet && <path d="M243 207.500C254 210.500 265 218 275 232L256 242Z" fill={AO} />}
        <g transform={giuGiay}>
          <path d="M248 236L262 226C270 238 279 252 281.500 268C283 281 279 289 271 293.500C266 295.500 258 294 252 291L236 274Z" fill={AO} />
          <path
            d="M275.900 249.800C278.500 255.500 280.500 261.600 281.500 268C283 281 279 289 271 293.500L266 294.500L262 288C275 280 279 265 275.900 249.800Z"
            fill={AO_TOI}
          />
          <path d="M240 232C241 244 243 254 245 263L236 274M245 263C251 258 258 257 266 259" fill="none" stroke={NEP} strokeWidth="1.800" />
          <path d="M235 274.500C246 272 256 278 262 286C267 290 267 294 264 294.500C259 295 254 292 252 290Z" fill={NEP} />
        </g>
      </g>
      <g transform={giuGiay}>
        <path d="M221 291C221 300 229 306 241 305C250 304 256 299 255 293L250 288Z" fill="#a00c1b" />
        <path
          d="M219.500 289C219 285 228 282 233 278C241 273 251 276 256 282L261 286C258 288 258 291 254 292.500C250 294 248 298 246 300C244 302 241 302 240.500 299.500C239 303 234 303 233 299.500C231 302 226 301 226 297C222 298 221 294 222 290C221 291 220 290 219.500 289Z"
          fill={DA}
        />
        <path
          d="M229 281C225 284 222 287 222 291M234.500 283C230 287 227 292 226 297M240.500 286C237 290 234 295 233 299.500M246.500 290C244 293 241.500 296 240.500 299.500"
          fill="none"
          stroke={DA_NET}
          strokeWidth="1.400"
        />
      </g>

      {/*
        Cánh tay: bắp tay, khuỷu, cẳng tay, miệng ống áo, rồi bàn tay mọc ra từ đó.
        Viền chỉ vẽ ở chỗ tay đè lên thân áo, nên mép ngoài cánh tay liền với đường vai.
      */}
      <g style={than}>
        <g clipPath={`url(#${than0})`}>
          <g data-testid="vien-tay" fill={NEP} stroke={NEP} strokeWidth="3" style={nhip(`${viec}-nguoc`, vong)}>
            <path d={`M-17 4H17L17.500 ${DAI_KHUC}H-17.500Z`} style={khuc("bap")} />
            <circle r="17.500" style={khuc("khuyu")} />
            <path d={`M-17.500 0H17.500L18 ${DAI_KHUC}H-18Z`} style={khuc("cang")} />
          </g>
        </g>
      </g>
      <g fill={AO} data-testid="canh-tay">
        <g style={than}>
          <circle cx={VAI.x} cy={VAI.y} r="17" />
        </g>
        <path d={`M-17 0H17L17 ${DAI_KHUC}H-17Z`} style={khuc("bap")} />
        <circle r="17" style={khuc("khuyu")} />
        <path d={`M-17 0H17L17.500 ${DAI_KHUC}H-17.500Z`} style={khuc("cang")} />
        {/* Lớp tay áo sáng phủ lên khi viết, thêm nếp ở mép trên cẳng tay để tách khỏi bắp tay */}
        {viet && (
          <g data-testid="tay-sang" fill={AO_SANG} opacity="0" style={nhip("sang", VONG_VIET)}>
            <path d={`M-17 0H17L17 ${DAI_KHUC}H-17Z`} fill={`url(#${tayAo})`} style={khuc("bap")} />
            <circle r="17" style={khuc("khuyu")} />
            <path d={`M-17 0H17L17.500 ${DAI_KHUC}H-17.500Z`} style={khuc("cang")} />
            <path d={`M16.500 9L17 ${DAI_KHUC}`} fill="none" stroke={NEP} strokeWidth="1.800" style={khuc("cang")} />
            <ellipse rx="17.500" ry="7" style={khuc("co")} />
          </g>
        )}
        <g style={khuc("co")}>
          {!viet && <ellipse rx="17.500" ry="7" />}
          <ellipse rx="15.500" ry="5.500" fill={NEP} />
        </g>
      </g>

      {/* Bàn tay mài, từ sau ra trước: lòng bàn tay, thỏi mực, đầu ngón tay */}
      {!viet && (
        <g style={{ ...YEN.tay, ...nhip("mai-tay", VONG_MAI) }}>
          {LONG_BAN_TAY}
          <path d="M-17-64L-13-66.500H-4L5-3C2 0-6 1-8-1Z" fill={KHAN} />
          <path d="M-13-66.500H-4L-3-60L-12-59Z" fill="#6a5250" />
          {NGON_TAY}
        </g>
      )}

      {/* Bàn tay chấm và bàn tay viết cầm chung một cây bút, lật quanh cán bút */}
      {viet && (
        <g style={nhip("viet-tay", VONG_VIET)}>
          <g style={nhip("hien-cham", VONG_VIET, "step-end infinite")}>
            <g style={nhip("viet-lat-cham", VONG_VIET)}>
              <g transform={`rotate(${-GOC_CHAM})`}>{LONG_BAN_TAY}</g>
            </g>
          </g>
          <g opacity="0" style={nhip("hien-viet", VONG_VIET, "step-end infinite")}>
            <g style={nhip("viet-lat-viet", VONG_VIET)}>
              <path
                d="M146 253C151 251 156.500 254 157 259.500C157 265 154 268.500 149 268Z"
                fill={DA}
                stroke={DA_NET}
                strokeWidth="1.200"
                transform={DAT_TAY_VIET}
              />
            </g>
          </g>
          <use data-testid="but-viet" href={`#${but}`} />
          <g style={nhip("hien-cham", VONG_VIET, "step-end infinite")}>
            <g style={nhip("viet-lat-cham", VONG_VIET)}>
              <g transform={`rotate(${-GOC_CHAM})`}>{NGON_TAY}</g>
            </g>
          </g>
          <g opacity="0" style={nhip("hien-viet", VONG_VIET, "step-end infinite")}>
            <g style={nhip("viet-lat-viet", VONG_VIET)}>
              <g transform={DAT_TAY_VIET}>
                <path
                  d="M124.500 266C124 260 126 255 130 254C132 250.500 137 249.500 141 251.500C145 256.500 153 263 151 268C151 270 149.500 271 148 271C148 274.500 146 275.500 143.500 275.500C142 279 139 280.500 135 279.500C129 280 125 275 124.500 266Z"
                  fill={DA}
                />
                <path
                  d="M135 258C140 263 144 267 148 271M131 265C135.500 270 139 273 143.500 275.500M129.500 272C131.500 275 133 277.500 135 279.500M141 251.500C145 256.500 153 263 151 268C151 270 149.500 271 148 271"
                  fill="none"
                  stroke={DA_NET}
                  strokeWidth="1.400"
                />
              </g>
            </g>
          </g>
        </g>
      )}

      {raiCanh(CANH_TRUOC)}
    </svg>
  );
}
