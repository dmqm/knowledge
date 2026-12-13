// scripts/icons.mjs — 站点图标(apple-touch-icon 180 / icon-192 / icon-512)生成器
//
// 零依赖：只用 node:zlib、node:fs、node:path。PNG 由本文件手写编码
// (IHDR + IDAT + IEND，CRC32 自实现)，4× 超采样后盒式下采样。
// 不写 tIME 等时间块，同一输入产生字节一致的结果。
//
// 几何常量是人读的契约：public/favicon.svg 里每个坐标都能对上这里的常量，
// 改这里必须同步改 SVG(反之亦然)。对应 design.md
// 「图标由 scripts/icons.mjs 程序化生成」一节。
//
// 用法：
//   node scripts/icons.mjs           # 生成 public/ 下三个 PNG
//   node scripts/icons.mjs --check   # 只读自检(尺寸/RGBA/四角 alpha/16px 中缝)

import { deflateSync, inflateSync } from 'node:zlib';
import { readFileSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const PUBLIC = path.join(ROOT, 'public');

// ── 几何（64 单位基准，与 favicon.svg 的 viewBox="0 0 64 64" 同尺度）──────────
const CANVAS = 64;
const RADIUS = 14.08; // 22% 圆角，SVG 里是 <rect rx="14.08">
const SPINE_LEFT = 29.5; // 中缝左边界；34.5 - 29.5 = 5/64 ≥ 4/64
const SPINE_RIGHT = 34.5;
// 左书页轮廓（三次贝塞尔），右书页 = 以 x=32 镜像。SVG 里是同一串 d=
const LEFT_PAGE = [
  ['M', [29.5, 24.6]],
  ['C', [23.0, 19.4, 17.5, 17.8, 14.0, 18.6]],
  ['C', [12.9, 18.9, 11.8, 19.8, 11.8, 21.2]],
  ['L', [11.8, 40.4]],
  ['C', [11.8, 41.8, 12.9, 42.7, 14.0, 43.0]],
  ['C', [17.5, 43.8, 23.0, 47.4, 29.5, 48.6]],
];
// 右上书签（V 形缺口朝上），SVG 里是 d="M38.4 9.6h5v21.2l-2.5-3.6-2.5 3.6z"
const RIBBON = [
  [38.4, 9.6],
  [43.4, 9.6],
  [43.4, 30.8],
  [40.9, 27.2],
  [38.4, 30.8],
];

// ── 颜色（与 favicon.svg 一致：蓝系渐变 + 顶部白色 sheen + 琥珀色书签）────────
const GRAD = {
  from: [6, 2],
  to: [58, 63],
  stops: [
    [0, [125, 177, 252]], // #7db1fc
    [0.45, [59, 130, 246]], // #3b82f6
    [1, [67, 56, 202]], // #4338ca
  ],
};
const SHEEN = { alpha: 0.3, end: 0.58 };
const RIBBON_RGB = [251, 191, 36]; // #fbbf24
// maskable 图标四角必须不透明，所以满幅底 = 同一渐变压暗(保持色相，不加新色)：
// SVG 里对应「bg 渐变 + 55% 黑色叠加」，即 ×0.45。
const BACKDROP_SCALE = 0.45;
const SS = 4; // 每轴 4× 超采样

// ── 光栅化 ────────────────────────────────────────────────────────────────────

function flatten(cmds, mirror = false) {
  const pts = [];
  const push = (x, y) => pts.push([mirror ? CANVAS - x : x, y]);
  let cur = [0, 0];
  for (const [op, a] of cmds) {
    if (op === 'M' || op === 'L') {
      cur = [a[0], a[1]];
      push(cur[0], cur[1]);
    } else if (op === 'C') {
      const [x1, y1, x2, y2, x3, y3] = a;
      const n = 24;
      for (let i = 1; i <= n; i++) {
        const t = i / n;
        const u = 1 - t;
        push(
          u * u * u * cur[0] + 3 * u * u * t * x1 + 3 * u * t * t * x2 + t * t * t * x3,
          u * u * u * cur[1] + 3 * u * u * t * y1 + 3 * u * t * t * y2 + t * t * t * y3,
        );
      }
      cur = [x3, y3];
    }
  }
  return pts;
}

// 奇偶规则扫描线填充，写出到 W×W 的 0/1 掩码（W 为超采样分辨率）
function fillPolygon(mask, W, pts) {
  const scale = W / CANVAS;
  for (let y = 0; y < W; y++) {
    const py = (y + 0.5) / scale;
    const xs = [];
    for (let i = 0; i < pts.length; i++) {
      const a = pts[i];
      const b = pts[(i + 1) % pts.length];
      if ((a[1] <= py && b[1] > py) || (b[1] <= py && a[1] > py)) {
        xs.push(a[0] + ((py - a[1]) / (b[1] - a[1])) * (b[0] - a[0]));
      }
    }
    xs.sort((p, q) => p - q);
    for (let i = 0; i + 1 < xs.length; i += 2) {
      const x0 = Math.max(0, Math.ceil(xs[i] * scale - 0.5));
      const x1 = Math.min(W - 1, Math.floor(xs[i + 1] * scale - 0.5));
      for (let x = x0; x <= x1; x++) mask[y * W + x] = 1;
    }
  }
}

function roundRectMask(W) {
  const scale = W / CANVAS;
  const mask = new Uint8Array(W * W);
  const r = RADIUS;
  for (let y = 0; y < W; y++) {
    const py = (y + 0.5) / scale;
    const qy = Math.max(r - py, py - (CANVAS - r), 0);
    for (let x = 0; x < W; x++) {
      const px = (x + 0.5) / scale;
      const qx = Math.max(r - px, px - (CANVAS - r), 0);
      if (qx * qx + qy * qy <= r * r) mask[y * W + x] = 1;
    }
  }
  return mask;
}

function bgAt(u, v) {
  const dx = GRAD.to[0] - GRAD.from[0];
  const dy = GRAD.to[1] - GRAD.from[1];
  const t = Math.min(
    1,
    Math.max(0, ((u - GRAD.from[0]) * dx + (v - GRAD.from[1]) * dy) / (dx * dx + dy * dy)),
  );
  const s = GRAD.stops;
  for (let i = 1; i < s.length; i++) {
    if (t <= s[i][0]) {
      const k = (t - s[i - 1][0]) / (s[i][0] - s[i - 1][0]);
      return [0, 1, 2].map((c) => s[i - 1][1][c] + (s[i][1][c] - s[i - 1][1][c]) * k);
    }
  }
  return s[s.length - 1][1].slice();
}

function sheenAt(v) {
  const t = v / CANVAS;
  if (t >= SHEEN.end) return 0;
  return SHEEN.alpha * (1 - t / SHEEN.end);
}

function render(size) {
  const W = size * SS;
  const scale = W / CANVAS;
  const plate = roundRectMask(W);
  const left = new Uint8Array(W * W);
  const right = new Uint8Array(W * W);
  const ribbon = new Uint8Array(W * W);
  fillPolygon(left, W, flatten(LEFT_PAGE, false));
  fillPolygon(right, W, flatten(LEFT_PAGE, true));
  fillPolygon(ribbon, W, RIBBON);

  const acc = new Float64Array(size * size * 3);
  for (let y = 0; y < W; y++) {
    const v = (y + 0.5) / scale;
    const rowOut = ((y / SS) | 0) * size;
    for (let x = 0; x < W; x++) {
      const u = (x + 0.5) / scale;
      const i = y * W + x;
      let [r, g, b] = bgAt(u, v);
      if (plate[i]) {
        const sa = sheenAt(v);
        if (sa > 0) {
          r += (255 - r) * sa;
          g += (255 - g) * sa;
          b += (255 - b) * sa;
        }
        if (left[i]) {
          r = 255;
          g = 255;
          b = 255;
        } else if (right[i]) {
          r += (255 - r) * 0.86; // 右页半透明，保留一点纵深
          g += (255 - g) * 0.86;
          b += (255 - b) * 0.86;
        }
        if (ribbon[i]) {
          [r, g, b] = RIBBON_RGB;
        }
      } else {
        r *= BACKDROP_SCALE;
        g *= BACKDROP_SCALE;
        b *= BACKDROP_SCALE;
      }
      const o = (rowOut + ((x / SS) | 0)) * 3;
      acc[o] += r;
      acc[o + 1] += g;
      acc[o + 2] += b;
    }
  }

  const n = size * size;
  const k = SS * SS;
  const rgba = Buffer.alloc(n * 4);
  for (let i = 0; i < n; i++) {
    rgba[i * 4] = Math.round(acc[i * 3] / k);
    rgba[i * 4 + 1] = Math.round(acc[i * 3 + 1] / k);
    rgba[i * 4 + 2] = Math.round(acc[i * 3 + 2] / k);
    rgba[i * 4 + 3] = 255; // 满幅不透明：maskable 图标四角不依赖透明留白
  }
  return { width: size, height: size, data: rgba };
}

// ── PNG 编码 / 解码（只依赖 node:zlib）──────────────────────────────────────

const CRC_TABLE = (() => {
  const t = new Uint32Array(256);
  for (let n = 0; n < 256; n++) {
    let c = n;
    for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
    t[n] = c >>> 0;
  }
  return t;
})();

function crc32(buf) {
  let c = 0xffffffff;
  for (let i = 0; i < buf.length; i++) c = CRC_TABLE[(c ^ buf[i]) & 0xff] ^ (c >>> 8);
  return (c ^ 0xffffffff) >>> 0;
}

function chunk(type, data) {
  const head = Buffer.alloc(8);
  head.writeUInt32BE(data.length, 0);
  head.write(type, 4, 'latin1');
  const crc = Buffer.alloc(4);
  crc.writeUInt32BE(crc32(Buffer.concat([head.subarray(4), data])), 0);
  return Buffer.concat([head, data, crc]);
}

function encodePng({ width, height, data }) {
  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(width, 0);
  ihdr.writeUInt32BE(height, 4);
  ihdr[8] = 8; // bit depth
  ihdr[9] = 6; // color type 6 = RGBA
  ihdr[10] = 0; // compression
  ihdr[11] = 0; // filter
  ihdr[12] = 0; // interlace
  const stride = width * 4;
  const raw = Buffer.alloc((stride + 1) * height);
  for (let y = 0; y < height; y++) {
    raw[y * (stride + 1)] = 0; // filter none
    data.copy(raw, y * (stride + 1) + 1, y * stride, (y + 1) * stride);
  }
  // 不写 tIME/gAMA 等附带块，保证两次运行字节一致
  return Buffer.concat([
    Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]),
    chunk('IHDR', ihdr),
    chunk('IDAT', deflateSync(raw, { level: 9 })),
    chunk('IEND', Buffer.alloc(0)),
  ]);
}

