// 讲义内容契约（lesson content contract）——唯一定义与判定来源。
//
// 这个模块被三类调用方共用，所以放在 `public/`（仓库里唯一能被浏览器和 Node
// 同时 import 的位置，`route-logic.js` 是同一模式），不碰 DOM、不引依赖：
//   - 浏览器：阅读器引擎 fetch 讲义原文后用 `validateLessonFragment()` 判定、
//     `sanitizeLessonFragment()` 净化，再注入父页；
//   - Node：`server.mjs`（扫描告警）、`scripts/export.mjs`（strict 中断）、
//     `scripts/migrate-lesson.mjs`（转换与 `--check`）；
//   - 测试：`tests/content-contract.test.mjs`。
//
// 契约见 openspec/changes/reflow-reader/design.md Decision 1：
//   - 文件首个非空白内容必须是 `<!-- lc-lesson v1 -->`；
//   - 元素、属性、class 限定在白名单内；
//   - 禁止 <style>/<link>/<script>/<iframe>/<form>/<nav>、行内 style=、
//     on* 事件属性、任何非 `lc-` 前缀的 class；
//   - 内联 SVG 不依赖外部样式表，描边/填充用表现属性或 currentColor，不写死颜色。
//
// 判定逻辑只许有这一份。新增词汇请改这里的常量，不要在 server/export/引擎里
// 各写一份（重复判定就是这个 change 要消灭的病根）。

// ---------------------------------------------------------------------------
// 格式标记
// ---------------------------------------------------------------------------

export const LESSON_MARKER = '<!-- lc-lesson v1 -->';

export const LESSON_FORMAT = Object.freeze({
  LESSON_V1: 'lesson-v1',
  LEGACY: 'legacy',
});

// 容忍标记内部的多余空白与大小写（`<!--lc-lesson v1-->` 也算），但标记必须
// 出现在文件中第一个非空白位置。
const MARKER_RE = /^<!--\s*lc-lesson\s+v1\s*-->/i;

function stripBom(text) {
  return text.charCodeAt(0) === 0xfeff ? text.slice(1) : text;
}

// 文件首个非空白内容是否为 v1 标记。
export function isLessonFragment(raw) {
  const text = stripBom(String(raw ?? '')).trimStart();
  return MARKER_RE.test(text);
}

// `<!doctype …` / `<html …` 开头或完全没有标记的文件都判旧格式；旧格式继续走
// 阅读器既有的 iframe 路径，本模块只负责识别，不做任何重写。
export function detectLessonFormat(raw) {
  return isLessonFragment(raw) ? LESSON_FORMAT.LESSON_V1 : LESSON_FORMAT.LEGACY;
}

// ---------------------------------------------------------------------------
// 白名单词汇表（浏览器净化器与 Node 校验器消费同一份）
// ---------------------------------------------------------------------------

// 顶层语义元素白名单（design Decision 1 规则 2，顺序与 design 一致）。
export const ALLOWED_ELEMENTS = Object.freeze([
  'h1',
  'h2',
  'h3',
  'h4',
  'p',
  'a',
  'strong',
  'em',
  'b',
  'i',
  'code',
  'pre',
  'blockquote',
  'ul',
  'ol',
  'li',
  'dl',
  'dt',
  'dd',
  'table',
  'thead',
  'tbody',
  'tfoot',
  'tr',
  'th',
  'td',
  'figure',
  'figcaption',
  'picture',
  'source',
  'img',
  'svg',
  'hr',
  'sup',
  'sub',
  'mark',
  'details',
  'summary',
  'aside',
]);

// <svg> 内部允许的图形元素。顶层白名单只列 `svg` 本身，内部结构必须单独放行，
// 否则 design 示例里的 <rect>/<title> 都会被判非法。
export const SVG_ELEMENTS = Object.freeze([
  'svg',
  'g',
  'title',
  'desc',
  'defs',
  'marker',
  'symbol',
  'use',
  'path',
  'rect',
  'circle',
  'ellipse',
  'line',
  'polyline',
  'polygon',
  'text',
  'tspan',
  'textpath',
  'lineargradient',
  'radialgradient',
  'stop',
  'pattern',
  'clippath',
  'mask',
]);

