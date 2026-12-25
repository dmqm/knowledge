// 静态导出时清掉讲义里的「回去问老师」尾注。
//
// `teach` 技能要求每讲讲义附一句「哪里没说清，回去问老师（运行工作区的
// agent）」。这句只在有 agent 会话的环境里有意义；手机静态在线阅读（GitHub
// Pages）里既没有链接，也没有可问的人，只是一段点不动的死文本。
//
// 导出时统一删掉：
//   - 整段都是「问老师」的提示（连同引导问句、展开说明一起整段删）；
//   - 夹在正文末尾的一句「有不清楚的地方，回到对话里问你的老师。」；
// 只动导出副本与静态搜索索引，源文件与课程标准（字数 2500–4000）不受影响，
// 以后新生成的课程也会自动清掉这类尾注。

// 触发句：明确指向「回去问老师 / 运行本工作区的 agent」的措辞。
// `告诉你的老师` 单独处理（参考资料里的用法说明只在句尾带一个从句）。
const ASK_PATTERN =
  /(?:问你的老师|问问你的老师|问老师|问这门课的老师|找你的老师|发给老师|发回给老师|回\s*OpenCode|回到\s*OpenCode|回到对话里|回对话里|正在运行本工作区|运行本工作区课程的\s*agent|运行本工作区的\s*agent|正在运行\s*teach\s*的\s*agent|正在运行本课程)/i;

// 参考资料里「……该改了，告诉你的老师。」→ 只删掉逗号起的这个从句。
const TELL_CLAUSE = /[，,]\s*告诉你的老师/;

// 问老师之前的引导问句（「这一讲哪里没说清？」「想展开哪一条？」……）。
const LEAD_PATTERN =
  /(没说清|卡住|想展开|想配|想验证|想确认|想核对|想追问|想找出|想知道|想更|想要|想把自己|想拿|想调整|想继续|想把这些|想把这|想用|想找人|想不通|想追|还想|想让我|填完|写完|读完|表里|不确定|觉得|较真|不服气|站不住脚|含混|没覆盖|不够用|有没有中招|哪一讲)/;

// 紧挨着引导问句的短引子（「表里的机制都是压缩过的。」之类），整段删时一并带走。
const PREAMBLE_PATTERN =
  /^(?:表里的机制都是压缩过的。|这页是压缩版。|这张表是压缩过的。|这张表会随课程生长。)$/;

// 问老师之后的展开说明（「它可以帮你……」「你可以把……发给它」「……都可以问」）。
const ELAB_PATTERN =
  /(它|老师|agent|问|追问|较真|核对|告诉|发给|贴给|说给|拿给|我们|陪你|帮你)/i;

const BLOCK_TAGS = new Set([
  'address',
  'article',
  'aside',
  'blockquote',
  'br',
  'caption',
  'dd',
  'details',
  'div',
  'dl',
  'dt',
  'figcaption',
  'figure',
  'footer',
  'h1',
  'h2',
  'h3',
  'h4',
  'h5',
  'h6',
  'header',
  'hr',
  'li',
  'main',
  'nav',
  'ol',
  'p',
  'pre',
  'section',
  'summary',
  'table',
  'tbody',
  'td',
  'tfoot',
  'th',
  'thead',
  'tr',
  'ul',
]);

// 被删空的包装元素（整段删掉后留下的空壳）。空表格单元 / 空列表项不在此列。
const EMPTY_WRAPPER =
  /<(p|aside|div|blockquote|figcaption|b|strong|em|i|code|a|span)(?:\s[^>]*)?>(?:\s|&nbsp;)*<\/\1>/gi;

function tagName(token) {
  const m = /^<\/?\s*([a-zA-Z0-9:-]+)/.exec(token);
  return m ? m[1].toLowerCase() : '';
}

function isClosing(token) {
  return /^<\//.test(token);
}

function tokenize(html) {
  const tokens = [];
  const re = /<!--[\s\S]*?-->|<![^>]*>|<\/?[a-zA-Z][^>]*>|[^<]+|</g;
  let m;
  while ((m = re.exec(html))) {
    const value = m[0];
    if (value.startsWith('<!--') || value.startsWith('<!')) {
      tokens.push({ type: 'raw', value });
    } else if (value.startsWith('<') && value.length > 1) {
      tokens.push({ type: 'tag', value, name: tagName(value) });
    } else {
      tokens.push({ type: 'text', value });
    }
  }
  return tokens;
}

function splitSentences(text) {
  const out = [];
  let start = 0;
  for (let i = 0; i < text.length; i += 1) {
    const ch = text[i];
    if (ch !== '。' && ch !== '！' && ch !== '？') continue;
    let end = i + 1;
    while (end < text.length && '”’」』）)'.includes(text[end])) end += 1;
    const t = text.slice(start, end).trim();
    if (t) out.push({ start, end, t });
    start = end;
    i = end - 1;
  }
  if (start < text.length) {
    const t = text.slice(start).trim();
    if (t) out.push({ start, end: text.length, t });
  }
  return out;
}

