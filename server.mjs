// Shiye — a local, mobile-friendly reader that aggregates the
// `teach` workspaces living under the content root.
//
// Zero third-party dependencies: it runs on Node's built-in `http` server.
//
//   node server.mjs                 # listens on 127.0.0.1:4321
//   node server.mjs --host 0.0.0.0  # expose to your LAN
//   LC_PASSWORD=secret node server.mjs
//
// Config precedence: CLI flags > environment > config.json > defaults.

import http from 'node:http';
import fs from 'node:fs';
import fsp from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import {
  applyCatalog,
  buildCourseDetail,
  buildCourseSummary,
  buildGroupDetail,
  buildGroups,
  exists,
  readCatalog,
  readCourse,
  readCourseStubs,
  scanCourses,
  searchCourses,
} from './lib/scan.mjs';
import { progressStore } from './lib/store.mjs';
import { makeAuth } from './lib/auth.mjs';
import {
  isInside,
  isSameOrInside,
  isSafeCourseId,
  isSafePathSegment,
  realPath,
} from './lib/safe-path.mjs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

// ---------------------------------------------------------------------------
// Config
// ---------------------------------------------------------------------------

// A missing config.json is a supported state (built-in defaults). A config
// file that exists but cannot be read or parsed is *not*: silently treating it
// as "no config" used to drop the password and expose the portal unauthenticated.
function assertConfigField(name, value, ok) {
  if (value === undefined) return;
  if (!ok(value)) {
    throw new Error(`配置文件字段 ${name} 类型或取值不合法: ${JSON.stringify(value)}`);
  }
}

async function loadConfig() {
  const defaults = { host: '127.0.0.1', port: 4321, password: '', contentRoot: './courses' };
  const configPath = path.join(__dirname, 'config.json');
  let fileConfig = {};

  let raw;
  try {
    raw = await fsp.readFile(configPath, 'utf8');
  } catch (err) {
    if (err.code !== 'ENOENT') {
      throw new Error(`无法读取配置文件 ${configPath}: ${err.message}`);
    }
  }

  if (raw !== undefined) {
    try {
      fileConfig = JSON.parse(raw);
    } catch (err) {
      throw new Error(`配置文件不是合法 JSON (${configPath}): ${err.message}`);
    }
    if (!fileConfig || typeof fileConfig !== 'object' || Array.isArray(fileConfig)) {
      throw new Error(`配置文件必须是 JSON 对象 (${configPath})`);
    }
    assertConfigField('host', fileConfig.host, (v) => typeof v === 'string' && v.trim() !== '');
    assertConfigField(
      'port',
      fileConfig.port,
      (v) =>
        (typeof v === 'number' || (typeof v === 'string' && v.trim() !== '')) &&
        Number.isInteger(Number(v)) &&
        Number(v) >= 0 &&
        Number(v) <= 65535,
    );
    assertConfigField('password', fileConfig.password, (v) => typeof v === 'string');
    assertConfigField(
      'contentRoot',
      fileConfig.contentRoot,
      (v) => typeof v === 'string' && v.trim() !== '',
    );
  }

  const argv = process.argv.slice(2);
  const flag = (name) => {
    const i = argv.indexOf(`--${name}`);
    if (i !== -1 && argv[i + 1] && !argv[i + 1].startsWith('--')) return argv[i + 1];
    return undefined;
  };

  const cfg = {
    host: flag('host') ?? process.env.LC_HOST ?? fileConfig.host ?? defaults.host,
    port: Number(flag('port') ?? process.env.LC_PORT ?? fileConfig.port ?? defaults.port),
    password: flag('password') ?? process.env.LC_PASSWORD ?? fileConfig.password ?? defaults.password,
    contentRoot: path.resolve(
      __dirname,
      flag('content') ?? process.env.LC_CONTENT_ROOT ?? fileConfig.contentRoot ?? defaults.contentRoot,
    ),
    publicRoot: path.join(__dirname, 'public'),
    dataDir: path.join(__dirname, 'data'),
  };
  if (flag('no-password')) cfg.password = '';
  return cfg;
}

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.mjs': 'text/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.md': 'text/plain; charset=utf-8',
  '.txt': 'text/plain; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.gif': 'image/gif',
  '.webp': 'image/webp',
  '.ico': 'image/x-icon',
  '.webmanifest': 'application/manifest+json',
  '.woff2': 'font/woff2',
  '.woff': 'font/woff',
};