function decodePng(buf) {
  const SIG = [137, 80, 78, 71, 13, 10, 26, 10];
  for (let i = 0; i < 8; i++) if (buf[i] !== SIG[i]) throw new Error('不是 PNG 文件');
  let off = 8;
  let ihdr = null;
  const idat = [];
  while (off + 8 <= buf.length) {
    const len = buf.readUInt32BE(off);
    const type = buf.toString('latin1', off + 4, off + 8);
    const data = buf.subarray(off + 8, off + 8 + len);
    if (type === 'IHDR') {
      ihdr = {
        width: data.readUInt32BE(0),
        height: data.readUInt32BE(4),
        bitDepth: data[8],
        colorType: data[9],
      };
    } else if (type === 'IDAT') idat.push(data);
    else if (type === 'tIME') throw new Error('PNG 含 tIME 时间块，无法字节复现');
    else if (type === 'IEND') break;
    off += 12 + len;
  }
  if (!ihdr) throw new Error('缺少 IHDR');
  if (ihdr.bitDepth !== 8 || ihdr.colorType !== 6) throw new Error('期望 8bit RGBA');
  const raw = inflateSync(Buffer.concat(idat));
  const bpp = 4;
  const stride = ihdr.width * bpp;
  const out = Buffer.alloc(stride * ihdr.height);
  for (let y = 0; y < ihdr.height; y++) {
    const f = raw[y * (stride + 1)];
    const line = raw.subarray(y * (stride + 1) + 1, (y + 1) * (stride + 1));
    const cur = out.subarray(y * stride, (y + 1) * stride);
    const prev = y > 0 ? out.subarray((y - 1) * stride, y * stride) : Buffer.alloc(stride);
    for (let i = 0; i < stride; i++) {
      const a = i >= bpp ? cur[i - bpp] : 0;
      const b = prev[i];
      const c = i >= bpp ? prev[i - bpp] : 0;
      let v = line[i];
      if (f === 1) v += a;
      else if (f === 2) v += b;
      else if (f === 3) v += (a + b) >> 1;
      else if (f === 4) {
        const p = a + b - c;
        const pa = Math.abs(p - a);
        const pb = Math.abs(p - b);
        const pc = Math.abs(p - c);
        v += pa <= pb && pa <= pc ? a : pb <= pc ? b : c;
      } else if (f !== 0) throw new Error(`未知过滤器类型 ${f}`);
      cur[i] = v & 255;
    }
  }
  return { ...ihdr, data: out };
}

