#!/usr/bin/env node
// 存量讲义迁移脚本：旧格式（整页 HTML）→ 新格式（无版式语义片段）。
//
//   node scripts/migrate-lesson.mjs --course photography --dry-run
//   node scripts/migrate-lesson.mjs --course photography
//   node scripts/migrate-lesson.mjs --all
//   node scripts/migrate-lesson.mjs --check --course photography
//
// 契约（design.md Decision 1/3、lesson-content spec「迁移保真与完成判定」）：
//   - 同一文件名原地替换（进度键是文件名，绝不改名）；
//   - 输出首个非空白内容为 `<!-- lc-lesson v1 -->`；
//   - 合法性只用 public/content-contract.js 的判定/校验/净化器，不在这里另写一套；
//   - 字数口径 = lib/scan.mjs 的 countUnits（口径见下方 copy 说明）；
//   - 幂等：已是新格式的文件跳过，`--check` 直接过。
//
// 转换流程（与 design Decision 3 一致，逐阶段函数见「阶段 1/2/3」注释）：
//   读原文 → 判旧格式 → 截 <body> → 丢 chrome（nav/kicker/toc/script/style/link）
//   → 表格 caption 上提 → 选择题（button/options/fb）改写成静态列表
//   → 类名/SVG 类/内联样式/写死颜色改写 → 净化器兜底（拆壳、去 style、平衡标签）
//   → 校验 + 字数守恒（≥98%）+ 相对链接存在 → 落盘。
//
// 与 design 的一处口径细化：字数守恒的基线取「原文剔除 chrome 之后」的正文字数，
// 而不是整页原文。原因：kicker/toc 是阅读器已知信息、按契约必须丢弃，一篇 2500 字
// 的讲义光这两块就占 2–4%，用整页字数做分母会让**合规**的转换卡在 98% 线上。
// （实测 266 个文件里有 22 个对整页原文低于 98%，对正文基线则全部 ≥100%。）
// `--dry-run` 同时打印两个数，便于人工核对。

import fs from 'node:fs/promises';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath, pathToFileURL } from 'node:url';

import {
  LESSON_FORMAT,
  LESSON_MARKER,
  detectLessonFormat,
  isAllowedElement,
  sanitizeLessonFragment,
  validateLessonFragment,
} from '../public/content-contract.js';
import { isSameOrInside, isSafeCourseId } from '../lib/safe-path.mjs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const repoRoot = path.resolve(__dirname, '..');
const contentRoot = path.resolve(repoRoot, process.env.LC_CONTENT_ROOT || './courses');

// 字数守恒下限（spec：不低于原文 98%）。
const CONSERVATION_FLOOR = 0.98;

// ---------------------------------------------------------------------------
// 文本口径：与 lib/scan.mjs 的 stripTags / countUnits 逐字同口径
// ---------------------------------------------------------------------------
//
// `lib/scan.mjs` 没有导出这两个函数，而本包不允许改它（工作单写权限只有本脚本与
// 测试）。所以这里保持**逐字复制**，并用 tests/migrate-lesson.test.mjs 的
// 「口径对照」用例对齐 readCourse() 暴露的 `words` 字段，防止两份漂移。