function contentType(file) {
  return MIME[path.extname(file).toLowerCase()] || 'application/octet-stream';
}

function parseCookies(req) {
  const header = req.headers.cookie || '';
  const out = {};
  for (const part of header.split(';')) {
    const idx = part.indexOf('=');
    if (idx === -1) continue;
    out[part.slice(0, idx).trim()] = decodeURIComponent(part.slice(idx + 1).trim());
  }
  return out;
}

function readBody(req, limit = 1024 * 512) {
  return new Promise((resolve, reject) => {
    let size = 0;
    const chunks = [];
    req.on('data', (chunk) => {
      size += chunk.length;
      if (size > limit) {
        reject(new Error('payload too large'));
        req.destroy();
        return;
      }
      chunks.push(chunk);
    });
    req.on('end', () => resolve(Buffer.concat(chunks).toString('utf8')));
    req.on('error', reject);
  });
}

function sendJson(res, status, obj) {
  const body = JSON.stringify(obj);
  res.writeHead(status, {
    'Content-Type': 'application/json; charset=utf-8',
    'Cache-Control': 'no-store',
  });
  res.end(body);
}

async function sendFile(res, filePath, { cache = false } = {}) {
  try {
    const stat = await fsp.stat(filePath);
    if (!stat.isFile()) throw new Error('not a file');
    await fsp.access(filePath, fs.constants.R_OK);
    res.writeHead(200, {
      'Content-Type': contentType(filePath),
      'Content-Length': stat.size,
      'Cache-Control': cache ? 'public, max-age=3600' : 'no-cache',
    });
    const stream = fs.createReadStream(filePath);
    // A file that becomes unreadable after the stat must not take the process
    // down with an unhandled stream 'error'.
    stream.on('error', () => res.destroy());
    stream.pipe(res);
  } catch {
    res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' });
    res.end('404 Not Found');
  }
}

// Serve a file from `root`, refusing anything that escapes it. The string
// prefix check is only an early reject: the real check below resolves the
// whole path (symlinks and junctions followed), because a link that lives
// inside `root` can otherwise point anywhere. Escapes are 404 (not 403) so the
// response does not reveal whether the target exists.
async function serveStatic(res, root, rel, opts) {
  let decoded;
  try {
    decoded = decodeURIComponent(rel);
  } catch {
    res.writeHead(400);
    res.end('400 Bad Request');
    return;
  }
  const target = path.resolve(root, '.' + path.posix.normalize('/' + decoded));
  const rootReal = realPath(root);
  const targetReal = realPath(target);
  if (!isSameOrInside(rootReal, targetReal)) {
    res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' });
    res.end('404 Not Found');
    return;
  }
  await sendFile(res, target, opts);
}

