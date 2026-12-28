// 课程标准审计测试：结构、目录、元数据、字数与基线机制。
//
// 所有用例都在 os.tmpdir() 的临时内容根上跑，不读写真实课程。
// 基线条款是「只减不增」：新课程与新讲义的违规永远不能被 --update-baseline 豁免。

import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import test from 'node:test';

import {
  WORD_MIN,
  WORD_MAX,
  auditStandard,
  isFailedReport,
  report,
  updateBaseline,
  validateCourseId,
} from '../scripts/audit-standard.mjs';

const VALID_COVER = '<svg viewBox="0 0 100 100" role="img"><title>封面</title><path d="M0 0 L100 100" /></svg>';

async function makeRoot(t) {
  const root = await fs.mkdtemp(path.join(os.tmpdir(), 'lc-standard-'));
  t.after(() => fs.rm(root, { recursive: true, force: true }));
  return root;
}

// countUnits 口径：每个汉字 1 字，拉丁/数字连续串算 1。h1 标题 2 字 + p 填充。
function lessonHtml(words) {
  const fill = Math.max(1, words - 2);
  return `<!-- lc-lesson v1 -->\n<h1>标题</h1>\n<p>${'学'.repeat(fill)}</p>`;
}

async function writeCourse(root, id, options = {}) {
  const {
    lesson = lessonHtml(2600),
    mission = `# ${id}\n\nMission body.\n`,
    cover = VALID_COVER,
    reference = true,
    records = true,
  } = options;
  const dir = path.join(root, id);
  await fs.mkdir(path.join(dir, 'lessons'), { recursive: true });
  if (mission !== null) await fs.writeFile(path.join(dir, 'MISSION.md'), mission);
  if (cover !== null) await fs.writeFile(path.join(dir, 'cover.svg'), cover);
  await fs.writeFile(path.join(dir, 'lessons', '0001-demo.html'), lesson);
  if (reference) {
    await fs.mkdir(path.join(dir, 'reference'), { recursive: true });
    await fs.writeFile(path.join(dir, 'reference', '0001-ref.html'), '<h1>参考</h1>');
  }
  if (records) {
    await fs.mkdir(path.join(dir, 'learning-records'), { recursive: true });
    await fs.writeFile(path.join(dir, 'learning-records', '0001-note.md'), '# 记录\n');
  }
}

function validGroup(courses) {
  return {
    id: 'b-philosophy-psychology',
    name: 'B 哲学与心理',
    description: '中图法 B84：认知偏误与心理学七讲',
    order: 1,
    color: 'mind',
    courses,
  };
}

function validCatalog(extra = {}) {
  return {
    groups: [validGroup(['demo'])],
    courses: { demo: { tags: ['心理', '认知'], summary: '示例课程的一句话说明' } },
    ...extra,
  };
}

async function writeCatalog(root, catalog) {
  await fs.writeFile(path.join(root, 'categories.json'), JSON.stringify(catalog, null, 2));
}

function codes(result) {
  return result.problems.map((problem) => problem.code);
}

test('合格的课程与目录通过标准审计', async (t) => {
  const root = await makeRoot(t);
  await writeCourse(root, 'demo');
  await writeCatalog(root, validCatalog());

  const result = await auditStandard({
    contentRoot: root,
    baselinePath: path.join(root, 'no-baseline.json'),
  });
  assert.deepEqual(result.problems, []);
  assert.equal(result.totals.courses, 1);
  assert.equal(result.totals.lessons, 1);
  assert.equal(result.totals.wordsOk, 1);
  const text = report(result);
  assert.match(text, /(^|\n)OK\n?$/);
  assert.equal(isFailedReport(text), false);
  assert.equal(isFailedReport(report(result, { json: true }), { json: true }), false);
});

test('结构缺失、讲义契约与字数违规都会失败', async (t) => {
  const root = await makeRoot(t);
  await writeCourse(root, 'demo', {
    lesson: lessonHtml(WORD_MIN - 1),
    mission: null,
    cover: null,
    reference: false,
    records: false,
  });
  await writeCourse(root, 'demo-low', { lesson: '没有格式标记的旧讲义' });
  await writeCatalog(
    root,
    validCatalog({
      groups: [validGroup(['demo', 'demo-low'])],
      courses: {
        demo: { tags: ['心理', '认知'], summary: '示例课程的一句话说明' },
        'demo-low': { tags: ['心理', '认知'], summary: '另一门示例课程' },
      },
    }),
  );

  const result = await auditStandard({
    contentRoot: root,
    baselinePath: path.join(root, 'no-baseline.json'),
  });
  const found = codes(result);
  for (const code of [
    'lesson-words',
    'lesson-contract',
    'missing-mission',
    'missing-cover',
    'missing-reference',
    'missing-learning-records',
  ]) {
    assert.ok(found.includes(code), `缺少预期违规 ${code}，实际：${found.join(', ')}`);
  }
  assert.ok(isFailedReport(report(result)));
});

