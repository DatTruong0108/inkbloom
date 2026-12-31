/**
 * Nhịp chuyển động của cảnh ông đồ. Ngòi bút dẫn đường, thân ngả theo ngòi, đầu nghiêng theo thân và trễ hơn một chút.
 * Vai đi theo thân, cánh tay nối vai với bàn tay ở cùng một mốc, nên không phần nào rời nhau.
 * Kết quả là chuỗi @keyframes, chỉ dùng transform và opacity.
 */
export const VONG_MAI = 4;
export const VONG_VIET = 10;
const BUOC = 0.05;

type Diem = { x: number; y: number };
const TAU = 2 * Math.PI;
const em = (t: number) => t * t * (3 - 2 * t);
const giua = (a: number, b: number, t: number) => a + (b - a) * t;
const kep = (t: number, a = 0, b = 1) => Math.min(b, Math.max(a, t));
const so = (n: number) => +n.toFixed(2);
/** Xoay điểm d quanh gốc một góc tính bằng độ. */
const xoayDiem = (d: Diem, goc: number): Diem => {
  const g = (goc * Math.PI) / 180;
  const [s, c] = [Math.sin(g), Math.cos(g)];
  return { x: d.x * c - d.y * s, y: d.x * s + d.y * c };
};
const cong = (a: Diem, b: Diem): Diem => ({ x: a.x + b.x, y: a.y + b.y });

/* ---------- Thân và đầu ---------- */

/** Thân ngả quanh thắt lưng, đầu nghiêng quanh cổ. */
const LUNG = { x: 215, y: 288 };
const CO = { x: 196, y: 204 };
/** `than`, `dau`: độ nghiêng (âm là về phía nghiên). `cui`: người hạ xuống bao nhiêu. */
type Dang = { than: number; dau: number; cui: number };
const quanh = (tam: Diem, goc: number, xuong: number) =>
  `translate(${tam.x}px,${so(tam.y + xuong)}px) rotate(${so(goc)}deg) translate(${-tam.x}px,${-tam.y}px)`;
/** Một điểm trên thân đang ở đâu khi thân ngả. */
const trenThan = (d: Diem, { than, cui }: Dang): Diem => cong({ x: LUNG.x, y: LUNG.y + cui }, xoayDiem({ x: d.x - LUNG.x, y: d.y - LUNG.y }, than));

const nguocThan = ({ than, cui }: Dang) => `translate(${LUNG.x}px,${LUNG.y}px) rotate(${so(-than)}deg) translate(${-LUNG.x}px,${so(-LUNG.y - cui)}px)`;

/* ---------- Khung xương cánh tay ---------- */

/**
 * Vai của tay cầm bút (bên trái hình). Đặt sát mép áo để mép ngoài cánh tay nối liền đường vai.
 * Cổ tay luôn nằm ở đầu cẳng tay, bàn tay mọc ra từ đó.
 */
export const VAI = { x: 159.5, y: 227.5 };
/** Độ dài vẽ của mỗi khúc tay, khi chạy thì kéo cho vừa. */
export const DAI_KHUC = 40;
type Tay = { vai: Diem; khuyu: Diem; co: Diem };
/** Khuỷu khi cẳng tay hướng sang trái về phía nghiên: hơi trễ xuống dưới đường nối vai với cổ tay. */
const khuyuTrai = (vai: Diem, co: Diem): Diem => ({ x: giua(vai.x, co.x, 0.5) + 1, y: giua(vai.y, co.y, 0.5) + 5 });
/** Khuỷu khi viết: chống ra ngoài, bên trái cổ tay, nên cẳng tay hướng sang phải ra giấy. */
const khuyuPhai = (vai: Diem, co: Diem): Diem => ({
  x: 99 + (co.x - 118) * 0.45 + (vai.x - VAI.x) * 0.5,
  y: 265 + (co.y - 262) * 0.45,
});

/* ---------- Mài mực ---------- */

/** Chân thỏi mực, cũng là gốc tọa độ của bàn tay mài. */
const NGHIEN = { x: 104, y: 297 };
/** Cổ tay của bàn tay mài, tính từ chân thỏi mực. */
const CO_MAI = { x: 17, y: -34 };