function loginPage() {
  return `<!doctype html>
<html lang="zh">
<head>
<meta charset="utf-8" />
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover" />
<title>拾页 · 登录</title>
<style>
  :root { color-scheme: light dark; }
  body { margin:0; min-height:100dvh; display:grid; place-items:center;
         font:16px/1.5 -apple-system,BlinkMacSystemFont,"PingFang SC","Segoe UI",sans-serif;
         background:#0f1115; color:#e8eaed; }
  form { width:min(88vw,340px); display:grid; gap:14px; padding:28px;
         background:#171a20; border:1px solid #262b33; border-radius:16px; }
  h1 { margin:0 0 4px; font-size:20px; }
  p { margin:0; color:#9aa3b2; font-size:13px; }
  input,button { font:inherit; border-radius:10px; border:1px solid #2a303a; padding:12px 14px; }
  input { background:#0f1115; color:#e8eaed; }
  button { background:#3b82f6; color:#fff; border:0; font-weight:600; cursor:pointer; }
  .err { color:#f87171; font-size:13px; min-height:1em; }
</style>
</head>
<body>
  <form method="POST" action="/api/login">
    <h1>拾页</h1>
    <p>请输入访问密码</p>
    <input type="password" name="password" autofocus autocomplete="current-password" placeholder="密码" />
    <div class="err" id="err"></div>
    <button type="submit">进入</button>
  </form>
  <script>
    document.querySelector('form').addEventListener('submit', async (e) => {
      e.preventDefault();
      const err = document.getElementById('err');
      err.textContent = '';
      const res = await fetch('/api/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ password: e.target.password.value }),
      });
      if (res.ok) location.href = '/';
      else err.textContent = '密码不正确';
    });
  </script>
</body>
</html>`;
}

// ---------------------------------------------------------------------------
// API
// ---------------------------------------------------------------------------

// `categories.json` problems are reported once, not on every request (the
// portal rescans the content root per API call, by design — no cache to bust).
let lastCatalogWarning = null;
function reportCatalogWarning(warning) {
  if (!warning || warning === lastCatalogWarning) return;
  lastCatalogWarning = warning;
  console.warn(`[catalog] ${warning}`);
}

// 新格式讲义校验失败：服务器不 500、不丢课程，只按旧格式路径继续渲染并告警。
// 每次 API 请求都会重新扫描内容根，所以同一条告警只打一次；告警本身带文件路径，
// 不同文件不会互相吞掉。
const reportedLessonWarnings = new Set();
function reportLessonWarning(warning) {
  if (!warning || reportedLessonWarnings.has(warning)) return;
  reportedLessonWarnings.add(warning);
  console.warn(`[lesson] ${warning}`);
}

// Resolve a course id to a directory that is provably inside the content root.
// Returns null when the id is not a plain directory name or when the resolved
// real path escapes the root (e.g. `..`, an absolute path, or a symlink).
async function resolveCourseDir(contentRoot, id) {
  if (!isSafeCourseId(id)) return null;
  const rootReal = realPath(contentRoot);
  const dirReal = realPath(path.join(rootReal, id));
  if (!isInside(rootReal, dirReal)) return null;
  return dirReal;
}

async function buildDetail(contentRoot, store, id) {
  const dir = await resolveCourseDir(contentRoot, id);
  if (!dir) return null;
  if (!(await exists(dir))) return null;
  const course = await readCourse(dir, id, { onLessonWarning: reportLessonWarning });
  if (!course) return null;

  // Catalog fields (group/tags/related/prev/next) are computed against *all*
  // courses, but the detail payload only renders this one: a lightweight id +
  // mtime pass is enough, so the page does not re-read every lesson body.
  const catalog = await readCatalog(contentRoot);
  if (catalog.warning) reportCatalogWarning(catalog.warning);
  const stubs = await readCourseStubs(contentRoot);
  applyCatalog(stubs, catalog);
  const stub = stubs.find((entry) => entry.id === course.id);
  if (stub) {
    for (const key of [
      'group',
      'groupId',
      'groupIndex',
      'groupTotal',
      'groupOrder',
      'color',
      'tags',
      'summary',
      'series',
      'seriesIndex',
      'seriesTotal',
      'prev',
      'next',
      'related',
    ]) {
      course[key] = stub[key];
    }
  } else {
    applyCatalog([course], catalog);
  }

  const full = await store.get();

  return {
    course: await buildCourseDetail(course, { dir, courses: stubs }),
    progress: (full.courses[course.id] || {}).lessons || {},
  };
}

