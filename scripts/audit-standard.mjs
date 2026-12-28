// 课程标准审计：结构、目录登记、元数据与讲义字数。
//
//   node scripts/audit-standard.mjs [--course <id>] [--json] [--verbose]
//                                   [--content ./courses] [--baseline <file>]
//                                   [--update-baseline]
//
// 硬性规则（出现即失败，不可豁免）：
//   - 每门课有 MISSION.md、lessons/、cover.svg，且都在 categories.json 中恰好登记一次；
//   - 分组字段齐全且符合中图法约定（name / description / color / order / courses）；
//   - 每门课有 tags（2–4 个短词）与 summary（≤30 字）；
//   - 每讲讲义以 `<!-- lc-lesson v1 -->` 开头并通过 public/content-contract.js 校验；
//   - categories.json 里不出现不存在的课程 id（meta / groups / series / related）。
//
// 可基线豁免的历史欠账（只对 scripts/standard-baseline.json 的 legacyCourses 生效）：
//   - lesson-words：正文字数不在 2500–4000 之间（以 lib/scan.mjs 统计的 words 为准）；
//   - missing-reference：缺 reference/*.html；
//   - missing-learning-records：缺 learning-records/*.md。
//
// 新课程永远不进入 legacyCourses：--update-baseline 只会重算已有 legacy 课程的豁免，
// 不会把新课程加进去。

import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import { scanCourses, readCatalog } from '../lib/scan.mjs';
import { isSafeCourseId } from '../lib/safe-path.mjs';
import {
  LESSON_FORMAT,
  detectLessonFormat,
  validateLessonFragment,
} from '../public/content-contract.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
export const ROOT = path.resolve(__dirname, '..');
export const DEFAULT_CONTENT = path.join(ROOT, 'courses');
export const DEFAULT_BASELINE = path.join(__dirname, 'standard-baseline.json');

export const WORD_MIN = 2500;
export const WORD_MAX = 4000;
export const SUMMARY_MAX = 30;
export const DESCRIPTION_MAX = 30;
export const TAG_COUNT_MIN = 2;
export const TAG_COUNT_MAX = 4;
export const TAG_LENGTH_MAX = 8;
export const GROUP_COLORS = new Set([
  'wealth',
  'economy',
  'mind',
  'body',
  'aesthetic',
  'media',
  'net',
]);
export const BASELINEABLE_CODES = new Set([
  'lesson-words',
  'missing-reference',
  'missing-learning-records',
]);

// 中图法组名：「类号 + 中文类名」，例如 `B 哲学与心理`、`F27 企业与运营`。
const GROUP_NAME_RE = /^[A-Z][0-9]*\s+\S/;
const GROUP_DESCRIPTION_PREFIX = '中图法 ';

function rel(pathname) {
  return path.relative(ROOT, pathname).replace(/\\/g, '/');
}

function charLength(value) {
  return [...String(value ?? '')].length;
}

function issue(code, { course = null, file, key, message }) {
  return {
    code,
    course,
    file,
    key: key ?? course ?? file,
    message,
  };
}

async function loadBaseline(baselinePath) {
  const empty = { exists: false, legacyCourses: [], exceptions: {}, error: null, path: baselinePath };
  let raw;
  try {
    raw = await fs.readFile(baselinePath, 'utf8');
  } catch (err) {
    if (err && err.code === 'ENOENT') return empty;
    return { ...empty, exists: true, error: `无法读取基线文件：${err.message}` };
  }
  try {
    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
      return { ...empty, exists: true, error: '基线文件顶层必须是 JSON 对象' };
    }
    const legacyCourses = Array.isArray(parsed.legacyCourses)
      ? parsed.legacyCourses.filter((id) => typeof id === 'string')
      : [];
    const exceptions = {};
    for (const code of BASELINEABLE_CODES) {
      const list = parsed.exceptions && parsed.exceptions[code];
      exceptions[code] = Array.isArray(list)
        ? list.filter((key) => typeof key === 'string')
        : [];
    }
    return { exists: true, legacyCourses, exceptions, error: null, path: baselinePath };
  } catch (err) {
    return { ...empty, exists: true, error: `基线文件不是合法 JSON：${err.message}` };
  }
}