// 单独列出来只为给出更直白的错误信息（它们在白名单之外本来也会被拒）。
export const FORBIDDEN_ELEMENTS = Object.freeze([
  'html',
  'head',
  'body',
  'meta',
  'title', // 注意：<svg> 内部的 <title> 由 SVG_ELEMENTS 放行
  'style',
  'link',
  'script',
  'iframe',
  'object',
  'embed',
  'form',
  'nav',
  'button',
  'input',
  'select',
  'textarea',
  'foreignobject',
  'template',
  'noscript',
]);

// 角色类：内容只引用、不定义；样式由阅读器引擎的 `lc-` 规则接管。
export const ROLE_CLASSES = Object.freeze([
  'lc-lede',
  'lc-fig',
  'lc-note',
  'lc-card',
  'lc-pill',
]);

// SVG 辅助类：承担原 `.s-rule/.f-wash/.f-muted` 的职责，颜色经引擎变量跟随主题。
// 迁移普查后按主控裁定扩了 2 个（上限 +2）：`lc-svg-accent`（强调/高亮）与
// `lc-svg-danger`（风险/错误）。存量 s-accent/f-accent/t-accent（约 1650 处）与
// s-bad/f-bad/t-bad（约 80 处）无法用 currentColor 表达色相，只能靠词汇表承载。
export const SVG_CLASSES = Object.freeze([
  'lc-svg-line',
  'lc-svg-fill',
  'lc-svg-muted',
  'lc-svg-accent',
  'lc-svg-danger',
  // 灰度示意图的固定明暗阶：示意图画的是「亮度」本身，不能随纸张墨色反转，
  // 所以这三类由引擎直接给 fill（见 styles.css），迁移脚本按原色亮度选档。
  'lc-svg-tone-dark',
  'lc-svg-tone-mid',
  'lc-svg-tone-light',
]);

const ALLOWED_ELEMENT_SET = new Set(ALLOWED_ELEMENTS);
const SVG_ELEMENT_SET = new Set(SVG_ELEMENTS);
const FORBIDDEN_ELEMENT_SET = new Set(FORBIDDEN_ELEMENTS);
const ROLE_CLASS_SET = new Set(ROLE_CLASSES);
const SVG_CLASS_SET = new Set(SVG_CLASSES);

// 自闭合/空元素：没有闭合标签，不允许出现 `</img>` 这类多余闭合。
export const VOID_ELEMENTS = Object.freeze(['img', 'source', 'hr']);
const VOID_ELEMENT_SET = new Set(VOID_ELEMENTS);

// `id` 仅允许出现在 <svg> 内部（marker/defs/aria 引用）与正文锚点。
export const ANCHOR_ID_ELEMENTS = Object.freeze(['a', 'h1', 'h2', 'h3', 'h4']);

// 所有白名单元素都可用的属性；`aria-*` 另外按前缀放行。
export const GLOBAL_ATTRIBUTES = Object.freeze(['class', 'id', 'role', 'lang', 'dir', 'title']);

// 非 SVG 元素的专属属性。
export const ELEMENT_ATTRIBUTES = Object.freeze({
  a: Object.freeze(['href', 'hreflang', 'rel', 'target', 'type']),
  img: Object.freeze(['src', 'alt', 'width', 'height', 'loading', 'decoding', 'srcset', 'sizes']),
  source: Object.freeze(['src', 'srcset', 'type', 'media', 'sizes', 'width', 'height']),
  ol: Object.freeze(['start', 'reversed', 'type']),
  li: Object.freeze(['value']),
  details: Object.freeze(['open']),
  blockquote: Object.freeze(['cite']),
  th: Object.freeze(['colspan', 'rowspan', 'headers', 'scope', 'abbr']),
  td: Object.freeze(['colspan', 'rowspan', 'headers', 'scope', 'abbr']),
});