async function createCourse(contentRoot, name) {
  const { slugify } = await import('./lib/scan.mjs');
  const id = slugify(name);
  if (!isSafeCourseId(id)) {
    return { error: '主题名称不合法' };
  }
  const dir = path.join(contentRoot, id);
  if (await exists(dir)) {
    return { error: `主题「${id}」已存在` };
  }
  await fsp.mkdir(path.join(dir, 'lessons'), { recursive: true });
  await fsp.mkdir(path.join(dir, 'reference'), { recursive: true });
  await fsp.mkdir(path.join(dir, 'learning-records'), { recursive: true });
  await fsp.mkdir(path.join(dir, 'assets'), { recursive: true });
  await fsp.writeFile(
    path.join(dir, 'MISSION.md'),
    `# Mission: ${name}\n\n## Why\n（为什么想学这个？它会怎样改变你的工作或生活？）\n\n## Success looks like\n- \n\n## Constraints\n- \n\n## Out of scope\n- \n`,
  );
  await fsp.writeFile(
    path.join(dir, 'RESOURCES.md'),
    `# ${name} Resources\n\n## Knowledge\n\n- \n\n## Wisdom (Communities)\n\n- \n`,
  );
  await fsp.writeFile(path.join(dir, 'NOTES.md'), `# Notes\n\n`);

  // Make the workspace usable by the `teach` skill out of the box.
  await fsp.writeFile(
    path.join(dir, 'TEACH.md'),
    `这个目录是一个 \`teach\` 教学 workspace。\n\n要继续学习，请在 OpenCode 中把工作目录切换到这里，然后运行 \`teach\` 技能。\n`,
  );
  return { id };
}

// ---------------------------------------------------------------------------
// Server
// ---------------------------------------------------------------------------

let config;
try {
  config = await loadConfig();
} catch (err) {
  console.error(`启动失败：${err.message}`);
  process.exit(1);
}
await fsp.mkdir(config.contentRoot, { recursive: true });
await fsp.mkdir(config.dataDir, { recursive: true });

const store = progressStore(path.join(config.dataDir, 'progress.json'));
const auth = await makeAuth({ password: config.password, secretFile: path.join(config.dataDir, 'secret') });