// 课程目录名 = 课程 id，必须是 courses/ 下的单段安全目录名。
export function validateCourseId(id) {
  return typeof id === 'string' && id.length > 0 && isSafeCourseId(id);
}

function validateGroup(group, groupIds, violations) {
  const file = 'courses/categories.json';
  const label = group.id || group.name || '(未命名分组)';
  if (!group.id || !isSafeCourseId(group.id)) {
    violations.push(
      issue('group-id', { file, key: `group:${label}`, message: `分组 ${label} 的 id 不安全或为空` }),
    );
  }
  if (groupIds.has(group.id)) {
    violations.push(
      issue('group-id-dupe', {
        file,
        key: `group:${group.id}`,
        message: `分组 id "${group.id}" 重复`,
      }),
    );
  }
  groupIds.add(group.id);
  if (!group.name || !GROUP_NAME_RE.test(group.name)) {
    violations.push(
      issue('group-name', {
        file,
        key: `group:${label}`,
        message: `分组名要写成「类号 + 中文类名」（例如 B 哲学与心理），实际是 ${JSON.stringify(group.name ?? '')}`,
      }),
    );
  }
  const description = group.description || '';
  if (!description.startsWith(GROUP_DESCRIPTION_PREFIX)) {
    violations.push(
      issue('group-description', {
        file,
        key: `group:${label}`,
        message: `分组说明必须以「${GROUP_DESCRIPTION_PREFIX}」开头`,
      }),
    );
  }
  if (!description || charLength(description) > DESCRIPTION_MAX) {
    violations.push(
      issue('group-description', {
        file,
        key: `group:${label}`,
        message: `分组说明须非空且不超过 ${DESCRIPTION_MAX} 字，实际 ${charLength(description)} 字`,
      }),
    );
  }
  if (!GROUP_COLORS.has(group.color)) {
    violations.push(
      issue('group-color', {
        file,
        key: `group:${label}`,
        message: `分组颜色必须是 ${[...GROUP_COLORS].join(' / ')} 之一，实际是 ${JSON.stringify(group.color ?? null)}`,
      }),
    );
  }
  if (!Array.isArray(group.courses) || group.courses.length === 0) {
    violations.push(
      issue('group-empty', {
        file,
        key: `group:${label}`,
        message: `分组 ${label} 的 courses 不能为空`,
      }),
    );
  }
}