// SVG 表现属性（描边/填充/透明度等），可出现在任意 SVG 元素上。
export const SVG_PRESENTATION_ATTRIBUTES = Object.freeze([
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
  'stroke-miterlimit',
  'opacity',
  'transform',
  'clip-path',
  'clip-rule',
  'mask',
  'filter',
  // 箭头标记：存量讲义 306 个内联 SVG 里 381 处 marker-end 靠它画箭头，属
  // 表现属性而非外部样式表依赖，补齐后箭头不丢（A1 白名单漏项）。
  'marker',
  'marker-start',
  'marker-mid',
  'marker-end',
  'font-family',
  'font-size',
  'font-weight',
  'text-anchor',
  'dominant-baseline',
]);

// SVG 元素专属的几何/结构属性。
export const SVG_ELEMENT_ATTRIBUTES = Object.freeze({
  svg: Object.freeze([
    'viewbox',
    'width',
    'height',
    'preserveaspectratio',
    'xmlns',
    'xmlns:xlink',
  ]),
  symbol: Object.freeze(['viewbox', 'preserveaspectratio']),
  marker: Object.freeze([
    'viewbox',
    'markerwidth',
    'markerheight',
    'refx',
    'refy',
    'orient',
    'markerunits',
    'preserveaspectratio',
  ]),
  pattern: Object.freeze([
    'viewbox',
    'width',
    'height',
    'patternunits',
    'patterncontentunits',
    'patterntransform',
  ]),
  clippath: Object.freeze(['clippathunits']),
  mask: Object.freeze(['maskunits', 'maskcontentunits', 'x', 'y', 'width', 'height']),
  use: Object.freeze(['href', 'xlink:href', 'x', 'y', 'width', 'height']),
  rect: Object.freeze(['x', 'y', 'width', 'height', 'rx', 'ry']),
  circle: Object.freeze(['cx', 'cy', 'r']),
  ellipse: Object.freeze(['cx', 'cy', 'rx', 'ry']),
  line: Object.freeze(['x1', 'y1', 'x2', 'y2']),
  path: Object.freeze(['d', 'pathlength']),
  polygon: Object.freeze(['points']),
  polyline: Object.freeze(['points']),
  text: Object.freeze([
    'x',
    'y',
    'dx',
    'dy',
    'rotate',
    'textlength',
    'lengthadjust',
  ]),
  tspan: Object.freeze(['x', 'y', 'dx', 'dy', 'rotate', 'textlength', 'lengthadjust']),
  textpath: Object.freeze(['href', 'xlink:href', 'startoffset', 'side', 'lengthadjust', 'textlength']),
  lineargradient: Object.freeze([
    'x1',
    'y1',
    'x2',
    'y2',
    'gradientunits',
    'gradienttransform',
    'spreadmethod',
    'href',
    'xlink:href',
  ]),
  radialgradient: Object.freeze([
    'cx',
    'cy',
    'r',
    'fx',
    'fy',
    'fr',
    'gradientunits',
    'gradienttransform',
    'spreadmethod',
    'href',
    'xlink:href',
  ]),
  stop: Object.freeze(['offset', 'stop-color', 'stop-opacity']),
});

const GLOBAL_ATTRIBUTE_SET = new Set(GLOBAL_ATTRIBUTES);
const SVG_PRESENTATION_ATTRIBUTE_SET = new Set(SVG_PRESENTATION_ATTRIBUTES);
const SVG_ELEMENT_ATTRIBUTE_SETS = new Map(
  Object.entries(SVG_ELEMENT_ATTRIBUTES).map(([name, list]) => [name, new Set(list)]),
);
const ELEMENT_ATTRIBUTE_SETS = new Map(
  Object.entries(ELEMENT_ATTRIBUTES).map(([name, list]) => [name, new Set(list)]),
);

const COLOR_ATTRIBUTES = new Set(['fill', 'stroke', 'stop-color']);
const URL_ATTRIBUTES = new Set(['href', 'xlink:href', 'src', 'cite']);

// `class` 的每个 token 必须属于引擎词汇表；SVG 辅助类只在 <svg> 内部有意义。
export function isAllowedClassToken(token, { inSvg = false } = {}) {
  if (ROLE_CLASS_SET.has(token)) return true;
  return inSvg && SVG_CLASS_SET.has(token);
}