test('超出上限的讲义同样计入字数违规', async (t) => {
  const root = await makeRoot(t);
  await writeCourse(root, 'demo', { lesson: lessonHtml(WORD_MAX + 1) });
  await writeCatalog(root, validCatalog());
  const result = await auditStandard({
    contentRoot: root,
    baselinePath: path.join(root, 'no-baseline.json'),
  });
  assert.ok(result.problems.some((problem) => problem.code === 'lesson-words'));
});

test('目录登记与元数据违规被拦截', async (t) => {
  const root = await makeRoot(t);
  await writeCourse(root, 'demo');
  await writeCourse(root, 'loose');
  await writeCatalog(root, {
    groups: [
      {
        id: 'b-philosophy-psychology',
        name: '心理',
        description: '没有中图法前缀',
        order: 'first',
        color: 'pink',
        courses: ['demo', 'demo', 'ghost'],
      },
    ],
    series: [{ name: '幽灵系列', courses: ['demo', 'nobody'] }],
    courses: {
      demo: { tags: ['只有一个'], summary: '这条摘要故意写得超过三十个字用来触发课程摘要长度上限校验失败的' },
      ghost: { tags: ['造出来', '幽灵'], summary: '不存在的课程' },
    },
  });

  const result = await auditStandard({
    contentRoot: root,
    baselinePath: path.join(root, 'no-baseline.json'),
  });
  const found = new Set(codes(result));
  for (const code of [
    'group-name',
    'group-description',
    'group-color',
    'ghost-course',
    'bad-tags',
    'bad-summary',
    'unregistered',
    'missing-meta',
  ]) {
    assert.ok(found.has(code), `缺少预期违规 ${code}，实际：${[...found].join(', ')}`);
  }

  // 同一门课登记进两个分组也算违规。
  await writeCatalog(
    root,
    validCatalog({
      groups: [validGroup(['demo']), { ...validGroup(['demo']), id: 'second-group' }],
      courses: {
        demo: { tags: ['心理', '认知'], summary: '示例课程的一句话说明' },
        loose: { tags: ['心理', '认知'], summary: '松散课程的一句话说明' },
      },
    }),
  );
  const dup = await auditStandard({
    contentRoot: root,
    baselinePath: path.join(root, 'no-baseline.json'),
  });
  assert.ok(dup.problems.some((problem) => problem.code === 'duplicate-registration'));
});

test('不安全课程 id 与不是课程的目录被拦截', async (t) => {
  const root = await makeRoot(t);
  await writeCourse(root, 'demo');
  await fs.mkdir(path.join(root, 'stray-dir'), { recursive: true });
  await writeCatalog(root, validCatalog());

  assert.equal(validateCourseId('demo'), true);
  assert.equal(validateCourseId('..'), false);
  assert.equal(validateCourseId('.hidden'), false);

  const result = await auditStandard({
    contentRoot: root,
    baselinePath: path.join(root, 'no-baseline.json'),
  });
  assert.ok(result.problems.some((problem) => problem.code === 'not-a-course'));
});

test('基线只豁免 legacyCourses 中已登记的条目，新课程不能借豁免通过', async (t) => {
  const root = await makeRoot(t);
  await writeCourse(root, 'demo', { lesson: lessonHtml(WORD_MIN - 1) });
  await writeCourse(root, 'fresh', { lesson: lessonHtml(WORD_MIN - 1) });
  await writeCatalog(
    root,
    validCatalog({
      groups: [validGroup(['demo', 'fresh'])],
      courses: {
        demo: { tags: ['心理', '认知'], summary: '示例课程的一句话说明' },
        fresh: { tags: ['心理', '认知'], summary: '新课程的一句话说明' },
      },
    }),
  );
  const baselinePath = path.join(root, 'baseline.json');
  await fs.writeFile(
    baselinePath,
    JSON.stringify({
      version: 1,
      legacyCourses: ['demo'],
      exceptions: {
        'lesson-words': ['demo/0001-demo.html', 'fresh/0001-demo.html'],
        'missing-reference': [],
        'missing-learning-records': [],
      },
    }),
  );

  const result = await auditStandard({ contentRoot: root, baselinePath });
  assert.equal(result.totals.grandfathered, 1);
  assert.deepEqual(
    result.problems.map((problem) => `${problem.code}:${problem.course}`),
    ['lesson-words:fresh'],
  );
  assert.ok(result.stale.some((item) => item.key === 'fresh/0001-demo.html' && /legacyCourses/.test(item.reason)));
});