function validateCatalog(catalog, courseIds, violations) {
  const file = 'courses/categories.json';
  const groupIds = new Set();
  const seenMembership = new Map();

  for (const group of catalog.groups) {
    validateGroup(group, groupIds, violations);
    if (!Array.isArray(group.courses)) continue;
    for (const id of group.courses) {
      if (!courseIds.has(id)) {
        violations.push(
          issue('ghost-course', {
            file,
            key: `group:${group.id}:${id}`,
            message: `分组 ${group.id} 引用了不存在的课程 ${id}`,
          }),
        );
        continue;
      }
      const list = seenMembership.get(id) || [];
      list.push(group.id);
      seenMembership.set(id, list);
    }
  }

  for (const id of courseIds) {
    const groups = seenMembership.get(id) || [];
    if (groups.length === 0) {
      violations.push(
        issue('unregistered', {
          course: id,
          file,
          message: `课程 ${id} 没有登记到任何分组（新课程必须归入现有中图法分组之一）`,
        }),
      );
    } else if (groups.length > 1) {
      violations.push(
        issue('duplicate-registration', {
          course: id,
          file,
          message: `课程 ${id} 同时登记在多个分组：${groups.join('、')}`,
        }),
      );
    }
  }

  const meta = catalog.courses || {};
  for (const [id, entry] of Object.entries(meta)) {
    if (!courseIds.has(id)) {
      violations.push(
        issue('ghost-course', {
          file,
          key: `meta:${id}`,
          message: `courses.${id} 指向不存在的课程`,
        }),
      );
      continue;
    }
    const tags = Array.isArray(entry.tags) ? entry.tags : [];
    const tagsOk =
      tags.length >= TAG_COUNT_MIN &&
      tags.length <= TAG_COUNT_MAX &&
      tags.every(
        (tag) =>
          typeof tag === 'string' &&
          tag.trim().length > 0 &&
          charLength(tag.trim()) <= TAG_LENGTH_MAX,
      );
    if (!tagsOk) {
      violations.push(
        issue('bad-tags', {
          course: id,
          file,
          message: `课程 ${id} 需要 ${TAG_COUNT_MIN}–${TAG_COUNT_MAX} 个短标签（每个 ≤${TAG_LENGTH_MAX} 字），实际 ${JSON.stringify(tags)}`,
        }),
      );
    }
    const summary = typeof entry.summary === 'string' ? entry.summary.trim() : '';
    if (!summary || charLength(summary) > SUMMARY_MAX) {
      violations.push(
        issue('bad-summary', {
          course: id,
          file,
          message: `课程 ${id} 需要一句话 summary（≤${SUMMARY_MAX} 字），实际 ${charLength(summary)} 字`,
        }),
      );
    }
    for (const target of entry.related || []) {
      if (!courseIds.has(target)) {
        violations.push(
          issue('ghost-course', {
            course: id,
            file,
            key: `related:${id}:${target}`,
            message: `课程 ${id} 的 related 引用了不存在的课程 ${target}`,
          }),
        );
      }
    }
  }

  for (const id of courseIds) {
    if (!meta[id]) {
      violations.push(
        issue('missing-meta', {
          course: id,
          file,
          message: `课程 ${id} 在 categories.json 的 courses{} 里缺少 tags 与 summary`,
        }),
      );
    }
  }

  for (const series of catalog.series || []) {
    for (const id of series.courses || []) {
      if (!courseIds.has(id)) {
        violations.push(
          issue('ghost-course', {
            file,
            key: `series:${series.name}:${id}`,
            message: `系列「${series.name}」引用了不存在的课程 ${id}`,
          }),
        );
      }
    }
  }
}