function pixel(img, x, y) {
  const o = (y * img.width + x) * 4;
  return [img.data[o], img.data[o + 1], img.data[o + 2], img.data[o + 3]];
}

// 最近邻缩放到 n×n（模拟 16px 标签页渲染）
function nearest(img, n) {
  const out = { width: n, height: n, data: Buffer.alloc(n * n * 4) };
  for (let y = 0; y < n; y++) {
    const sy = Math.min(img.height - 1, Math.floor(((y + 0.5) * img.height) / n));
    for (let x = 0; x < n; x++) {
      const sx = Math.min(img.width - 1, Math.floor(((x + 0.5) * img.width) / n));
      const so = (sy * img.width + sx) * 4;
      const do_ = (y * n + x) * 4;
      img.data.copy(out.data, do_, so, so + 4);
    }
  }
  return out;
}

// ── 主流程 ───────────────────────────────────────────────────────────────────

const TARGETS = [
  ['apple-touch-icon.png', 180],
  ['icon-192.png', 192],
  ['icon-512.png', 512],
];

function colorTypeName(t) {
  return { 0: 'gray', 2: 'RGB', 4: 'gray+alpha', 6: 'RGBA' }[t] || `type ${t}`;
}

function generate() {
  for (const [name, size] of TARGETS) {
    const png = encodePng(render(size));
    writeFileSync(path.join(PUBLIC, name), png);
    console.log(`public/${name}  ${size}x${size}  RGBA  ${png.length} bytes`);
  }
  console.log('中缝宽度 5/64(29.5→34.5)，圆角 14.08/64(22%)，前景在中心 80% 安全圆内');
}