/** Hai vòng mài trong một chu kỳ. Thỏi mực lắc nhẹ theo đà tay. */
const gocMai = (t: number) => (t / VONG_MAI) * 2 * TAU;
const ngoiMai = (t: number): Diem => ({ x: NGHIEN.x - 2 + 7 * Math.cos(gocMai(t)), y: NGHIEN.y + 0.3 + 1.6 * Math.sin(gocMai(t)) });
const lacMai = (t: number) => 3.5 * Math.cos(gocMai(t) + 0.5);
/** Thân đưa theo tay. Đầu nghiêng chậm bằng nửa nhịp tay: một vòng ngả bên này, một vòng ngả bên kia. */
const dangMai = (t: number): Dang => ({
  than: -1.6 + 1.9 * Math.cos(gocMai(t) - 0.35),
  cui: 1 + 1.1 * Math.sin(gocMai(t) - 0.35),
  dau: -1.5 + 4 * Math.sin((t / VONG_MAI) * TAU - 0.6) - 0.8 * Math.cos(gocMai(t) - 1),
});

const tayMai = (t: number, dang = dangMai(t), ngoi = ngoiMai(t), lac = lacMai(t)): Tay => {
  const vai = trenThan(VAI, dang);
  const co = cong(ngoi, xoayDiem(CO_MAI, lac));
  return { vai, khuyu: khuyuTrai(vai, co), co };
};

/* ---------- Chấm bút và viết ---------- */

/** Ngòi bút khi bàn tay viết ở đúng tọa độ vẽ, và góc của bút trong bàn tay đó. */
export const NGOI = { x: 162, y: 312.2 };
export const GOC_VIET = -16;
/** Góc của bút trong hình vẽ bàn tay chấm. */
export const GOC_CHAM = -9;
const GOC_NGHIEN = -7;
/** Cổ tay của hai bàn tay, tính từ ngòi khi bút dựng đứng. Tay chấm có cổ tay bên phải bút, tay viết ở bên trái. */
const CO_CHAM = { x: 22, y: -31 };
const CO_VIET = { x: -21, y: -44 };

/**
 * Chữ "Xuân" nét thư pháp theo mẫu chủ dự án chọn, tọa độ theo mắt ông đồ (x sang phải, y xuống dưới).
 * NET_CHU là đường đi của ngòi bút: x, y và nửa bề rộng vệt mực, xếp đúng thứ tự viết, dấu mũ sau cùng.
 * VIEN_CHU là viền chữ thật. Vệt mực bị cắt theo viền này nên nét hiện ra đúng dáng chữ mẫu.
 */