async function collectViolations(contentRoot) {
  const violations = [];
  const catalog = await readCatalog(contentRoot);
  if (catalog.warning) {
    violations.push(
      issue('catalog-invalid', {
        file: 'courses/categories.json',
        message: catalog.warning,
      }),
    );
  }

  const dirs = (await fs.readdir(contentRoot, { withFileTypes: true }))
    .filter((entry) => entry.isDirectory() && !entry.name.startsWith('.'))
    .map((entry) => entry.name)
    .sort();
  const courseIds = new Set(dirs);

  for (const id of dirs) {
    if (!validateCourseId(id)) {
      violations.push(
        issue('course-id', { course: id, file: `courses/${id}`, message: `课程目录名 ${id} 不是安全 id` }),
      );
    }
  }

  const courses = await scanCourses(contentRoot);
  const scannedIds = new Set(courses.map((course) => course.id));
  for (const id of dirs) {
    if (!scannedIds.has(id)) {
      violations.push(
        issue('not-a-course', {
          course: id,
          file: `courses/${id}`,
          message: `目录 courses/${id} 既没有 MISSION.md 也没有 lessons/，不是有效课程`,
        }),
      );
    }
  }

  validateCatalog(catalog, scannedIds, violations);

  const records = [];
  for (const course of courses) {
    const id = course.id;
    const dir = `courses/${id}`;
    let wordsOk = 0;

    if (!course.mission.trim()) {
      violations.push(
        issue('missing-mission', { course: id, file: `${dir}/MISSION.md`, message: '缺少或空的 MISSION.md' }),
      );
    }
    if (!course.cover) {
      violations.push(
        issue('missing-cover', { course: id, file: `${dir}/cover.svg`, message: '缺少 cover.svg' }),
      );
    }
    if (course.lessons.length === 0) {
      violations.push(
        issue('no-lessons', { course: id, file: `${dir}/lessons`, message: 'lessons/ 下没有讲义' }),
      );
    }
    if (course.reference.length === 0) {
      violations.push(
        issue('missing-reference', {
          course: id,
          file: `${dir}/reference`,
          key: id,
          message: '缺少 reference/*.html 参考资料',
        }),
      );
    }
    if (course.records.length === 0) {
      violations.push(
        issue('missing-learning-records', {
          course: id,
          file: `${dir}/learning-records`,
          key: id,
          message: '缺少 learning-records/*.md 学习记录',
        }),
      );
    }

    for (const lesson of course.lessons) {
      const file = `${dir}/lessons/${lesson.file}`;
      let raw = null;
      try {
        raw = await fs.readFile(path.join(contentRoot, id, 'lessons', lesson.file), 'utf8');
      } catch (err) {
        violations.push(
          issue('lesson-unreadable', {
            course: id,
            file,
            key: `${id}/${lesson.file}`,
            message: `无法读取讲义：${err.message}`,
          }),
        );
      }
      if (raw !== null) {
        if (detectLessonFormat(raw) !== LESSON_FORMAT.LESSON_V1) {
          violations.push(
            issue('lesson-contract', {
              course: id,
              file,
              key: `${id}/${lesson.file}`,
              message: '缺少格式标记：首个非空白内容必须是 <!-- lc-lesson v1 -->',
            }),
          );
        } else {
          const result = validateLessonFragment(raw);
          if (!result.ok) {
            violations.push(
              issue('lesson-contract', {
                course: id,
                file,
                key: `${id}/${lesson.file}`,
                message: `讲义内容契约校验失败：${result.errors.slice(0, 3).join('；')}`,
              }),
            );
          }
        }
      }

      // 字数口径与阅读器卡片显示的字数一致：lib/scan.mjs 的 countUnits 结果。
      const words = Number(lesson.words) || 0;
      if (words >= WORD_MIN && words <= WORD_MAX) {
        wordsOk += 1;
      } else {
        violations.push(
          issue('lesson-words', {
            course: id,
            file,
            key: `${id}/${lesson.file}`,
            message: `正文字数 ${words}，不在 ${WORD_MIN}–${WORD_MAX} 之间`,
          }),
        );
      }
    }

    records.push({ course: id, lessons: course.lessons.length, wordsOk });
  }

  return { violations, records, courseCount: courses.length, courseIds };
}