function check() {
  const problems = [];
  const images = new Map();
  for (const [name, size] of TARGETS) {
    const file = path.join(PUBLIC, name);
    const buf = readFileSync(file);
    const img = decodePng(buf);
    images.set(name, img);
    const okSize = img.width === size && img.height === size;
    console.log(
      `${name}: ${img.width}x${img.height} ${colorTypeName(img.colorType)} bitDepth=${img.bitDepth} ` +
        `${buf.length} bytes ${okSize ? 'OK' : '尺寸不符'}`,
    );
    if (!okSize) problems.push(`${name} 尺寸应为 ${size}`);
    const corners = [
      ['左上', 0, 0],
      ['右上', img.width - 1, 0],
      ['左下', 0, img.height - 1],
      ['右下', img.width - 1, img.height - 1],
    ];
    for (const [label, x, y] of corners) {
      const px = pixel(img, x, y);
      console.log(`  ${label}角 rgba(${px.join(',')})`);
      if (px[3] !== 255) problems.push(`${name} ${label}角 alpha=${px[3]}，应为 255`);
    }
  }

  // 中缝实际像素宽度（icon-512 中间一行，按「不够白即中缝」判断）
  const big = images.get('icon-512.png');
  const midY = big.height >> 1;
  const midX = big.width >> 1;
  const isPage = (px) => Math.min(px[0], px[1], px[2]) >= 200;
  let lo = midX;
  while (lo > 0 && !isPage(pixel(big, lo - 1, midY))) lo -= 1;
  let hi = midX;
  while (hi < big.width - 1 && !isPage(pixel(big, hi + 1, midY))) hi += 1;
  const measured = hi - lo + 1;
  const expected = (SPINE_RIGHT - SPINE_LEFT) * (big.width / CANVAS);
  console.log(`icon-512 中缝实测 ${measured}px（期望 ${expected}px）`);
  if (Math.abs(measured - expected) > 1) problems.push('icon-512 中缝宽度偏离几何常量');

  // 16×16 最近邻：中缝列 vs 书页列
  const small = nearest(images.get('icon-192.png'), 16);
  const unit = CANVAS / 16; // 每个小像素 = 4 单位
  const row = 9; // y≈36 单位，位于书页中部
  const pageCol = Math.floor((11.8 + SPINE_LEFT) / 2 / unit); // 左页中线
  const spineCol = Math.floor((SPINE_LEFT + SPINE_RIGHT) / 2 / unit); // 中缝中线
  const pp = pixel(small, pageCol, row);
  const sp = pixel(small, spineCol, row);
  const diff = Math.max(...[0, 1, 2].map((c) => Math.abs(pp[c] - sp[c])));
  console.log(
    `16px: 书页列(${pageCol}) rgba(${pp.join(',')}) vs 中缝列(${spineCol}) rgba(${sp.join(',')}) 最大通道差 ${diff}`,
  );
  const line = [];
  for (let x = 0; x < 16; x++) line.push(`${x}:${pixel(small, x, row).slice(0, 3).join('/')}`);
  console.log(`16px 第 ${row} 行: ${line.join('  ')}`);
  if (diff <= 0) problems.push('16px 下中缝与书页无法区分');

  // 前景是否落在中心直径 80% 安全圆内（半径 25.6/64）
  const safeR = CANVAS * 0.4;
  const fg = [...flatten(LEFT_PAGE, false), ...flatten(LEFT_PAGE, true), ...RIBBON];
  let maxR = 0;
  let maxAt = null;
  for (const [x, y] of fg) {
    const r = Math.hypot(x - CANVAS / 2, y - CANVAS / 2);
    if (r > maxR) {
      maxR = r;
      maxAt = [x.toFixed(2), y.toFixed(2)];
    }
  }
  console.log(`前景最远点距中心 ${maxR.toFixed(2)}/64（安全半径 ${safeR}，点 ${maxAt.join(',')}）`);
  if (maxR > safeR) problems.push('前景越出中心 80% 安全圆');

  // SVG 与脚本同源：常量漂移兜底
  const svg = readFileSync(path.join(PUBLIC, 'favicon.svg'), 'utf8');
  for (const needle of [
    `rx="${RADIUS}"`,
    'M29.5 24.6',
    'C12.9 18.9 11.8 19.8 11.8 21.2',
    'M38.4 9.6h5v21.2l-2.5-3.6-2.5 3.6z',
    'role="img"',
    'aria-label="学习中心"',
  ]) {
    if (!svg.includes(needle)) problems.push(`favicon.svg 找不到同源常量: ${needle}`);
  }
  console.log(`favicon.svg 同源常量检查: ${problems.length === 0 ? 'OK' : '有偏差'}`);

  if (problems.length) {
    console.error(`\n自检失败:\n- ${problems.join('\n- ')}`);
    process.exitCode = 1;
    return;
  }
  console.log('\n自检通过');
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  if (process.argv.includes('--check')) check();
  else generate();
}