function mergeRanges(ranges) {
  if (!ranges.length) return [];
  const sorted = [...ranges].sort((a, b) => a[0] - b[0] || a[1] - b[1]);
  const merged = [sorted[0].slice()];
  for (let i = 1; i < sorted.length; i += 1) {
    const [start, end] = sorted[i];
    const last = merged[merged.length - 1];
    if (start <= last[1]) last[1] = Math.max(last[1], end);
    else merged.push([start, end]);
  }
  return merged;
}

function dropRangesFor(text, sents) {
  const drops = [];
  const asks = [];
  for (let i = 0; i < sents.length; i += 1) {
    const s = sents[i];
    if (ASK_PATTERN.test(s.t)) {
      asks.push(i);
      continue;
    }
    const raw = text.slice(s.start, s.end);
    const tell = TELL_CLAUSE.exec(raw);
    if (tell) {
      drops.push([s.start + tell.index, s.start + tell.index + tell[0].length]);
    }
  }
  if (!asks.length) return drops;

  const first = asks[0];
  // 往回吞掉直接连着问老师提示的引导问句 / 短引子。
  let from = first;
  for (let j = first - 1; j >= 0; j -= 1) {
    const t = sents[j].t;
    const drop = /[？?]$/.test(t) ? LEAD_PATTERN.test(t) : PREAMBLE_PATTERN.test(t);
    if (!drop) break;
    from = j;
  }
  for (let j = from; j < first; j += 1) {
    drops.push([sents[j].start, sents[j].end]);
  }
  for (const i of asks) drops.push([sents[i].start, sents[i].end]);
  // 问老师之后的展开说明一起删；真正的正文（「下一讲……」「空白模板在……」）留下。
  for (let i = first + 1; i < sents.length; i += 1) {
    const t = sents[i].t;
    if (ASK_PATTERN.test(t) || ELAB_PATTERN.test(t)) {
      drops.push([sents[i].start, sents[i].end]);
    }
  }
  return drops;
}

function applyDrops(tokens, drops) {
  const merged = mergeRanges(drops);
  if (!merged.length) return tokens;
  const out = [];
  let pos = 0;
  for (const tok of tokens) {
    if (tok.type !== 'text') {
      out.push(tok);
      continue;
    }
    const start = pos;
    const end = pos + tok.value.length;
    pos = end;
    let cursor = start;
    let kept = '';
    for (const [s, e] of merged) {
      if (e <= cursor) continue;
      if (s >= end) break;
      const cutStart = Math.max(cursor, s);
      if (cutStart > cursor) kept += tok.value.slice(cursor - start, cutStart - start);
      cursor = Math.max(cursor, Math.min(end, e));
      if (cursor >= end) break;
    }
    if (cursor < end) kept += tok.value.slice(cursor - start);
    if (kept) out.push({ ...tok, value: kept });
  }
  return out;
}

function processSegment(tokens) {
  let text = '';
  for (const tok of tokens) {
    if (tok.type === 'text') text += tok.value;
  }
  if (!text || (!ASK_PATTERN.test(text) && !TELL_CLAUSE.test(text))) return tokens;
  const sents = splitSentences(text);
  const drops = dropRangesFor(text, sents);
  if (!drops.length) return tokens;
  return applyDrops(tokens, drops);
}

function pruneEmpty(html) {
  let prev;
  let next = html;
  do {
    prev = next;
    next = next.replace(EMPTY_WRAPPER, '');
  } while (next !== prev);
  return next;
}

// 输入一段讲义 / 参考页 HTML，返回去掉「问老师」尾注后的 HTML。
// 不碰 SVG 与 <pre> 内的内容；没有命中时原样返回。
export function stripTeacherPrompts(html) {
  if (typeof html !== 'string' || !html) return html;
  if (!ASK_PATTERN.test(html) && !TELL_CLAUSE.test(html)) return html;

  const tokens = tokenize(html);
  const out = [];
  let segment = [];
  const flush = () => {
    if (!segment.length) return;
    for (const tok of processSegment(segment)) out.push(tok);
    segment = [];
  };

  for (let i = 0; i < tokens.length; i += 1) {
    const tok = tokens[i];
    if (tok.type === 'tag') {
      const name = tok.name;
      // SVG / pre 原样搬运，内部文字不参与判断。
      if ((name === 'svg' || name === 'pre') && !isClosing(tok.value) && !/\/>$/.test(tok.value)) {
        flush();
        let depth = 0;
        for (; i < tokens.length; i += 1) {
          const inner = tokens[i];
          out.push(inner);
          if (inner.type !== 'tag' || inner.name !== name) continue;
          if (isClosing(inner.value)) depth -= 1;
          else if (!/\/>$/.test(inner.value)) depth += 1;
          if (depth === 0) break;
        }
        continue;
      }
      if (BLOCK_TAGS.has(name)) {
        flush();
        out.push(tok);
        continue;
      }
    }
    segment.push(tok);
  }
  flush();

  return pruneEmpty(out.map((tok) => tok.value).join(''));
}