export async function auditStandard({
  course = null,
  contentRoot = DEFAULT_CONTENT,
  baselinePath = DEFAULT_BASELINE,
} = {}) {
  const raw = await collectViolations(contentRoot);
  const baseline = await loadBaseline(baselinePath);
  const legacySet = new Set(baseline.legacyCourses);

  const problems = [];
  const grandfathered = [];
  const baselineEntriesUsed = new Set();

  if (baseline.error) {
    problems.push(
      issue('baseline-invalid', {
        file: rel(baselinePath),
        message: baseline.error,
      }),
    );
  }

  for (const violation of raw.violations) {
    const legacy = Boolean(violation.course) && legacySet.has(violation.course);
    const exemptList = legacy ? baseline.exceptions[violation.code] || [] : [];
    if (BASELINEABLE_CODES.has(violation.code) && legacy && exemptList.includes(violation.key)) {
      grandfathered.push(violation);
      baselineEntriesUsed.add(`${violation.code}\u0000${violation.key}`);
    } else {
      problems.push(violation);
    }
  }

  // 基线里已经不再违规（或指向不存在/非 legacy 课程）的条目，提示维护者清理。
  const stale = [];
  for (const code of BASELINEABLE_CODES) {
    for (const key of baseline.exceptions[code] || []) {
      if (baselineEntriesUsed.has(`${code}\u0000${key}`)) continue;
      const owner = key.includes('/') ? key.split('/')[0] : key;
      const reason = !legacySet.has(owner)
        ? `课程 ${owner} 不在 legacyCourses 中，豁免无效`
        : '当前已不再违反该规则';
      stale.push({ code, key, reason });
    }
  }

  const filterCourse = (list) =>
    course ? list.filter((item) => item.course === course || item.course === null) : list;
  const shownProblems = filterCourse(problems);
  const shownGrandfathered = filterCourse(grandfathered);

  if (course && !raw.courseIds.has(course)) {
    shownProblems.push(
      issue('unknown-course', { course, file: 'courses', message: `找不到课程 ${course}` }),
    );
  }

  const records = course
    ? raw.records.filter((record) => record.course === course)
    : raw.records;
  const perCourse = records.map((record) => ({
    ...record,
    grandfathered: shownGrandfathered.filter((item) => item.course === record.course).length,
    problems: shownProblems.filter((item) => item.course === record.course).length,
  }));

  const globalProblems = shownProblems.filter((item) => item.course === null);
  const totals = {
    courses: records.length,
    lessons: records.reduce((sum, record) => sum + record.lessons, 0),
    wordsOk: records.reduce((sum, record) => sum + record.wordsOk, 0),
    grandfathered: shownGrandfathered.length,
    stale: stale.length,
    problems: shownProblems.length,
  };

  return {
    root: ROOT,
    contentRoot,
    totals,
    courses: perCourse,
    problems: shownProblems,
    grandfathered: shownGrandfathered,
    stale,
    globalProblems: globalProblems.length,
  };
}

export function isFailedReport(output, { json = false } = {}) {
  return json ? Boolean(output?.failed) : /(^|\n)FAIL\n?$/.test(String(output));
}

export function report(result, { json = false, verbose = false } = {}) {
  const failed = result.totals.problems > 0;
  if (json) {
    return {
      failed,
      generatedAt: new Date().toISOString(),
      root: result.root,
      totals: { ...result.totals, failed },
      courses: result.courses,
      problems: result.problems,
      grandfathered: verbose ? result.grandfathered : undefined,
      stale: result.stale,
    };
  }

  const lines = [];
  lines.push(
    `课程 ${result.totals.courses} 门，讲义 ${result.totals.lessons} 讲，字数达标 ${result.totals.wordsOk}/${result.totals.lessons}，` +
      `基线豁免 ${result.totals.grandfathered} 项，过期基线 ${result.totals.stale} 项，违规 ${result.totals.problems} 项`,
  );
  lines.push('course,lessons,wordsOk,grandfathered,problems');
  for (const record of result.courses) {
    lines.push(
      [record.course, record.lessons, record.wordsOk, record.grandfathered, record.problems].join(','),
    );
  }
  for (const problem of result.problems) {
    lines.push(`${problem.file} [${problem.code}] ${problem.message}`);
  }
  for (const item of result.stale) {
    lines.push(`基线 scripts/standard-baseline.json [stale-baseline] ${item.code} ${item.key}：${item.reason}`);
  }
  if (verbose) {
    for (const item of result.grandfathered) {
      lines.push(`${item.file} [grandfathered:${item.code}] ${item.message}`);
    }
  }
  lines.push(failed ? 'FAIL' : 'OK');
  return lines.join('\n');
}