test('基线重复运行只会缩减，不会把新违规或新课程写进豁免', async (t) => {
  const root = await makeRoot(t);
  await writeCourse(root, 'demo', { lesson: lessonHtml(WORD_MIN - 1) });
  await writeCourse(root, 'fresh', { lesson: lessonHtml(WORD_MIN - 1) });
  await writeCatalog(
    root,
    validCatalog({
      groups: [validGroup(['demo', 'fresh'])],
      courses: {
        demo: { tags: ['心理', '认知'], summary: '示例课程的一句话说明' },
        fresh: { tags: ['心理', '认知'], summary: '新课程的一句话说明' },
      },
    }),
  );
  const baselinePath = path.join(root, 'baseline.json');
  await fs.writeFile(
    baselinePath,
    JSON.stringify({
      version: 1,
      legacyCourses: ['demo'],
      exceptions: {
        'lesson-words': [],
        'missing-reference': [],
        'missing-learning-records': ['demo'],
      },
    }),
  );

  const updated = await updateBaseline({ contentRoot: root, baselinePath });
  assert.equal(updated.ok, true);
  assert.deepEqual(updated.baseline.legacyCourses, ['demo']);
  assert.deepEqual(updated.baseline.exceptions['lesson-words'], []);
  assert.deepEqual(updated.baseline.exceptions['missing-learning-records'], []);

  const after = await auditStandard({ contentRoot: root, baselinePath });
  assert.ok(after.problems.some((problem) => problem.code === 'lesson-words' && problem.course === 'demo'));
  assert.ok(after.problems.some((problem) => problem.code === 'lesson-words' && problem.course === 'fresh'));
});

test('首次生成基线会冻结当前课程，之后新课程不再进入 legacyCourses', async (t) => {
  const root = await makeRoot(t);
  await writeCourse(root, 'demo', { lesson: lessonHtml(WORD_MIN - 1), reference: false });
  await writeCatalog(root, validCatalog());
  const baselinePath = path.join(root, 'baseline.json');

  const first = await updateBaseline({ contentRoot: root, baselinePath });
  assert.equal(first.ok, true);
  assert.deepEqual(first.baseline.legacyCourses, ['demo']);
  assert.deepEqual(first.baseline.exceptions['lesson-words'], ['demo/0001-demo.html']);
  assert.deepEqual(first.baseline.exceptions['missing-reference'], ['demo']);

  // 新增一门课后再生成基线：legacyCourses 不变，新课程不会被冻结。
  await writeCourse(root, 'fresh', { lesson: lessonHtml(WORD_MIN - 1) });
  await writeCatalog(
    root,
    validCatalog({
      groups: [validGroup(['demo', 'fresh'])],
      courses: {
        demo: { tags: ['心理', '认知'], summary: '示例课程的一句话说明' },
        fresh: { tags: ['心理', '认知'], summary: '新课程的一句话说明' },
      },
    }),
  );
  const second = await updateBaseline({ contentRoot: root, baselinePath });
  assert.equal(second.ok, true);
  assert.deepEqual(second.baseline.legacyCourses, ['demo']);
  const result = await auditStandard({ contentRoot: root, baselinePath });
  assert.ok(result.problems.some((problem) => problem.code === 'lesson-words' && problem.course === 'fresh'));
});

test('存在硬性违规时拒绝更新基线', async (t) => {
  const root = await makeRoot(t);
  await writeCourse(root, 'demo', { cover: null });
  await writeCatalog(root, validCatalog());
  const baselinePath = path.join(root, 'baseline.json');

  const result = await updateBaseline({ contentRoot: root, baselinePath });
  assert.equal(result.ok, false);
  assert.ok(result.hard.some((item) => item.code === 'missing-cover'));
  await assert.rejects(fs.access(baselinePath));
});