// 元素名是否在白名单内。`inSvg` 决定是否走 SVG 内部白名单。
export function isAllowedElement(name, { inSvg = false } = {}) {
  const tag = String(name || '').toLowerCase();
  if (ALLOWED_ELEMENT_SET.has(tag)) return true;
  return inSvg && SVG_ELEMENT_SET.has(tag);
}

// 属性名是否允许出现在该元素上。调用方传入的 `inSvg` 表示「当前元素在 <svg> 内
// （含 <svg> 自身）」。大小写不敏感（HTML 解析会小写化属性名）。
export function isAllowedAttribute(tagName, attrName, { inSvg = false } = {}) {
  const tag = String(tagName || '').toLowerCase();
  const name = String(attrName || '').toLowerCase();
  if (!name) return false;
  if (GLOBAL_ATTRIBUTE_SET.has(name)) return true;
  if (name.startsWith('aria-')) return true;
  if (!inSvg) {
    const perElement = ELEMENT_ATTRIBUTE_SETS.get(tag);
    return !!(perElement && perElement.has(name));
  }
  if (SVG_PRESENTATION_ATTRIBUTE_SET.has(name)) return true;
  const perElement = SVG_ELEMENT_ATTRIBUTE_SETS.get(tag);
  return !!(perElement && perElement.has(name));
}