const NET_CHU = [
  [
    [100, 115, 72],
    [150, 175, 76],
    [240, 350, 60],
    [335, 500, 56],
    [425, 575, 46],
    [550, 622, 34],
  ],
  [
    [385, 155, 82],
    [330, 235, 62],
    [255, 350, 58],
    [185, 475, 44],
    [130, 560, 40],
    [72, 616, 26],
  ],
  [
    [432, 312, 40],
    [485, 350, 56],
    [495, 415, 56],
    [540, 452, 44],
    [605, 438, 34],
    [662, 388, 40],
    [685, 430, 46],
    [695, 470, 40],
    [748, 440, 13],
  ],
  [
    [985, 298, 48],
    [935, 268, 42],
    [865, 305, 46],
    [805, 385, 40],
    [768, 465, 34],
    [790, 492, 26],
    [845, 462, 30],
    [900, 410, 34],
    [922, 345, 36],
  ],
  [
    [918, 340, 34],
    [928, 420, 40],
    [955, 478, 38],
    [1005, 470, 32],
    [1050, 432, 28],
  ],
  [
    [1000, 346, 26],
    [1055, 350, 40],
    [1085, 390, 50],
    [1078, 435, 40],
    [1130, 405, 44],
    [1205, 388, 54],
    [1225, 412, 52],
    [1200, 450, 52],
    [1235, 478, 42],
    [1310, 455, 32],
    [1392, 410, 20],
  ],
  [
    [832, 246, 30],
    [805, 235, 32],
    [850, 172, 24],
    [935, 140, 24],
    [1010, 162, 26],
    [1048, 212, 30],
    [1068, 250, 26],
  ],
];
const VIEN_CHU = [
  "516 625 522 620 545 619 548 613 514 597 464 567 414 526 362 467 293 376 288 367 290 360 316 325 320 308 329 298 333 284 343 273 383 241 413 237 425 221 425 213 411 194 413 162 408 147 398 133 379 123 363 118 353 110 341 110 333 113 322 136 317 155 301 180 271 239 257 275 249 283 244 285 229 267 222 253 215 224 214 198 218 152 215 137 206 125 196 113 190 110 149 109 134 101 117 98 105 91 93 90 84 92 80 101 78 155 81 176 92 203 104 216 116 222 127 235 162 296 207 364 209 372 207 379 157 471 117 537 110 547 101 553 102 557 112 560 113 564 100 574 88 597 81 603 82 607 88 608 105 596 147 557 168 531 202 478 222 451 239 431 245 428 252 432 265 446 286 450 295 454 303 482 331 526 365 554 386 577 459 618 466 619 478 614 505 621 512 626",
  "825 257 837 249 839 242 836 232 824 224 823 215 842 186 874 162 901 152 913 150 968 150 999 161 1016 173 1028 186 1037 205 1039 236 1043 246 1066 254 1072 248 1074 238 1068 215 1057 194 1037 166 1024 153 1006 141 978 131 930 130 886 141 877 147 864 151 832 171 802 198 790 217 786 233 788 242 794 249",
  "1241 499 1285 488 1294 481 1306 477 1349 447 1367 429 1368 422 1363 420 1356 421 1304 449 1274 453 1246 449 1241 446 1241 440 1258 416 1259 396 1249 381 1224 362 1202 359 1187 368 1173 372 1163 378 1145 381 1132 388 1115 390 1108 385 1099 353 1086 343 1033 331 1019 332 1001 339 994 342 993 348 1000 358 1017 362 1050 374 1052 387 1047 423 1036 436 994 467 984 469 972 468 961 459 953 446 948 413 948 359 934 343 914 332 909 334 902 345 896 390 878 424 867 436 822 468 795 475 782 470 778 464 778 451 782 434 791 413 802 394 822 367 845 343 876 321 902 316 935 320 950 329 958 330 966 325 972 313 980 303 996 295 999 281 994 264 980 252 954 240 923 241 907 248 892 251 872 262 834 293 802 334 756 435 755 471 758 484 762 489 774 492 783 498 795 498 808 492 856 478 887 452 894 449 901 453 924 487 940 498 960 499 985 492 1001 481 1018 478 1045 446 1053 446 1069 454 1077 455 1103 448 1134 431 1147 428 1158 421 1165 420 1169 422 1170 427 1162 444 1161 454 1172 476 1185 487 1206 498",
  "699 489 706 486 724 465 748 443 745 441 737 440 719 444 711 440 707 425 707 393 700 382 673 368 666 362 655 362 627 397 607 418 586 429 558 429 543 416 532 396 526 338 518 322 497 311 477 308 461 300 435 300 428 304 423 316 440 352 442 375 452 416 462 438 481 458 499 469 526 476 541 476 571 467 626 431 640 428 647 433 652 461 662 477 678 488",
];
/** Đặt chữ lên giấy, xoay nửa vòng cho xuôi với ông đồ. Phía gần người xem thì nở ra theo phối cảnh của tờ giấy. */
const lenGiay = (x: number, y: number): Diem => {
  const cao = 290.4 + (625 - y) * 0.05;
  return { x: 205.5 + (732 - x) * 0.0515 * (1 + (0.28 * (cao - 287.5)) / 32), y: cao };
};
/** Đổi bề rộng của mẫu sang bề rộng trên giấy. */
const CO_CHU = 0.053;
export const KHUON_CHU = VIEN_CHU.map((v) => {
  const n = v.split(" ").map(Number);
  let d = "";
  for (let i = 0; i < n.length; i += 2) {
    const p = lenGiay(n[i], n[i + 1]);
    d += `${i ? "L" : "M"}${so(p.x)} ${so(p.y)}`;
  }
  return `${d}Z`;
}).join("");
const BUOC_MUC = 1.7;
type NetMuc = { diem: Diem[]; rong: number[]; dai: number };
/** Nối các điểm bằng đường cong mềm (Catmull-Rom) rồi chia thành các chấm cách đều nhau. */
const NET: NetMuc[] = NET_CHU.map((moc) => {
  const lay = (i: number) => moc[Math.min(moc.length - 1, Math.max(0, i))];
  const tho: (Diem & { r: number })[] = [];
  for (let k = 0; k < moc.length - 1; k++)
    for (let i = k ? 1 : 0; i <= 12; i++) {
      const t = i / 12;
      const [x, y, r] = [0, 1, 2].map((c) => {
        const [a, b, d, e] = [lay(k - 1)[c], lay(k)[c], lay(k + 1)[c], lay(k + 2)[c]];
        return 0.5 * (2 * b + (d - a) * t + (2 * a - 5 * b + 4 * d - e) * t * t + (3 * b - a - 3 * d + e) * t ** 3);
      });
      tho.push({ ...lenGiay(x, y), r: r * CO_CHU });
    }
  const xa = [0];
  for (let i = 1; i < tho.length; i++) xa.push(xa[i - 1] + Math.hypot(tho[i].x - tho[i - 1].x, tho[i].y - tho[i - 1].y));
  const dai = xa[xa.length - 1];
  const n = Math.max(3, Math.round(dai / BUOC_MUC));
  const deu = Array.from({ length: n + 1 }, (_, j) => {
    const d = (j / n) * dai;
    const i = Math.max(
      1,
      xa.findIndex((v) => v >= d - 1e-9),
    );
    const p = (d - xa[i - 1]) / (xa[i] - xa[i - 1] || 1);
    const [a, b] = [tho[i - 1], tho[i]];
    return { x: giua(a.x, b.x, p), y: giua(a.y, b.y, p), r: giua(a.r, b.r, p) };
  });
  return { diem: deu, rong: deu.map((d) => d.r), dai };
});
const trenNet = ({ diem }: NetMuc, p: number): Diem => {
  const k = Math.min(diem.length - 2, Math.floor(p * (diem.length - 1)));
  const d = p * (diem.length - 1) - k;
  return { x: giua(diem[k].x, diem[k + 1].x, d), y: giua(diem[k].y, diem[k + 1].y, d) };
};
/** Đi từ a tới b và nhấc cao thêm h. Lên và xuống dốc hơn đi ngang, để ngòi không quệt vành nghiên. */
const nhac = (a: Diem, b: Diem, h: number, t: number): Diem => {
  const e = em(t);
  return { x: giua(a.x, b.x, e), y: giua(a.y, b.y, e) - h * (1 - (2 * e - 1) ** 4) };
};