// 基线只减不增：首次生成时冻结当前课程与欠账；之后 --update-baseline 只清理
// 已不再违规的过期条目，绝不会把新课程或新讲义的违规写进豁免。
export async function updateBaseline({
  contentRoot = DEFAULT_CONTENT,
  baselinePath = DEFAULT_BASELINE,
} = {}) {
  const { violations, records } = await collectViolations(contentRoot);
  const hard = violations.filter((item) => !BASELINEABLE_CODES.has(item.code));
  if (hard.length > 0) {
    return { ok: false, written: false, hard };
  }
  let legacyCourses;
  let exceptions = {};
  const existing = await loadBaseline(baselinePath);
  if (existing.error) {
    return { ok: false, written: false, hard: [], error: existing.error };
  }
  if (existing.exists) {
    legacyCourses = existing.legacyCourses;
    const legacySet = new Set(legacyCourses);
    for (const code of BASELINEABLE_CODES) {
      const currentKeys = new Set(
        violations
          .filter((item) => item.code === code && item.course && legacySet.has(item.course))
          .map((item) => item.key),
      );
      exceptions[code] = (existing.exceptions[code] || [])
        .filter((key) => currentKeys.has(key))
        .sort();
    }
  } else {
    // 首次冻结：把当前所有课程记为历史课程，仅用于此时已经存在的欠账。
    legacyCourses = records.map((record) => record.course).sort();
    const legacySet = new Set(legacyCourses);
    for (const code of BASELINEABLE_CODES) {
      exceptions[code] = Array.from(
        new Set(
          violations
            .filter((item) => item.code === code && item.course && legacySet.has(item.course))
            .map((item) => item.key),
        ),
      ).sort();
    }
  }
  const now = new Date();
  const today = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;
  const payload = {
    version: 1,
    frozenAt: today,
    note: '历史课程在标准建立前已存在的欠账。新课程与新讲义不得加入豁免；只允许通过 --update-baseline 缩减过期条目。',
    legacyCourses: [...legacyCourses].sort(),
    exceptions,
  };
  await fs.writeFile(baselinePath, `${JSON.stringify(payload, null, 2)}\n`, 'utf8');
  return { ok: true, written: true, baseline: payload };
}

function parseArgs(argv) {
  const args = {
    json: false,
    verbose: false,
    course: null,
    content: DEFAULT_CONTENT,
    baseline: DEFAULT_BASELINE,
    updateBaseline: false,
  };
  for (let i = 0; i < argv.length; i += 1) {
    const a = argv[i];
    if (a === '--json') args.json = true;
    else if (a === '--verbose') args.verbose = true;
    else if (a === '--update-baseline') args.updateBaseline = true;
    else if (a === '--course') args.course = argv[(i += 1)] || null;
    else if (a.startsWith('--course=')) args.course = a.slice('--course='.length);
    else if (a === '--content') args.content = path.resolve(argv[(i += 1)] || '.');
    else if (a.startsWith('--content=')) args.content = path.resolve(a.slice('--content='.length));
    else if (a === '--baseline') args.baseline = path.resolve(argv[(i += 1)] || '.');
    else if (a.startsWith('--baseline=')) args.baseline = path.resolve(a.slice('--baseline='.length));
  }
  return args;
}

async function main() {
  const args = parseArgs(process.argv.slice(2));
  if (args.updateBaseline) {
    const result = await updateBaseline({ contentRoot: args.content, baselinePath: args.baseline });
    if (!result.ok) {
      if (result.error) console.error(result.error);
      for (const item of result.hard || []) {
        console.error(`${item.file} [${item.code}] ${item.message}`);
      }
      console.error('存在不可豁免的硬性违规，未更新基线。');
      process.exitCode = 1;
      return;
    }
    const total = Object.values(result.baseline.exceptions).reduce((sum, list) => sum + list.length, 0);
    console.log(`已写入基线 ${rel(args.baseline)}：legacyCourses ${result.baseline.legacyCourses.length} 门，豁免 ${total} 项。`);
    return;
  }
  const result = await auditStandard({
    course: args.course,
    contentRoot: args.content,
    baselinePath: args.baseline,
  });
  const output = report(result, { json: args.json, verbose: args.verbose });
  if (args.json) console.log(JSON.stringify(output, null, 2));
  else console.log(output);
  process.exitCode = isFailedReport(output, args) ? 1 : 0;
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  main().catch((err) => {
    console.error(err.message);
    process.exitCode = 1;
  });
}