// `javascript:`/`vbscript:` 这类可执行 URL；`data:` 只允许图片，避免
// `data:text/html` 绕开脚本禁令。
function unsafeUrlReason(value, { imageOk = false } = {}) {
  const compact = String(value ?? '')
    .replace(/[\u0000-\u0020]+/g, '')
    .toLowerCase();
  if (/^(javascript|vbscript):/.test(compact)) return '可执行 URL';
  if (/^data:/.test(compact) && !(imageOk && /^data:image\//.test(compact))) {
    return 'data: URL';
  }
  return null;
}

// SVG 的 fill/stroke/stop-color 只接受主题跟随值：currentColor、none，或指向
// 片段内定义的 url(#…)。写死颜色（#rgb、rgb()、具名色、var(...)）一律拒绝。
function isThemedColorValue(value) {
  const v = String(value ?? '').trim().toLowerCase();
  if (!v) return false;
  if (['none', 'currentcolor', 'inherit', 'transparent', 'context-fill', 'context-stroke'].includes(v)) {
    return true;
  }
  return /^url\(\s*['"]?#[\w:.-]+['"]?\s*\)$/.test(v);
}

// ---------------------------------------------------------------------------
// 零依赖 HTML 片段扫描器
// ---------------------------------------------------------------------------
//
// 只做契约校验需要的那一点解析：切出注释/声明/开标签/闭标签/文本，属性按
// HTML 的裸值/单双引号规则读取。不建 DOM、不修正结构；`<` 出现在正文里
// （例如 `a < b`）时按文本处理，不误判成标签。

function findTagEnd(raw, start) {
  let quote = null;
  for (let i = start + 1; i < raw.length; i += 1) {
    const ch = raw[i];
    if (quote) {
      if (ch === quote) quote = null;
      continue;
    }
    if (ch === '"' || ch === "'") {
      quote = ch;
      continue;
    }
    if (ch === '>') return i;
  }
  return -1;
}

// 这些元素的内容是原始文本（HTML 的 raw text / RCDATA），里面的 `<` 不是标签。
// 专门切出来，避免 `<script>if (a < b)</script>` 被误判成一堆幽灵标签。
const RAW_TEXT_ELEMENTS = new Set(['script', 'style', 'textarea', 'title']);

const ATTRIBUTE_RE = /([^\s=/>]+)(?:\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s"'=<>`]+)))?/g;

function parseAttributes(source) {
  const attrs = [];
  ATTRIBUTE_RE.lastIndex = 0;
  let match;
  while ((match = ATTRIBUTE_RE.exec(source))) {
    const rawName = match[1];
    if (!rawName || rawName === '/') continue;
    attrs.push({
      rawName,
      name: rawName.toLowerCase(),
      value: match[2] ?? match[3] ?? match[4] ?? null,
    });
  }
  return attrs;
}

function tokenize(raw) {
  const tokens = [];
  let i = 0;
  while (i < raw.length) {
    const lt = raw.indexOf('<', i);
    if (lt === -1) {
      tokens.push({ type: 'text', value: raw.slice(i) });
      break;
    }
    if (lt > i) tokens.push({ type: 'text', value: raw.slice(i, lt) });

    if (raw.startsWith('<!--', lt)) {
      const end = raw.indexOf('-->', lt + 4);
      if (end === -1) {
        tokens.push({ type: 'text', value: raw.slice(lt) });
        break;
      }
      tokens.push({ type: 'comment', value: raw.slice(lt, end + 3) });
      i = end + 3;
      continue;
    }

    const next = raw[lt + 1];
    if (next === '!' || next === '?') {
      const end = findTagEnd(raw, lt);
      if (end === -1) {
        tokens.push({ type: 'text', value: raw.slice(lt) });
        break;
      }
      tokens.push({ type: 'declaration', value: raw.slice(lt, end + 1) });
      i = end + 1;
      continue;
    }

    if (next === '/') {
      const end = findTagEnd(raw, lt);
      if (end === -1 || !/[a-zA-Z]/.test(raw[lt + 2] || '')) {
        tokens.push({ type: 'text', value: '<' });
        i = lt + 1;
        continue;
      }
      const name = (raw.slice(lt + 2, end).trim().match(/^[^\s/>]+/) || [''])[0].toLowerCase();
      tokens.push({ type: 'close', name });
      i = end + 1;
      continue;
    }

    if (next && /[a-zA-Z]/.test(next)) {
      const end = findTagEnd(raw, lt);
      if (end === -1) {
        tokens.push({ type: 'text', value: raw.slice(lt) });
        break;
      }
      const rawTag = raw.slice(lt, end + 1);
      const match = rawTag.match(/^<\s*([a-zA-Z][^\s/>]*)([\s\S]*?)(\/?)\s*>$/);
      if (!match) {
        tokens.push({ type: 'text', value: '<' });
        i = lt + 1;
        continue;
      }
      const name = match[1].toLowerCase();
      tokens.push({
        type: 'open',
        name,
        attrsRaw: match[2],
        selfClosing: match[3] === '/',
        raw: rawTag,
      });
      i = end + 1;

      if (RAW_TEXT_ELEMENTS.has(name) && match[3] !== '/') {
        const closeRe = new RegExp(`</${name}\\s*>`, 'ig');
        closeRe.lastIndex = i;
        const closeMatch = closeRe.exec(raw);
        const contentEnd = closeMatch ? closeMatch.index : raw.length;
        if (contentEnd > i) tokens.push({ type: 'text', value: raw.slice(i, contentEnd) });
        if (closeMatch) {
          tokens.push({ type: 'close', name });
          i = closeRe.lastIndex;
        } else {
          i = raw.length;
        }
      }
      continue;
    }

    tokens.push({ type: 'text', value: '<' });
    i = lt + 1;
  }
  return tokens;
}

// ---------------------------------------------------------------------------
// 校验器
// ---------------------------------------------------------------------------

const MAX_ERRORS = 50;

function attrOffsetHint(tagName) {
  return `<${tagName}>`;
}

export function validateLessonFragment(raw) {
  const text = stripBom(String(raw ?? ''));
  if (!isLessonFragment(text)) {
    return {
      ok: false,
      errors: [`缺少格式标记：文件首个非空白内容必须是 ${LESSON_MARKER}`],
    };
  }

  const errors = [];
  const stack = []; // { name }
  let svgDepth = 0;

  const fail = (message) => {
    if (errors.length >= MAX_ERRORS) return;
    errors.push(message);
  };
  const full = () => errors.length >= MAX_ERRORS;

  for (const token of tokenize(text)) {
    if (full()) break;

    if (token.type === 'declaration') {
      fail(`片段中不允许声明 ${token.value.slice(0, 24)}`);
      continue;
    }
    if (token.type === 'comment' || token.type === 'text') continue;

    if (token.type === 'open') {
      const name = token.name;
      const inSvg = svgDepth > 0 || name === 'svg';
      const hint = attrOffsetHint(name);

      if (!isAllowedElement(name, { inSvg })) {
        if (FORBIDDEN_ELEMENT_SET.has(name)) {
          fail(`禁止的元素 <${name}>（白名单之外）`);
        } else {
          fail(`白名单外的元素 <${name}>`);
        }
      }

      for (const attr of parseAttributes(token.attrsRaw || '')) {
        if (attr.name === 'style') {
          fail(`禁止行内 style 属性（${hint}）`);
          continue;
        }
        if (/^on[a-z]/i.test(attr.name)) {
          fail(`禁止事件属性 ${attr.name}（${hint}）`);
          continue;
        }
        if (attr.name === 'class') {
          const tokens = String(attr.value ?? '').split(/\s+/).filter(Boolean);
          for (const className of tokens) {
            if (!isAllowedClassToken(className, { inSvg })) {
              fail(
                `禁止的 class "${className}"（${hint}；只允许 lc- 角色类与 SVG 辅助类词汇）`,
              );
            }
          }
          continue;
        }
        if (attr.name === 'id') {
          const idAllowed =
            inSvg || ANCHOR_ID_ELEMENTS.includes(name);
          if (!idAllowed) {
            fail(`id 只允许出现在 <svg> 内部或正文锚点（${hint}）`);
          }
          continue;
        }
        if (!isAllowedAttribute(name, attr.name, { inSvg })) {
          fail(`不允许的属性 ${attr.rawName}（${hint}）`);
          continue;
        }
        if (attr.value !== null && URL_ATTRIBUTES.has(attr.name)) {
          const imageOk = attr.name === 'src';
          const reason = unsafeUrlReason(attr.value, { imageOk });
          if (reason) {
            fail(`不安全的 URL（${attr.name}：${reason}，${hint}）`);
          }
        }
        if (attr.value !== null && COLOR_ATTRIBUTES.has(attr.name)) {
          if (!isThemedColorValue(attr.value)) {
            fail(`SVG 不得写死颜色（${attr.name}="${attr.value}"，${hint}）`);
          }
        }
      }

      if (name === 'svg' && !token.selfClosing) svgDepth += 1;
      if (!VOID_ELEMENT_SET.has(name) && !token.selfClosing) stack.push({ name });
      continue;
    }

    if (token.type === 'close') {
      const name = token.name;
      if (VOID_ELEMENT_SET.has(name)) {
        fail(`多余的空元素闭合标签 </${name}>`);
        continue;
      }
      if (name === 'svg' && svgDepth > 0) svgDepth -= 1;

      let index = -1;
      for (let i = stack.length - 1; i >= 0; i -= 1) {
        if (stack[i].name === name) {
          index = i;
          break;
        }
      }
      if (index === -1) {
        fail(`多余的闭合标签 </${name}>`);
        continue;
      }
      if (index !== stack.length - 1) {
        const unclosed = stack
          .slice(index + 1)
          .map((entry) => `<${entry.name}>`)
          .join('、');
        fail(`标签嵌套错误：</${name}> 闭合前 ${unclosed} 仍未闭合`);
      }
      stack.length = index;
    }
  }

  if (!full()) {
    for (const entry of stack) {
      fail(`未闭合的元素 <${entry.name}>`);
    }
  }

  return { ok: errors.length === 0, errors };
}

// ---------------------------------------------------------------------------
// 净化器（纵深防御，浏览器引擎注入父页前调用）
// ---------------------------------------------------------------------------
//
// 即使文件已经通过 validate，也要按同一份白名单再过滤一次：未迁移/手改的文件
// 可能含有脚本、事件属性或白名单外的包装元素。策略：
//   - script/style/iframe/object/embed/noscript/template 连内容一起删除；
//   - 其他白名单外元素「拆壳留内容」（div/span 这类包装不影响可读性）；
//   - style=、on* 属性删除；class 只保留合法 token；
//   - javascript:/vbscript: 等 URL 属性删除；写死的颜色替换为 currentColor。

const DROP_WITH_CONTENT = new Set([
  'script',
  'style',
  'iframe',
  'object',
  'embed',
  'noscript',
  'template',
]);

function escapeAttributeValue(value) {
  return String(value).replace(/"/g, '&quot;');
}

function sanitizeAttributes(token, inSvg) {
  const kept = [];
  for (const attr of parseAttributes(token.attrsRaw || '')) {
    if (attr.name === 'style') continue;
    if (/^on[a-z]/i.test(attr.name)) continue;

    if (attr.name === 'class') {
      const tokens = String(attr.value ?? '')
        .split(/\s+/)
        .filter((className) => className && isAllowedClassToken(className, { inSvg }));
      if (tokens.length) kept.push({ name: attr.rawName, value: tokens.join(' ') });
      continue;
    }
    if (attr.name === 'id') {
      if (!(inSvg || ANCHOR_ID_ELEMENTS.includes(token.name))) continue;
      kept.push({ name: attr.rawName, value: attr.value });
      continue;
    }
    if (!isAllowedAttribute(token.name, attr.name, { inSvg })) continue;

    if (attr.value !== null && URL_ATTRIBUTES.has(attr.name)) {
      if (unsafeUrlReason(attr.value, { imageOk: attr.name === 'src' })) continue;
    }
    if (attr.value !== null && COLOR_ATTRIBUTES.has(attr.name)) {
      kept.push({
        name: attr.rawName,
        value: isThemedColorValue(attr.value) ? attr.value : 'currentColor',
      });
      continue;
    }
    kept.push({ name: attr.rawName, value: attr.value });
  }
  return kept;
}

function serializeTag(token, attrs) {
  let out = `<${token.name}`;
  for (const attr of attrs) {
    out += attr.value === null ? ` ${attr.name}` : ` ${attr.name}="${escapeAttributeValue(attr.value)}"`;
  }
  if (token.selfClosing) out += ' />';
  else out += '>';
  return out;
}

export function sanitizeLessonFragment(raw) {
  const text = stripBom(String(raw ?? ''));
  const out = [];
  const stack = []; // { name, kept }：kept=false 是「拆壳留内容」的白名单外元素
  let svgDepth = 0;
  let skipDepth = 0;

  for (const token of tokenize(text)) {
    if (token.type === 'comment') {
      if (!skipDepth) out.push(token.value);
      continue;
    }
    if (token.type === 'declaration') continue;
    if (token.type === 'text') {
      if (!skipDepth) out.push(token.value);
      continue;
    }

    if (token.type === 'open') {
      const name = token.name;
      if (DROP_WITH_CONTENT.has(name)) {
        if (!token.selfClosing) skipDepth += 1;
        continue;
      }
      if (skipDepth) continue;

      const inSvg = svgDepth > 0 || name === 'svg';
      const kept = isAllowedElement(name, { inSvg });
      if (kept) {
        out.push(serializeTag(token, sanitizeAttributes(token, inSvg)));
        if (name === 'svg' && !token.selfClosing) svgDepth += 1;
      }
      if (!token.selfClosing && !VOID_ELEMENT_SET.has(name)) stack.push({ name, kept });
      continue;
    }

    if (token.type === 'close') {
      const name = token.name;
      if (DROP_WITH_CONTENT.has(name)) {
        if (skipDepth > 0) skipDepth -= 1;
        continue;
      }
      if (skipDepth) continue;
      if (name === 'svg' && svgDepth > 0) svgDepth -= 1;
      if (VOID_ELEMENT_SET.has(name)) continue;

      let index = -1;
      for (let i = stack.length - 1; i >= 0; i -= 1) {
        if (stack[i].name === name) {
          index = i;
          break;
        }
      }
      if (index === -1) continue;

      // 到达匹配项之前被隐式闭合的元素，由内向外补上闭合标签。
      const closing = stack.slice(index);
      for (let i = closing.length - 1; i >= 0; i -= 1) {
        if (closing[i].kept) out.push(`</${closing[i].name}>`);
      }
      stack.length = index;
    }
  }

  return out.join('');
}