/** Mốc giây. */
const ROI_NGHIEN = 1;
const VIET_TU = 2.2;
const NGHI = 0.6;
/** Đi bút: nét dài viết lâu hơn, giữa hai nét nhấc bút một quãng ngắn. */
const LICH = (() => {
  let t = VIET_TU;
  return NET.map((net, i) => {
    const truoc = NET[i - 1]?.diem.at(-1);
    if (truoc) t += 0.12 + 0.005 * Math.hypot(truoc.x - net.diem[0].x, truoc.y - net.diem[0].y);
    const tu = t;
    t += 0.2 + net.dai * 0.0165;
    return { tu, den: t };
  });
})();
const VIET_DEN = LICH[LICH.length - 1].den;
const VE_TU = VIET_DEN + NGHI;
const VE_NGHIEN = VONG_VIET - 0.35;
/** Ngắm chữ xong thì chữ mờ dần trong lúc tay về nghiên, và mất hẳn trước khi hết vòng. Vòng nào cũng bắt đầu bằng giấy trống. */
const MO_CHU = [VE_TU + 0.2, VONG_VIET - 0.25];

/** Đi trong một nét: khởi bút và thu bút chậm lại, nhưng không dừng hẳn như em(). */
const diBut = (p: number) => giua(p, em(p), 0.6);
const nguocDiBut = (q: number) => {
  let [a, b] = [0, 1];
  for (let i = 0; i < 24; i++)
    if (diBut((a + b) / 2) < q) a = (a + b) / 2;
    else b = (a + b) / 2;
  return b;
};
function ngoiViet(t: number): Diem {
  if (t <= ROI_NGHIEN) {
    // Chấm hai cái trong lòng nghiên.
    const s = Math.sin((t / ROI_NGHIEN) * Math.PI);
    return { x: NGHIEN.x - 5 * s, y: NGHIEN.y - 4 * Math.sin((t / ROI_NGHIEN) * TAU) ** 2 };
  }
  if (t < VIET_TU) return nhac(NGHIEN, NET[0].diem[0], 18, (t - ROI_NGHIEN) / (VIET_TU - ROI_NGHIEN));
  if (t <= VIET_DEN) {
    const i = LICH.findIndex((l) => t <= l.den);
    const { tu, den } = LICH[i];
    if (t >= tu) return trenNet(NET[i], diBut((t - tu) / (den - tu)));
    const [a, b] = [trenNet(NET[i - 1], 1), NET[i].diem[0]];
    return nhac(a, b, 2.5 + 0.08 * Math.hypot(a.x - b.x, a.y - b.y), (t - LICH[i - 1].den) / (tu - LICH[i - 1].den));
  }
  // Viết xong nhấc bút lên, dừng một nhịp ngắm chữ rồi mới quay về nghiên.
  const cuoi = trenNet(NET[NET.length - 1], 1);
  const cao = { x: cuoi.x - 8, y: cuoi.y - 24 };
  if (t < VE_TU) {
    const p = em(kep((t - VIET_DEN) / 0.45));
    return { x: giua(cuoi.x, cao.x, p), y: giua(cuoi.y, cao.y, p) };
  }
  return nhac(cao, NGHIEN, 10, kep((t - VE_TU) / (VE_NGHIEN - VE_TU)));
}