// The Host header is only needed as a base for URL parsing, but a malformed one
// must be rejected instead of crashing the process: before this guard,
// `Host: [` made `new URL()` throw outside the request try/catch and Node
// exited with an unhandled ERR_INVALID_URL.
function validHost(host) {
  if (typeof host !== 'string' || host.length === 0) return false;
  if (!/^[^\s/?#@]+$/.test(host)) return false;
  try {
    const parsed = new URL(`http://${host}`);
    return parsed.hostname.length > 0;
  } catch {
    return false;
  }
}

const server = http.createServer(async (req, res) => {
  if (!validHost(req.headers.host)) {
    sendJson(res, 400, { error: 'bad request' });
    return;
  }

  let url;
  try {
    url = new URL(req.url, 'http://localhost');
  } catch {
    sendJson(res, 400, { error: 'bad request' });
    return;
  }
  const pathname = url.pathname;

  try {
    // --- auth gate -------------------------------------------------------
    const cookies = parseCookies(req);
    const authed = !auth.required || auth.verifyCookie(cookies.lc_session);

    if (auth.required && !authed) {
      if (pathname === '/login') {
        res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' });
        res.end(loginPage());
        return;
      }
      if (pathname === '/api/login' && req.method === 'POST') {
        const body = await readBody(req);
        let password = '';
        try {
          password = JSON.parse(body).password;
        } catch {
          password = '';
        }
        if (auth.checkPassword(password)) {
          res.writeHead(200, {
            'Content-Type': 'application/json; charset=utf-8',
            'Set-Cookie': `lc_session=${auth.issue()}; Path=/; HttpOnly; SameSite=Lax; Max-Age=${
              30 * 24 * 3600
            }`,
          });
          res.end(JSON.stringify({ ok: true }));
        } else {
          sendJson(res, 401, { ok: false, error: '密码不正确' });
        }
        return;
      }
      if (pathname.startsWith('/api/')) {
        sendJson(res, 401, { error: 'unauthorized' });
        return;
      }
      res.writeHead(302, { Location: '/login' });
      res.end();
      return;
    }

    // --- api -------------------------------------------------------------
    if (pathname === '/api/state') {
      const progressWarning = await store.getWarning();
      sendJson(res, 200, {
        authRequired: !!auth.required,
        authed: true,
        contentRoot: config.contentRoot,
        progressWarning,
      });
      return;
    }

    if (pathname === '/api/logout' && req.method === 'POST') {
      res.writeHead(200, {
        'Set-Cookie': 'lc_session=; Path=/; HttpOnly; SameSite=Lax; Max-Age=0',
      });
      res.end(JSON.stringify({ ok: true }));
      return;
    }

    if (pathname === '/api/courses' && req.method === 'GET') {
      // The group list comes from the same catalog scan, so a malformed file
      // warns once and the payload still degrades to an empty list.
      let catalog = null;
      const [courses, full] = await Promise.all([
        scanCourses(config.contentRoot, {
          onCatalogWarning: reportCatalogWarning,
          onLessonWarning: reportLessonWarning,
          onCatalog: (value) => {
            catalog = value;
          },
        }),
        store.get(),
      ]);
      sendJson(res, 200, {
        courses: courses.map((course) => {
          const map = (full.courses[course.id] || {}).lessons || {};
          const done = course.lessons.filter(
            (lesson) => map[lesson.file] && map[lesson.file].status === 'done',
          ).length;
          return buildCourseSummary(course, { done, courses });
        }),
        groups: buildGroups(catalog, courses),
      });
      return;
    }

    if (pathname === '/api/courses' && req.method === 'POST') {
      const body = await readBody(req);
      let name = '';
      try {
        name = String(JSON.parse(body).name || '').trim();
      } catch {
        name = '';
      }
      if (!name) {
        sendJson(res, 400, { error: '请填写主题名称' });
        return;
      }
      const result = await createCourse(config.contentRoot, name);
      if (result.error) {
        sendJson(res, 409, { error: result.error });
        return;
      }
      sendJson(res, 200, { ok: true, id: result.id });
      return;
    }

    const groupMatch = pathname.match(/^\/api\/groups\/([^/]+)$/);
    if (groupMatch && req.method === 'GET') {
      let id;
      try {
        id = decodeURIComponent(groupMatch[1]);
      } catch {
        sendJson(res, 400, { error: '参数不合法' });
        return;
      }
      if (!isSafeCourseId(id)) {
        sendJson(res, 400, { error: '参数不合法' });
        return;
      }
      let catalog = null;
      const courses = await scanCourses(config.contentRoot, {
        onCatalogWarning: reportCatalogWarning,
        onLessonWarning: reportLessonWarning,
        onCatalog: (value) => {
          catalog = value;
        },
      });
      const group = buildGroups(catalog, courses).find((entry) => entry.id === id);
      if (!group) {
        sendJson(res, 404, { error: '未找到该课程组' });
        return;
      }
      const full = await store.get();
      const progress = {};
      for (const courseId of group.courses) {
        progress[courseId] = (full.courses[courseId] || {}).lessons || {};
      }
      sendJson(res, 200, { group: buildGroupDetail(group, courses), progress });
      return;
    }

    const courseMatch = pathname.match(/^\/api\/courses\/([^/]+)$/);
    if (courseMatch) {
      let id;
      try {
        id = decodeURIComponent(courseMatch[1]);
      } catch {
        sendJson(res, 400, { error: '参数不合法' });
        return;
      }
      if (req.method === 'GET') {
        const detail = await buildDetail(config.contentRoot, store, id);
        if (!detail) {
          sendJson(res, 404, { error: '未找到该主题' });
          return;
        }
        sendJson(res, 200, detail);
        return;
      }
      if (req.method === 'DELETE') {
        const from = await resolveCourseDir(config.contentRoot, id);
        if (!from) {
          sendJson(res, 400, { error: '参数不合法' });
          return;
        }
        const stat = await fsp.stat(from).catch(() => null);
        if (!stat || !stat.isDirectory()) {
          sendJson(res, 404, { error: '未找到该主题' });
          return;
        }
        const trash = path.join(config.contentRoot, '.trash');
        await fsp.mkdir(trash, { recursive: true });
        const to = path.join(trash, `${id}-${Date.now()}`);
        await fsp.rename(from, to);
        sendJson(res, 200, { ok: true, movedTo: path.relative(config.contentRoot, to) });
        return;
      }
    }

    if (pathname === '/api/progress' && req.method === 'POST') {
      const body = await readBody(req);
      let payload = {};
      try {
        payload = JSON.parse(body);
      } catch {
        payload = {};
      }
      if (!payload || typeof payload !== 'object') payload = {};
      const { course, file, status } = payload;
      if (
        typeof course !== 'string' ||
        typeof file !== 'string' ||
        !['done', 'none'].includes(status)
      ) {
        sendJson(res, 400, { error: '参数不完整' });
        return;
      }
      if (!isSafeCourseId(course) || !isSafePathSegment(file)) {
        sendJson(res, 400, { error: '参数不合法' });
        return;
      }
      const dir = await resolveCourseDir(config.contentRoot, course);
      const known = dir
        ? await readCourse(dir, course, { onLessonWarning: reportLessonWarning })
        : null;
      if (!known) {
        sendJson(res, 404, { error: '未找到该主题' });
        return;
      }
      if (!known.lessons.some((lesson) => lesson.file === file)) {
        sendJson(res, 404, { error: '未找到该讲义' });
        return;
      }
      const data = await store.setLesson(course, file, status);
      sendJson(res, 200, { ok: true, lessons: (data.courses[course] || {}).lessons || {} });
      return;
    }

    if (pathname === '/api/search') {
      const results = await searchCourses(config.contentRoot, url.searchParams.get('q'));
      sendJson(res, 200, { results });
      return;
    }

    // --- static ----------------------------------------------------------
    if (pathname.startsWith('/files/')) {
      await serveStatic(res, config.contentRoot, pathname.slice('/files/'.length));
      return;
    }

    if (pathname === '/' || pathname === '/index.html') {
      await sendFile(res, path.join(config.publicRoot, 'index.html'));
      return;
    }

    if (pathname === '/favicon.ico') {
      await sendFile(res, path.join(config.publicRoot, 'favicon.svg'));
      return;
    }

    if (pathname === '/site.webmanifest') {
      await sendFile(res, path.join(config.publicRoot, 'site.webmanifest'), { cache: true });
      return;
    }

    if (pathname.startsWith('/assets/')) {
      // no-cache: the portal is edited locally, so a phone on the LAN must not
      // keep a stale app.js/styles.css for an hour.
      await serveStatic(res, config.publicRoot, pathname.slice('/assets/'.length));
      return;
    }

    res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' });
    res.end('404 Not Found');
  } catch (err) {
    console.error('[error]', err);
    if (!res.headersSent) sendJson(res, 500, { error: 'internal error' });
  }
});

server.listen(config.port, config.host, () => {
  const shown = config.host === '0.0.0.0' || config.host === '::' ? '<your-LAN-IP>' : config.host;
  const lines = [
    '',
    '  拾页 Shiye 已启动',
    '',
    `  本机访问:  http://${config.host === '0.0.0.0' ? '127.0.0.1' : config.host}:${config.port}`,
    `  局域网:    http://${shown}:${config.port}`,
    `  内容目录:  ${config.contentRoot}`,
    `  密码保护:  ${config.password ? '已开启' : '未开启'}`,
    '',
  ];
  console.log(lines.join('\n'));
});