export function stripTags(html) {
  return html
    .replace(/<script[\s\S]*?<\/script>/gi, ' ')
    .replace(/<style[\s\S]*?<\/style>/gi, ' ')
    .replace(/<[^>]+>/g, ' ')
    .replace(/&nbsp;/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

export function countUnits(text) {
  const t = String(text || '');
  let cjk = 0;
  let latin = 0;
  let inLatin = false;
  for (const ch of t) {
    const cp = ch.codePointAt(0);
    const isCjk =
      (cp >= 0x4e00 && cp <= 0x9fff) ||
      (cp >= 0x3400 && cp <= 0x4dbf) ||
      (cp >= 0xf900 && cp <= 0xfaff) ||
      (cp >= 0x3040 && cp <= 0x30ff) ||
      (cp >= 0xac00 && cp <= 0xd7af);
    if (isCjk) {
      cjk += 1;
      inLatin = false;
      continue;
    }
    const isWordish = /[A-Za-z0-9]/.test(ch);
    if (isWordish) {
      if (!inLatin) latin += 1;
      inLatin = true;
    } else {
      inLatin = false;
    }
  }
  return cjk + latin;
}

// ---------------------------------------------------------------------------
// 转换规则表
// ---------------------------------------------------------------------------

// 阅读器已知的 chrome：整块丢弃（design Decision 1 规则 4）。
const CHROME_PATTERNS = [
  /<script\b[\s\S]*?<\/script>/gi,
  /<style\b[\s\S]*?<\/style>/gi,
  /<link\b[^>]*>/gi,
  /<meta\b[^>]*>/gi,
  /<nav\b[\s\S]*?<\/nav>/gi,
  // 讲次/课程徽标与页内目录：课程名、第 n 讲、前后讲链接都是阅读器自己渲染的。
  /<p\b[^>]*\bclass\s*=\s*["'][^"']*\bkicker\b[^"']*["'][^>]*>[\s\S]*?<\/p>/gi,
  /<p\b[^>]*\bclass\s*=\s*["'][^"']*\btoc\b[^"']*["'][^>]*>[\s\S]*?<\/p>/gi,
  // 纯排版用的表格列宽声明。
  /<colgroup\b[\s\S]*?<\/colgroup>/gi,
  /<col\b[^>]*>/gi,
];

// 非白名单元素的整元素改写（其余非白名单元素交给净化器拆壳保内容）。
// cls 为 null 表示「同名的元素一律改」（cite / figure）。
const ELEMENT_REWRITES = [
  // div.card → <aside class="lc-card">：白名单里唯一能装块级内容的容器角色。
  { tag: 'div', cls: 'card', to: 'aside', role: 'lc-card' },
  // span.pill → <mark class="lc-pill">：行内、可携带角色类、语义是「标出的术语」。
  { tag: 'span', cls: 'pill', to: 'mark', role: 'lc-pill' },
  // figure.figure / figure.photo → figure.lc-fig（figure 本身在白名单内，只换类）。
  { tag: 'figure', cls: null, to: 'figure', role: 'lc-fig' },
  // p.lede → p.lc-lede。
  { tag: 'p', cls: 'lede', to: 'p', role: 'lc-lede' },
  // span.tag（引文出处）→ em：行内强调，不发明文字。
  { tag: 'span', cls: 'tag', to: 'em' },
  // span.card-title（卡片小标题）→ b：保留「这一行是标题」的强调。
  { tag: 'span', cls: 'card-title', to: 'b' },
  // cite（引文来源）→ em。
  { tag: 'cite', cls: null, to: 'em' },
];

// SVG 辅助类 → 角色。hue 决定用哪个 `lc-svg-*`（ink 不挂类，直接 currentColor），
// alpha 是该轴的透明度；mixed 是「本轴颜色和类颜色不一致时」的近似透明度
// （一个元素只能有一个 class，另Class轴只能用 currentColor + 透明度近似）。
const SVG_STROKE_ROLES = {
  's-rule': { hue: 'line' },
  's-ink': { hue: 'ink' },
  's-muted': { hue: 'muted' },
  's-faint': { hue: 'ink', alpha: 0.45 },
  's-accent': { hue: 'accent' },
  // 存量 s-ok/s-bad 是绿/红语义色；词汇表只有 accent/danger 两档，ok 归入 muted
  // （见报告「例外清单」：用色语义有损，留给人工修订）。
  's-bad': { hue: 'danger' },
  's-ok': { hue: 'muted' },
};

const SVG_FILL_ROLES = {
  'f-surface': { hue: 'surface', mixed: 0.06 },
  'f-bg': { hue: 'surface', mixed: 0.03 },
  // wash 是 accent 的淡底：无论是否与描边同色都保持淡。
  'f-wash': { hue: 'accent', alpha: 0.14 },
  'f-rule': { hue: 'ink', alpha: 0.35 },
  'f-ink': { hue: 'ink' },
  'f-muted': { hue: 'muted', mixed: 0.35 },
  'f-accent': { hue: 'accent' },
  'f-bad': { hue: 'danger' },
  'f-ok': { hue: 'muted', mixed: 0.35 },
  // 文本类：text 元素上的 t-* 就是把 fill 设成语义色。
  't-muted': { hue: 'muted' },
  't-faint': { hue: 'ink', alpha: 0.55 },
  't-accent': { hue: 'accent' },
  't-bad': { hue: 'danger' },
  't-ok': { hue: 'muted' },
};

// hue → 承载它的 class（ink 不挂类：继承正文色）。
const HUE_CLASS = {
  line: 'lc-svg-line',
  surface: 'lc-svg-fill',
  muted: 'lc-svg-muted',
  accent: 'lc-svg-accent',
  danger: 'lc-svg-danger',
};

// 内联 style 里值得保留的 SVG 表现属性（其余都是排版，交给引擎）。
const STYLE_TO_ATTRIBUTE = new Set([
  'fill',
  'fill-opacity',
  'fill-rule',
  'stroke',
  'stroke-width',
  'stroke-opacity',
  'stroke-linecap',
  'stroke-linejoin',
  'stroke-dasharray',
  'stroke-dashoffset',
  'opacity',
  'stop-color',
  'stop-opacity',
  'font-size',
  'font-weight',
  'text-anchor',
]);

const PAINT_ATTRIBUTES = new Set(['fill', 'stroke', 'stop-color']);

// ---------------------------------------------------------------------------
// HTML 小工具（只做标记切分与属性读写，不做任何合法性判断）
// ---------------------------------------------------------------------------

const TAG_RE = /<(\/?)([a-zA-Z][^\s/>]*)((?:[^>"']|"[^"]*"|'[^']*')*?)(\/?)>/g;
const ATTRIBUTE_RE = /([^\s=/>]+)(?:\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s"'=<>`]+)))?/g;

function parseAttributes(source) {
  const out = [];
  ATTRIBUTE_RE.lastIndex = 0;
  let match;
  while ((match = ATTRIBUTE_RE.exec(String(source || '')))) {
    const rawName = match[1];
    if (!rawName || rawName === '/') continue;
    out.push({
      rawName,
      name: rawName.toLowerCase(),
      value: match[2] ?? match[3] ?? match[4] ?? null,
    });
  }
  return out;
}

function escapeAttributeValue(value) {
  return String(value).replace(/&/g, '&amp;').replace(/"/g, '&quot;');
}

function serializeTag(name, attrs, selfClosing) {
  let out = `<${name}`;
  for (const attr of attrs) {
    out += attr.value === null ? ` ${attr.rawName}` : ` ${attr.rawName}="${escapeAttributeValue(attr.value)}"`;
  }
  return `${out}${selfClosing ? ' /' : ''}>`;
}

function classTokens(attrs) {
  const found = attrs.find((attr) => attr.name === 'class');
  if (!found || found.value === null) return [];
  return String(found.value).split(/\s+/).filter(Boolean);
}

function getAttr(attrs, name) {
  return attrs.find((attr) => attr.name === name) || null;
}

function setAttr(attrs, rawName, value) {
  const name = rawName.toLowerCase();
  const existing = attrs.find((attr) => attr.name === name);
  if (existing) {
    existing.value = value;
    return;
  }
  attrs.push({ rawName, name, value });
}

function removeAttr(attrs, name) {
  const lowered = name.toLowerCase();
  for (let i = attrs.length - 1; i >= 0; i -= 1) {
    if (attrs[i].name === lowered) attrs.splice(i, 1);
  }
}

// ---------------------------------------------------------------------------
// 颜色：写死颜色 → currentColor + 由亮度推出的透明度
// ---------------------------------------------------------------------------
//
// 契约只接受 currentColor / none / url(#…)。存量里极少数内联 hex 是示意图的
// 明暗阶（如「欠曝/正常/过曝」三格），一律换成 currentColor 会糊成一块，所以按
// sRGB 相对亮度 l 映射成 fill-opacity = 1 − l：亮色 → 近乎纸色，暗色 → 深墨，
// 明暗顺序保住（深浅主题下色相随正文，不再写死）。这是有损近似，5 个文件进
// 例外清单。

const NAMED_COLORS = {
  black: [0, 0, 0],
  white: [255, 255, 255],
  gray: [128, 128, 128],
  grey: [128, 128, 128],
  silver: [192, 192, 192],
  red: [255, 0, 0],
  green: [0, 128, 0],
  blue: [0, 0, 255],
  currentcolor: null,
};

function parseColor(value) {
  const v = String(value || '').trim().toLowerCase();
  if (!v) return null;
  const hex = /^#([0-9a-f]{3,8})$/.exec(v);
  if (hex) {
    const digits = hex[1];
    if (digits.length === 3 || digits.length === 4) {
      return [0, 1, 2].map((i) => Number.parseInt(digits[i] + digits[i], 16));
    }
    if (digits.length === 6 || digits.length === 8) {
      return [0, 2, 4].map((i) => Number.parseInt(digits.slice(i, i + 2), 16));
    }
    return null;
  }
  const rgb = /^rgba?\(([^)]+)\)$/.exec(v);
  if (rgb) {
    const parts = rgb[1].split(/[\s,/]+/).filter(Boolean).slice(0, 3);
    if (parts.length < 3) return null;
    return parts.map((part) => {
      const n = part.endsWith('%') ? (Number.parseFloat(part) / 100) * 255 : Number.parseFloat(part);
      return Number.isFinite(n) ? Math.min(255, Math.max(0, n)) : null;
    });
  }
  if (Object.prototype.hasOwnProperty.call(NAMED_COLORS, v)) return NAMED_COLORS[v];
  return null;
}

function relativeLuminance(rgb) {
  if (!rgb || rgb.some((n) => n === null || Number.isNaN(n))) return null;
  const [r, g, b] = rgb.map((n) => {
    const c = n / 255;
    return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

function clamp(value, min, max) {
  return Math.min(max, Math.max(min, value));
}

// 内联 hex 的灰度示意图：画的是「亮度」本身，不能像正文墨色那样随纸张反转。
// 按原色亮度选一个固定灰阶类（引擎 CSS 直接给 fill），深浅纸面上明暗一致。
const TONE_CLASSES = ['lc-svg-tone-dark', 'lc-svg-tone-mid', 'lc-svg-tone-light'];

function toneForPaint(value) {
  const luminance = relativeLuminance(parseColor(value));
  if (luminance === null) return null;
  if (luminance <= 0.2) return TONE_CLASSES[0];
  if (luminance >= 0.55) return TONE_CLASSES[2];
  return TONE_CLASSES[1];
}

// 返回 { value, opacity }：opacity 为 null 表示不需要透明度属性。
function themedPaint(rawValue) {
  const value = String(rawValue ?? '').trim();
  if (!value) return { value, opacity: null };
  const lowered = value.toLowerCase();
  if (['none', 'inherit', 'transparent', 'context-fill', 'context-stroke', 'currentcolor'].includes(lowered)) {
    return { value: lowered === 'currentcolor' ? 'currentColor' : value, opacity: null };
  }
  if (/^url\(/i.test(value)) return { value, opacity: null };
  const luminance = relativeLuminance(parseColor(value));
  const opacity = luminance === null ? 0.5 : Number(clamp(1 - luminance, 0.06, 0.94).toFixed(2));
  return { value: 'currentColor', opacity };
}

// ---------------------------------------------------------------------------
// 阶段 1：截 <body>、丢 chrome
// ---------------------------------------------------------------------------

export function extractBody(raw) {
  const text = String(raw ?? '');
  const match = /<body\b[^>]*>([\s\S]*?)<\/body>/i.exec(text);
  if (match) return match[1];
  // 没有 <body>（理论上不该出现）时退化为整篇：先丢 doctype/html/head 外壳。
  return text
    .replace(/<!doctype[^>]*>/gi, '')
    .replace(/<head\b[\s\S]*?<\/head>/gi, '')
    .replace(/<\/?html\b[^>]*>/gi, '')
    .replace(/<\/?body\b[^>]*>/gi, '');
}

// 原文剔除 chrome 后的正文：字数守恒的分母。
function stripChrome(html) {
  let out = String(html);
  for (const pattern of CHROME_PATTERNS) out = out.replace(pattern, '\n');
  return out;
}

export function prepareLegacyBody(raw) {
  return stripChrome(extractBody(raw));
}

// ---------------------------------------------------------------------------
// 阶段 2：结构性改写（表格 caption、选择题）
// ---------------------------------------------------------------------------

// table > caption 不在白名单：文字上提为表格前的注释段落（保字数、保语义）。
function hoistTableCaption(html, counters) {
  return html.replace(
    /<table\b([^>]*)>\s*<caption\b[^>]*>([\s\S]*?)<\/caption>/gi,
    (whole, attrs, caption) => {
      const text = caption.trim();
      if (!text) return whole;
      counters.captions += 1;
      return `<p class="lc-note">${text}</p>\n<table${attrs}>`;
    },
  );
}

// 选择题：旧讲义靠 button + script 点击判分。脚本按契约必须丢弃，于是把
// 「选项按钮」转成静态列表（<ul><li>），正确答案用 <b> 标出，
// data-explain 里的解析文字转成可见段落——否则这些文字只存在于属性里，直接丢。
function rewriteQuiz(html, counters) {
  let out = html;

  // p.fb（空的反馈占位，解析文字在 data-explain 属性里）→ 可见的旁注段落。
  out = out.replace(/<p\b([^>]*)>\s*<\/p>/gi, (whole, rawAttrs) => {
    const attrs = parseAttributes(rawAttrs);
    if (!classTokens(attrs).includes('fb')) return whole;
    const explain = getAttr(attrs, 'data-explain');
    counters.feedback += 1;
    if (!explain || !String(explain.value || '').trim()) return '';
    return [
      '<p class="lc-note">',
      '<b>答案解析：</b>',
      String(explain.value).trim(),
      '</p>',
    ].join('');
  });

  // 连续的 <button>（选项）→ <ul><li>；data-correct 的选项加 <b>。
  out = out.replace(/(?:<button\b[^>]*>[\s\S]*?<\/button>\s*)+/gi, (run) => {
    const items = [];
    const buttonRe = /<button\b([^>]*)>([\s\S]*?)<\/button>/gi;
    let match;
    while ((match = buttonRe.exec(run))) {
      const attrs = parseAttributes(match[1]);
      const text = match[2].trim();
      if (!text) continue;
      const correct = /^true$/i.test(String(getAttr(attrs, 'data-correct')?.value || '').trim());
      items.push(`  <li>${correct ? `<b>${text}</b>` : text}</li>`);
    }
    if (!items.length) return '';
    counters.options += items.length;
    return `<ul>\n${items.join('\n')}\n</ul>\n`;
  });

  // 选项容器 div.options 退成普通 div（属性全丢），真正的列表由上面的 button run
  // 生成；ul.options 只剩 <li> 的行不用管，去掉旧类即可。
  out = out.replace(/<div\b([^>]*)>/gi, (whole, rawAttrs) => {
    const attrs = parseAttributes(rawAttrs);
    if (!classTokens(attrs).includes('options')) return whole;
    return '<div>';
  });

  return out;
}

// p.card-title（段落小标题）→ <p><b>…</b></p>：旧类是版式，要丢；但「这一行是
// 小标题」的强调不能丢，所以把内容包进 <b>。
function wrapCardTitleParagraphs(html, counters) {
  return html.replace(
    /<p\b([^>]*\bclass\s*=\s*["'][^"']*\bcard-title\b[^"']*["'][^>]*)>([\s\S]*?)<\/p>/gi,
    (whole, attrs, inner) => {
      const text = inner.trim();
      if (!text) return whole;
      counters.cardTitles += 1;
      return `<p${attrs}><b>${text}</b></p>`;
    },
  );
}

// 段内换行标记：<br> 不在白名单。换成空格（CJK 无影响，拉丁词不会被拼在一起）。
function rewriteBreaks(html, counters) {
  return html.replace(/<br\b[^>]*>/gi, () => {
    counters.breaks += 1;
    return ' ';
  });
}

// ---------------------------------------------------------------------------
// 阶段 3：类名 / 内联样式 / SVG 角色改写
// ---------------------------------------------------------------------------

function rewriteStyleAttribute(attrs, counters, { inSvg = false } = {}) {
  const style = getAttr(attrs, 'style');
  if (!style || style.value === null) return;
  removeAttr(attrs, 'style');
  for (const declaration of String(style.value).split(';')) {
    const index = declaration.indexOf(':');
    if (index === -1) continue;
    const prop = declaration.slice(0, index).trim().toLowerCase();
    let value = declaration.slice(index + 1).trim();
    if (!prop || !value) continue;
    if (!STYLE_TO_ATTRIBUTE.has(prop)) {
      counters.droppedStyleProps += 1;
      continue;
    }
    if (prop === 'font-size' && /^-?[\d.]+(px|pt)?$/i.test(value)) {
      value = value.replace(/(px|pt)$/i, '');
    }
    counters.styleProps += 1;
    if (PAINT_ATTRIBUTES.has(prop)) {
      if (inSvg && prop === 'fill') {
        // Keep the authored colour for one more pass: applySvgRoles decides
        // between a role hue and a fixed luminance tone. Converting here would
        // lose the brightness a grayscale schematic depends on.
        setAttr(attrs, 'fill', value);
        counters.colors += 1;
        continue;
      }
      const themed = themedPaint(value);
      setAttr(attrs, prop, themed.value);
      if (themed.opacity !== null) setAttr(attrs, `${prop}-opacity`, String(themed.opacity));
      counters.colors += 1;
      continue;
    }
    setAttr(attrs, prop, value);
  }
}

function rewritePaintAttribute(attrs, attrName, counters, { opacity = true } = {}) {
  const attr = getAttr(attrs, attrName);
  if (!attr || attr.value === null) return null;
  const themed = themedPaint(attr.value);
  if (themed.value !== attr.value) {
    attr.value = themed.value;
    counters.colors += 1;
    if (opacity && themed.opacity !== null && !getAttr(attrs, `${attrName}-opacity`)) {
      setAttr(attrs, `${attrName}-opacity`, String(themed.opacity));
    }
  }
  return attr.value;
}

// 一个元素最多挂一个 lc-svg-* 类：描边角色优先（线、边框比底色更决定图形可读性），
// 填充角色用 currentColor + 透明度近似。
function applySvgRoles(attrs, name, counters) {
  const tokens = classTokens(attrs);
  const strokeRole = tokens.map((token) => SVG_STROKE_ROLES[token]).find(Boolean) || null;
  const fillRole = tokens.map((token) => SVG_FILL_ROLES[token]).find(Boolean) || null;

  removeAttr(attrs, 'class');
  for (const attr of [...attrs]) {
    if (attr.name.startsWith('data-') || /^on[a-z]/.test(attr.name) || attr.name === 'hidden') {
      attrs.splice(attrs.indexOf(attr), 1);
    }
  }

  const rawFill = getAttr(attrs, 'fill');
  const fillTone = rawFill && rawFill.value !== null ? toneForPaint(rawFill.value) : null;
  const existingFill = rewritePaintAttribute(attrs, 'fill', counters, { opacity: !fillTone });
  const existingStroke = rewritePaintAttribute(attrs, 'stroke', counters);
  rewritePaintAttribute(attrs, 'stop-color', counters);

  const isText = name === 'text' || name === 'tspan' || name === 'textpath';

  if (strokeRole) {
    if (existingStroke === null || existingStroke === '') setAttr(attrs, 'stroke', 'currentColor');
    if (strokeRole.alpha !== undefined && !getAttr(attrs, 'stroke-opacity')) {
      setAttr(attrs, 'stroke-opacity', String(strokeRole.alpha));
    }
    counters.svgStrokes += 1;
  }

  if (fillRole) {
    if (existingFill === null || existingFill === '') setAttr(attrs, 'fill', 'currentColor');
    const mixed = fillRole.mixed === undefined ? 1 : fillRole.mixed;
    const alpha = strokeRole && strokeRole.hue !== fillRole.hue
      ? mixed
      : (fillRole.alpha === undefined ? 1 : fillRole.alpha);
    if (alpha !== 1 && !getAttr(attrs, 'fill-opacity')) {
      setAttr(attrs, 'fill-opacity', String(alpha));
    }
    counters.svgFills += 1;
  }

  // 旧课程样式表给 svg text 统一上过 ink 色；片段里没有样式表，必须显式跟随正文色。
  if (isText && !getAttr(attrs, 'fill') && existingFill === null) {
    setAttr(attrs, 'fill', 'currentColor');
  }

  const hue = strokeRole ? strokeRole.hue : fillRole ? fillRole.hue : null;
  if (hue && HUE_CLASS[hue]) {
    const className = HUE_CLASS[hue];
    setAttr(attrs, 'class', className);
    counters.svgClasses += 1;
  } else if (fillTone) {
    setAttr(attrs, 'class', fillTone);
    counters.svgClasses += 1;
  } else if (tokens.length) {
    counters.svgDroppedClasses += tokens.length;
  }
}

// 改写一个标题（body 级）类的元素。
function rewriteBlockTag(name, attrs, counters) {
  const tokens = classTokens(attrs);
  let outName = name;
  let newClass = null;

  for (const rule of ELEMENT_REWRITES) {
    if (rule.tag !== name) continue;
    if (rule.cls !== null && !tokens.includes(rule.cls)) continue;
    outName = rule.to;
    newClass = rule.role || null;
    break;
  }

  removeAttr(attrs, 'class');
  for (const attr of [...attrs]) {
    if (
      attr.name.startsWith('data-') ||
      /^on[a-z]/.test(attr.name) ||
      attr.name === 'hidden' ||
      attr.name === 'style'
    ) {
      attrs.splice(attrs.indexOf(attr), 1);
    }
  }

  // 已迁移片段里出现的 lc- 角色类原样保留（幂等路径不会走到这里，但手改文件会）。
  const keptClasses = tokens.filter((token) => token.startsWith('lc-'));
  if (newClass) keptClasses.push(newClass);
  if (keptClasses.length) setAttr(attrs, 'class', keptClasses.join(' '));
  if (newClass) counters.classesMapped += 1;
  return outName;
}

// 逐标签改写：元素改名、类映射、内联样式落到表现属性、SVG 角色着色。
//
// 行内壳元素（span 等）会被净化器「拆壳」——标签消失但内容还在。如果壳两边是
// 拉丁词（`<dt>RICE<span class="alias">Reach × …</span></dt>`），拆完会粘成
// `RICEReach`；所以在标签消失处的**词边界**补一个空格。CJK 两侧不补
// （中文排版里多余空格更碍眼），标点两侧也不补。
const INLINE_SHELL_NAMES = new Set([
  'span',
  'small',
  'label',
  'abbr',
  'time',
  'q',
  'bdi',
  'bdo',
  'data',
  'output',
  'var',
  'kbd',
  'samp',
  'u',
  's',
  'del',
  'ins',
]);

function isWordChar(ch) {
  return !!ch && /[A-Za-z0-9]/.test(ch);
}

function rewriteMarkup(html, counters) {
  let svgDepth = 0;
  const stack = []; // { oldName, newName }

  return html.replace(TAG_RE, (whole, closingMark, rawName, rawAttrs, selfMark, offset, source) => {
    const name = rawName.toLowerCase();
    const selfClosing = selfMark === '/';

    if (closingMark === '/') {
      if (name === 'svg' && svgDepth > 0) svgDepth -= 1;
      let newName = name;
      for (let i = stack.length - 1; i >= 0; i -= 1) {
        if (stack[i].oldName === name) {
          newName = stack[i].newName;
          stack.length = i;
          break;
        }
      }
      if (newName !== name) return `</${newName}>`;
      const needsSpace = INLINE_SHELL_NAMES.has(name) && isWordChar(source[offset + whole.length]);
      return `${whole}${needsSpace ? ' ' : ''}`;
    }

    const attrs = parseAttributes(rawAttrs);
    const inSvg = svgDepth > 0 || name === 'svg';

    rewriteStyleAttribute(attrs, counters, { inSvg });

    let outName = name;
    if (inSvg) {
      applySvgRoles(attrs, name, counters);
    } else {
      outName = rewriteBlockTag(name, attrs, counters);
    }

    if (name === 'svg' && !selfClosing) svgDepth += 1;
    if (!selfClosing) stack.push({ oldName: name, newName: outName });

    const unwrappedInline =
      !inSvg && outName === name && INLINE_SHELL_NAMES.has(name) && !isAllowedElement(outName);
    const prefix = unwrappedInline && isWordChar(source[offset - 1]) ? ' ' : '';
    return `${prefix}${serializeTag(outName, attrs, selfClosing)}`;
  });
}

// ---------------------------------------------------------------------------
// 转换主函数
// ---------------------------------------------------------------------------

function emptyCounters() {
  return {
    captions: 0,
    feedback: 0,
    options: 0,
    breaks: 0,
    cardTitles: 0,
    classesMapped: 0,
    svgClasses: 0,
    svgStrokes: 0,
    svgFills: 0,
    svgDroppedClasses: 0,
    styleProps: 0,
    droppedStyleProps: 0,
    colors: 0,
  };
}

// 收尾排版：去掉 body 级多余空行（不碰 <pre> 内的空行——三段以上才压）。
function tidyFragment(fragment) {
  const tidied = fragment
    .replace(/\r\n/g, '\n')
    .replace(/[ \t]+\n/g, '\n')
    .replace(/\n{3,}/g, '\n\n')
    .replace(/^\n+/, '')
    .replace(/\n+$/, '');
  // 标记后不留空行：片段开头必须是标记，紧接着就是正文。
  return `${tidied.replace(/^(<!--\s*lc-lesson\s+v1\s*-->)\n+/, '$1\n')}\n`;
}

export function convertLegacyLesson(raw) {
  const text = String(raw ?? '');
  if (detectLessonFormat(text) === LESSON_FORMAT.LESSON_V1) {
    return { status: 'already-migrated' };
  }

  const counters = emptyCounters();
  const baselineText = stripTags(prepareLegacyBody(text));
  const baselineUnits = countUnits(baselineText);
  const rawUnits = countUnits(stripTags(text));

  let body = prepareLegacyBody(text);
  body = hoistTableCaption(body, counters);
  body = rewriteQuiz(body, counters);
  body = wrapCardTitleParagraphs(body, counters);
  body = rewriteBreaks(body, counters);
  body = rewriteMarkup(body, counters);

  const sanitized = sanitizeLessonFragment(`${LESSON_MARKER}\n${body}`);
  const output = tidyFragment(sanitized);
  const units = countUnits(stripTags(output.replace(LESSON_MARKER, '')));

  const validation = validateLessonFragment(output);
  const ratio = baselineUnits === 0 ? 1 : units / baselineUnits;
  const issues = [];
  if (!validation.ok) {
    issues.push(...validation.errors.slice(0, 5).map((error) => `校验失败：${error}`));
  }
  if (ratio < CONSERVATION_FLOOR) {
    issues.push(
      `字数守恒不足：${units} / ${baselineUnits} = ${(ratio * 100).toFixed(1)}%（下限 ${CONSERVATION_FLOOR * 100}%）`,
    );
  }

  return {
    status: issues.length ? 'failed' : 'converted',
    output,
    units,
    baselineUnits,
    rawUnits,
    ratio,
    issues,
    counters,
  };
}

// ---------------------------------------------------------------------------
// 链接检查
// ---------------------------------------------------------------------------

const EXTERNAL_LINK_RE = /^(?:[a-z][a-z0-9+.-]*:|\/\/|#)/i;

function collectRelativeLinks(fragment) {
  const links = [];
  for (const match of String(fragment).matchAll(/<(a|img|source|blockquote)\b([^>]*)>/gi)) {
    const tag = match[1].toLowerCase();
    const attrs = parseAttributes(match[2]);
    const targets = [];
    if (tag === 'a') targets.push(['href', getAttr(attrs, 'href')?.value]);
    if (tag === 'img' || tag === 'source') targets.push(['src', getAttr(attrs, 'src')?.value]);
    if (tag === 'blockquote') targets.push(['cite', getAttr(attrs, 'cite')?.value]);
    if (tag === 'source') {
      const srcset = getAttr(attrs, 'srcset')?.value;
      if (srcset) {
        for (const part of String(srcset).split(',')) {
          targets.push(['srcset', part.trim().split(/\s+/)[0]]);
        }
      }
    }
    for (const [attr, value] of targets) {
      if (!value || EXTERNAL_LINK_RE.test(value)) continue;
      links.push({ tag, attr, href: value, target: value.split('#')[0] });
    }
  }
  return links;
}

async function checkLinks(fragment, filePath) {
  const problems = [];
  const dir = path.dirname(filePath);
  for (const link of collectRelativeLinks(fragment)) {
    if (!link.target) continue;
    let decoded;
    try {
      decoded = decodeURIComponent(link.target);
    } catch {
      decoded = link.target;
    }
    const resolved = path.resolve(dir, decoded);
    if (!isSameOrInside(contentRoot, resolved)) {
      problems.push(`相对链接指到内容目录之外：${link.href}`);
      continue;
    }
    try {
      await fs.access(resolved);
    } catch {
      problems.push(`相对链接目标不存在：${link.href}`);
    }
  }
  return problems;
}

// ---------------------------------------------------------------------------
// 课程/文件发现
// ---------------------------------------------------------------------------

async function listCourses() {
  const entries = await fs.readdir(contentRoot, { withFileTypes: true }).catch(() => []);
  const ids = [];
  for (const entry of entries) {
    if (!entry.isDirectory()) continue;
    if (!isSafeCourseId(entry.name)) continue;
    ids.push(entry.name);
  }
  return ids.sort();
}

async function listLessonFiles(courseId) {
  const out = [];
  for (const kind of ['lessons', 'reference']) {
    const dir = path.join(contentRoot, courseId, kind);
    let names;
    try {
      names = await fs.readdir(dir);
    } catch {
      continue;
    }
    for (const name of names.filter((n) => n.toLowerCase().endsWith('.html')).sort()) {
      if (name.startsWith('.')) continue;
      out.push({ kind, name, abs: path.join(dir, name), rel: `courses/${courseId}/${kind}/${name}` });
    }
  }
  return out;
}

// ---------------------------------------------------------------------------
// --check：结构 + 链接 + 字数守恒（基线取 git HEAD 里的旧版原文）
// ---------------------------------------------------------------------------

// 一次 git cat-file --batch 读回所有基线，避免 266 次进程启动。
function readGitBaselines(relPaths) {
  const map = new Map();
  if (!relPaths.length) return map;
  const input = relPaths.map((rel) => `HEAD:${rel}`).join('\n') + '\n';
  const result = spawnSync('git', ['cat-file', '--batch'], {
    cwd: repoRoot,
    input,
    maxBuffer: 128 * 1024 * 1024,
  });
  if (result.error || result.status !== 0 || !result.stdout) return map;

  const buffer = result.stdout;
  let offset = 0;
  for (const rel of relPaths) {
    const newline = buffer.indexOf(0x0a, offset);
    if (newline === -1) break;
    const header = buffer.slice(offset, newline).toString('utf8');
    offset = newline + 1;
    if (header.endsWith(' missing') || header.endsWith('ambiguous')) {
      map.set(rel, null);
      continue;
    }
    const size = Number.parseInt(header.split(' ').pop(), 10);
    if (!Number.isFinite(size)) break;
    map.set(rel, buffer.slice(offset, offset + size).toString('utf8'));
    offset += size + 1;
  }
  return map;
}

function baselineUnitsFor(legacyRaw) {
  if (typeof legacyRaw !== 'string') return null;
  if (detectLessonFormat(legacyRaw) === LESSON_FORMAT.LESSON_V1) return null;
  return countUnits(stripTags(prepareLegacyBody(legacyRaw)));
}

// ---------------------------------------------------------------------------
// CLI
// ---------------------------------------------------------------------------

const USAGE = `用法：
  node scripts/migrate-lesson.mjs --course <id> [--course <id> ...] [--dry-run]
  node scripts/migrate-lesson.mjs --all [--dry-run]
  node scripts/migrate-lesson.mjs --check --course <id> [...] | --all

旗标：
  --course <id>  迁移/检查指定课程，可重复
  --all          全部课程
  --dry-run      只报告，不写盘
  --check        只检查（标记、校验、字数守恒、相对链接），不写盘
`;

function parseArgs(argv) {
  const options = { courses: [], all: false, dryRun: false, check: false };
  for (let i = 0; i < argv.length; i += 1) {
    const arg = argv[i];
    if (arg === '--course') {
      const value = argv[i + 1];
      if (!value || value.startsWith('--')) throw new Error('--course 需要一个课程 id');
      options.courses.push(value);
      i += 1;
    } else if (arg === '--all') {
      options.all = true;
    } else if (arg === '--dry-run') {
      options.dryRun = true;
    } else if (arg === '--check') {
      options.check = true;
    } else if (arg === '--help' || arg === '-h') {
      options.help = true;
    } else {
      throw new Error(`未知参数：${arg}`);
    }
  }
  if (options.check && options.dryRun) throw new Error('--check 与 --dry-run 不能同时使用');
  return options;
}

function percent(ratio) {
  return `${(ratio * 100).toFixed(1)}%`;
}

async function resolveTargets(options) {
  let courseIds = options.courses;
  if (options.all) {
    const all = await listCourses();
    courseIds = options.courses.length ? [...new Set([...options.courses, ...all])] : all;
  }
  if (!courseIds.length) throw new Error('需要 --course <id> 或 --all');
  for (const id of courseIds) {
    if (!isSafeCourseId(id)) throw new Error(`课程 id 不安全：${id}`);
    const dir = path.join(contentRoot, id);
    try {
      await fs.access(dir);
    } catch {
      throw new Error(`课程不存在：${id}`);
    }
  }
  return [...new Set(courseIds)].sort();
}

async function runMigrate(options) {
  const courseIds = await resolveTargets(options);
  const failures = [];
  let converted = 0;
  let skipped = 0;

  console.log(`${options.dryRun ? '[dry-run] ' : ''}迁移讲义 → 片段（内容根 ${contentRoot}）`);
  for (const courseId of courseIds) {
    const files = await listLessonFiles(courseId);
    console.log(`\n${courseId}（${files.length} 个文件）`);
    for (const file of files) {
      const raw = await fs.readFile(file.abs, 'utf8');
      const result = convertLegacyLesson(raw);
      if (result.status === 'already-migrated') {
        skipped += 1;
        console.log(`  · ${file.kind}/${file.name}  跳过（已是新格式）`);
        continue;
      }

      const linkProblems = result.status === 'converted'
        ? await checkLinks(result.output, file.abs)
        : [];
      const issues = [...result.issues, ...linkProblems];

      if (issues.length) {
        for (const issue of issues) failures.push(`${file.rel}: ${issue}`);
        console.log(`  ✗ ${file.kind}/${file.name}  ${result.units} 字（基线 ${result.baselineUnits}）`);
        for (const issue of issues) console.log(`      - ${issue}`);
        continue;
      }

      const counter = result.counters;
      const rawRatio = result.rawUnits ? result.units / result.rawUnits : 1;
      const detail = [
        `${result.units} 字（正文基线 ${result.baselineUnits}，${percent(result.ratio)}；整页原文 ${result.rawUnits}，${percent(rawRatio)}）`,
        `类映射 ${counter.classesMapped}`,
        `SVG 类 ${counter.svgClasses}`,
        `颜色 ${counter.colors}`,
        `选项 ${counter.options}`,
        `解析 ${counter.feedback}`,
      ].join(' · ');

      if (options.dryRun) {
        console.log(`  ✓ ${file.kind}/${file.name}  ${detail}`);
        converted += 1;
        continue;
      }

      await fs.writeFile(file.abs, result.output, 'utf8');
      converted += 1;
      console.log(`  ✓ ${file.kind}/${file.name}  ${detail}`);
    }
  }

  console.log(
    `\n汇总：${options.dryRun ? '可转换' : '已转换'} ${converted} · 跳过 ${skipped} · 失败 ${failures.length}`,
  );
  if (failures.length) {
    console.log('\n失败清单：');
    for (const failure of failures) console.log(`  - ${failure}`);
    return 1;
  }
  return 0;
}

async function runCheck(options) {
  const courseIds = await resolveTargets(options);
  const targets = [];
  for (const courseId of courseIds) {
    for (const file of await listLessonFiles(courseId)) targets.push(file);
  }

  const newFormat = [];
  const failures = [];
  const notes = [];
  let legacyCount = 0;

  for (const file of targets) {
    const raw = await fs.readFile(file.abs, 'utf8');
    if (detectLessonFormat(raw) !== LESSON_FORMAT.LESSON_V1) {
      legacyCount += 1;
      failures.push(`${file.rel}: 未迁移（仍是旧格式）`);
      continue;
    }
    newFormat.push({ file, raw });
  }

  const baselines = readGitBaselines(newFormat.map((entry) => entry.file.rel));
  let withoutBaseline = 0;

  for (const { file, raw } of newFormat) {
    const problems = [];
    const hints = [];
    const validation = validateLessonFragment(raw);
    if (!validation.ok) {
      for (const error of validation.errors.slice(0, 5)) problems.push(`校验失败：${error}`);
    }
    problems.push(...(await checkLinks(raw, file.abs)));

    const baselineUnits = baselineUnitsFor(baselines.get(file.rel));
    if (baselineUnits === null) {
      withoutBaseline += 1;
      hints.push('无旧版基线（文件未提交或不在 git 仓库），字数守恒未核');
    } else {
      const units = countUnits(stripTags(raw.replace(LESSON_MARKER, '')));
      const ratio = baselineUnits === 0 ? 1 : units / baselineUnits;
      if (ratio < CONSERVATION_FLOOR) {
        problems.push(
          `字数守恒不足：${units} / ${baselineUnits} = ${percent(ratio)}（下限 ${CONSERVATION_FLOOR * 100}%）`,
        );
      }
    }

    for (const problem of problems) failures.push(`${file.rel}: ${problem}`);
    for (const hint of hints) notes.push(`${file.rel}: ${hint}`);
  }

  console.log(`检查 ${targets.length} 个文件：新格式 ${newFormat.length} · 旧格式 ${legacyCount}`);
  if (notes.length) {
    console.log(`提示 ${notes.length} 条：`);
    for (const note of notes) console.log(`  · ${note}`);
  }
  if (failures.length) {
    console.log(`\n失败 ${failures.length} 项：`);
    for (const failure of failures.filter(Boolean)) console.log(`  - ${failure}`);
    return 1;
  }
  console.log('全部通过。');
  return 0;
}

async function main() {
  let options;
  try {
    options = parseArgs(process.argv.slice(2));
  } catch (error) {
    console.error(`参数错误：${error.message}\n\n${USAGE}`);
    return 2;
  }
  if (options.help) {
    console.log(USAGE);
    return 0;
  }
  try {
    return options.check ? await runCheck(options) : await runMigrate(options);
  } catch (error) {
    console.error(`失败：${error.message}`);
    return 2;
  }
}

if (process.argv[1] && import.meta.url === pathToFileURL(path.resolve(process.argv[1])).href) {
  process.exitCode = await main();
}