/** Từng chấm mực: một khúc nối hai điểm liền nhau, bo tròn hai đầu, và giây mà ngòi bút đi hết khúc đó. */
export const CHU = NET.flatMap(({ diem, rong }, i) =>
  diem.slice(1).map((b, k) => ({
    d: `M${so(diem[k].x)} ${so(diem[k].y)}L${so(b.x)} ${so(b.y)}`,
    rong: so(rong[k] + rong[k + 1]),
    luc: giua(LICH[i].tu, LICH[i].den, nguocDiBut((k + 1) / (diem.length - 1))),
  })),
);

/** Bút gần thẳng khi chấm, ngả dần khi viết, càng xa bên phải càng ngả để cán không chạm râu. */
const gocBut = (x: number) => (x < NGOI.x ? giua(GOC_NGHIEN, GOC_VIET, em(kep((x - 108) / 38))) : GOC_VIET - 14 * kep((x - NGOI.x) / 52));

/** Đuổi theo mục tiêu, trễ `tre` giây. Chạy ba vòng để đầu vòng khớp cuối vòng. */
const duoiTheo = (muc: (t: number) => number, tre: number) => {
  const n = Math.round(VONG_VIET / BUOC);
  const ds: number[] = [];
  let [a, b] = [muc(0), muc(0)];
  for (let i = 0; i <= 3 * n; i++) {
    // Hai lần đuổi nối tiếp thì lúc bắt đầu và lúc dừng đều êm.
    a += (muc(((i % n) * VONG_VIET) / n) - a) * (1 - Math.exp(-BUOC / tre));
    b += (a - b) * (1 - Math.exp(-BUOC / tre));
    if (i >= 2 * n) ds.push(b);
  }
  return (t: number) => ds[Math.round((t / VONG_VIET) * n)];
};
const theoNgang = (x: number, trai: number, giuaGiay: number, phai: number) =>
  x < 155 ? giua(trai, giuaGiay, kep((x - NGHIEN.x) / (155 - NGHIEN.x))) : giua(giuaGiay, phai, kep((x - 155) / 50));
const thanViet = duoiTheo((t) => theoNgang(ngoiViet(t).x, -5, -0.5, 3), 0.12);
const dauViet = duoiTheo((t) => (t > VIET_DEN && t < VE_TU + 0.2 ? 6 : theoNgang(ngoiViet(t).x, -5, -3.5, 3.5)), 0.17);
const cuiViet = duoiTheo((t) => (t > VIET_TU - 0.2 && t < VIET_DEN ? 2.6 : t < ROI_NGHIEN ? 2 : 0), 0.13);
const dangViet = (t: number): Dang => ({ than: thanViet(t), dau: dauViet(t), cui: cuiViet(t) });

/**
 * Bàn tay lật quanh cán bút: 1 là tay chấm, -1 là tay viết. Cổ tay chạy từ bên này sang bên kia bút cùng lúc,
 * cẳng tay quay theo, nên cả cánh tay lật như một khối. Lật lúc bút đang ở trên không.
 */
const LAT = [1.35, 1.75];
const LAT_VE = [VE_TU + 0.35, VE_TU + 0.75];
export const lat = (t: number) =>
  t < VONG_VIET / 2 ? 1 - 2 * em(kep((t - LAT[0]) / (LAT[1] - LAT[0]))) : -1 + 2 * em(kep((t - LAT_VE[0]) / (LAT_VE[1] - LAT_VE[0])));

/** Lúc quay ngang, bàn tay hẹp lại còn một nửa chứ không mất hẳn, vì nắm tay có bề dày. */
const beNgang = (p: number) => (0.5 + 0.5 * Math.max(0, p)).toFixed(3);

export function tayViet(t: number): Tay & { ngoi: Diem; goc: number } {
  const ngoi = ngoiViet(t);
  const goc = gocBut(ngoi.x);
  const p = (1 - lat(t)) / 2;
  const vai = trenThan(VAI, dangViet(t));
  const co = cong(ngoi, xoayDiem({ x: giua(CO_CHAM.x, CO_VIET.x, p), y: giua(CO_CHAM.y, CO_VIET.y, p) }, goc));
  const [a, b] = [khuyuTrai(vai, co), khuyuPhai(vai, co)];
  return { ngoi, goc, vai, khuyu: { x: giua(a.x, b.x, p), y: giua(a.y, b.y, p) }, co };
}

/* ---------- Ghi ra keyframes ---------- */

/**
 * Quay và kéo dài một ống dài `dai`, từ gốc a, sao cho đầu kia chạm b.
 * `gan` là góc ở mốc trước. Không có nó thì từ 179 độ sang -179 độ, trình duyệt sẽ quay cả vòng.
 */
const gocNoi = (a: Diem, b: Diem, gan = 0) => {
  const goc = (Math.atan2(a.x - b.x, b.y - a.y) * 180) / Math.PI;
  return goc + 360 * Math.round((gan - goc) / 360);
};
const noi = (a: Diem, b: Diem, dai: number, goc = gocNoi(a, b)) => {
  const [dx, dy] = [b.x - a.x, b.y - a.y];
  return `translate(${so(a.x)}px,${so(a.y)}px) rotate(${so(goc)}deg) scaleY(${(Math.hypot(dx, dy) / dai).toFixed(4)})`;
};
const dat = ({ x, y }: Diem) => `translate(${so(x)}px,${so(y)}px)`;
const banTay = (d: Diem, xoay: number) => `${dat(d)} rotate(${so(xoay)}deg)`;
const buong = (d: Diem, goc: number) => `${dat(d)} rotate(${so(goc)}deg)`;

/** Tư thế đứng yên, dùng khi giảm chuyển động. */
const TAY_YEN = tayMai(0, { than: 0, dau: 0, cui: 0 }, NGHIEN, 0);
export const YEN = {
  bap: { transform: noi(TAY_YEN.vai, TAY_YEN.khuyu, DAI_KHUC) },
  khuyu: { transform: dat(TAY_YEN.khuyu) },
  cang: { transform: noi(TAY_YEN.khuyu, TAY_YEN.co, DAI_KHUC) },
  co: { transform: buong(TAY_YEN.co, gocNoi(TAY_YEN.khuyu, TAY_YEN.co)) },
  tay: { transform: banTay(NGHIEN, 0) },
};

const khung = (ten: string, vong: number, kieu: (t: number) => string) => {
  const n = Math.round(vong / BUOC);
  let chu = `@keyframes ong-do-${ten}{`;
  for (let i = 0; i <= n; i++) chu += `${so((i / n) * 100)}%{transform:${kieu((i / n) * vong)}}`;
  return `${chu}}`;
};
/** Bốn phần của cánh tay. Góc cẳng tay phải nối từ mốc trước, xem gocNoi. */
const canhTay = (ten: string, vong: number, tay: (t: number) => Tay) => {
  let [cu, cu2] = [90, 90];
  return [
    khung(`${ten}-bap`, vong, (t) => noi(tay(t).vai, tay(t).khuyu, DAI_KHUC)),
    khung(`${ten}-khuyu`, vong, (t) => dat(tay(t).khuyu)),
    khung(`${ten}-cang`, vong, (t) => noi(tay(t).khuyu, tay(t).co, DAI_KHUC, (cu = gocNoi(tay(t).khuyu, tay(t).co, cu)))),
    khung(`${ten}-co`, vong, (t) => buong(tay(t).co, (cu2 = gocNoi(tay(t).khuyu, tay(t).co, cu2)))),
  ];
};
const phan = (t: number) => so((t / VONG_VIET) * 100);
/** Keyframes riêng của từng cảnh, chỉ đưa vào trang cảnh đang dùng. */
const CSS_MAI = [
  khung("mai-than", VONG_MAI, (t) => quanh(LUNG, dangMai(t).than, dangMai(t).cui)),
  khung("mai-dau", VONG_MAI, (t) => quanh(CO, dangMai(t).dau, 0)),
  khung("mai-nguoc", VONG_MAI, (t) => nguocThan(dangMai(t))),
  khung("mai-tay", VONG_MAI, (t) => banTay(ngoiMai(t), lacMai(t))),
  ...canhTay("mai", VONG_MAI, tayMai),
].join("");
const CSS_VIET = [
  khung("viet-than", VONG_VIET, (t) => quanh(LUNG, dangViet(t).than, dangViet(t).cui)),
  khung("viet-dau", VONG_VIET, (t) => quanh(CO, dangViet(t).dau, 0)),
  khung("viet-nguoc", VONG_VIET, (t) => nguocThan(dangViet(t))),
  khung("viet-tay", VONG_VIET, (t) => banTay(tayViet(t).ngoi, tayViet(t).goc)),
  ...canhTay("viet", VONG_VIET, tayViet),
  khung("viet-lat-cham", VONG_VIET, (t) => `scaleX(${beNgang(lat(t))})`),
  khung("viet-lat-viet", VONG_VIET, (t) => `scaleX(${beNgang(-lat(t))})`),
  // Lật tới giữa thì cạnh bàn tay mỏng nhất, đổi hình ở đúng lúc đó.
  ...[1, 0].map(
    (dau) =>
      `@keyframes ong-do-hien-${dau ? "cham" : "viet"}{0%,to{opacity:${dau}}${phan((LAT[0] + LAT[1]) / 2)}%{opacity:${1 - dau}}${phan((LAT_VE[0] + LAT_VE[1]) / 2)}%{opacity:${dau}}}`,
  ),
  `@keyframes ong-do-net{0%,${phan(MO_CHU[0])}%{opacity:1}${phan(MO_CHU[1])}%,to{opacity:0}}`,
  "@keyframes ong-do-an{0%,to{opacity:0}}@keyframes ong-do-hien{0%,to{opacity:1}}",
  // Tay áo sáng lên khi vắt trước ngực để viết, trở lại màu áo khi với sang nghiên.
  `@keyframes ong-do-sang{0%,${phan(LAT[1] - 0.1)}%,${phan(LAT_VE[0] - 0.05)}%,to{opacity:0}${phan(LAT[1] + 0.35)}%,${phan(LAT_VE[0] - 0.4)}%{opacity:1}}`,
  // Mỗi chấm mực hiện ra đúng lúc ngòi bút vừa đi qua.
  ...CHU.map(({ luc }, i) => `@keyframes ong-do-chu${i}{0%{opacity:0}${phan(luc)}%,to{opacity:1}}`),
].join("");
export const CSS_CANH = { mai: CSS_MAI, viet: CSS_VIET };
export const CSS_ROI =
  "@keyframes ong-do-roi{0%{opacity:0;transform:translate(-7px,calc(var(--roi) * -1)) rotate(-50deg)}15%,85%{opacity:1}50%{transform:translate(5px,0) rotate(15deg)}to{opacity:0;transform:translate(-3px,var(--roi)) rotate(70deg)}}";
