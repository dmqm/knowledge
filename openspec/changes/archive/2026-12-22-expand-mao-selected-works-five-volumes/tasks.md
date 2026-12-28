# Tasks

## 1. 目录重构与元数据

- [x] 1.1 删除旧单门 `courses/mao-selected-works/`；在 `courses/categories.json` 的 `a-marxism-mao.courses` 登记 `mao-selected-works-01`…`-05`，新增 `series[]`「《毛泽东选集》五卷精读」按 01→05 排列，补充 5 门课的 `tags` 与 `summary`。验证：`node scripts/audit-standard.mjs --json` 目录类问题清零
- [x] 1.2 为五门课分别建立 `MISSION.md`、`NOTES.md`、`RESOURCES.md`、`learning-records/0001-workspace-setup.md` 与唯一 `cover.svg`。验证：`node scripts/audit-covers.mjs` 通过，5 张封面互不重复且不与既有课程重复
- [x] 1.3 更新 `tests/covers.test.mjs` 真实课程计数 56→60、`AGENTS.md` 用例数说明。验证：`node --test tests/covers.test.mjs` 通过

## 2. 第一卷课程（mao-selected-works-01，11 讲）

- [x] 2.1 讲义 0001–0011 全部写完（导读、阶级分析、农民运动、红色政权与井冈山、建党建军与星火、反对本本主义、苏区经济与群众工作、统一战线策略、中国革命战争的战略问题、实践论、矛盾论）。验证：11 讲契约与字数达标
- [x] 2.2 参考页 `reference/0001-volume-glossary.html`、`reference/0002-volume-reading-map.html`。验证：契约通过、篇目与 12371 第一卷目录一致

## 3. 第二卷课程（mao-selected-works-02，11 讲）

- [x] 3.1 讲义 0001–0011 全部写完（导读、抗战方针与反对自由主义、抗日游击战争、论持久战上、论持久战下、党建与独立自主、青年知识分子与国际主义、中国革命和中国共产党、新民主主义论上、新民主主义论下与宪政、根据地政权与策略）。验证：11 讲契约与字数达标
- [x] 3.2 参考页 `reference/0001-volume-glossary.html`、`reference/0002-volume-reading-map.html`。验证：契约通过、篇目与 12371 第二卷目录一致

## 4. 第三卷课程（mao-selected-works-03，11 讲）

- [x] 4.1 讲义 0001–0011 全部写完（导读、调查研究与改造我们的学习、整顿党的作风、反对党八股、延安文艺座谈会讲话上/下、经济与财政、组织起来与领导方法、为人民服务与愚公移山、论联合政府上、论联合政府下与历史问题决议）。验证：11 讲契约与字数达标
- [x] 4.2 参考页 `reference/0001-volume-glossary.html`、`reference/0002-volume-reading-map.html`。验证：契约通过、篇目与 12371 第三卷目录一致

## 5. 第四卷课程（mao-selected-works-04，12 讲）

- [x] 5.1 讲义 0001–0012 全部写完（导读、抗战胜利后的时局与重庆谈判、自卫战争与战略战术、解放区建设与早期土改、目前形势和我们的任务、土改总路线与纠偏、城市接管与群众办报、三大战役、将革命进行到底、七届二中全会与党委会工作方法、论人民民主专政、建国前外交与全卷收束）。验证：12 讲契约与字数达标
- [x] 5.2 参考页 `reference/0001-volume-glossary.html`、`reference/0002-volume-reading-map.html`。验证：契约通过、篇目与 12371 第四卷目录一致

## 6. 第五卷课程（mao-selected-works-05，12 讲）

- [x] 6.1 讲义 0001–0012 全部写完（导读与版本边界、建国与经济恢复、抗美援朝与建国初期政治运动、三反五反与阶级关系、过渡时期总路线与宪法、农业合作化、论十大关系上、论十大关系下、两类矛盾学说上、人民内部矛盾方针下、整风宣传与 1957 年转折、国际形势与党内团结及全卷回顾）。验证：12 讲契约与字数达标
- [x] 6.2 参考页 `reference/0001-volume-glossary.html`、`reference/0002-volume-reading-map.html`。验证：契约通过、篇目与第五卷目录一致、明确 1977 年出版与 1991 年第二版不再收录

## 7. 集成验收

- [x] 7.1 全量 `npm run audit` 退出码 0；`node --test` 全绿；`node scripts/migrate-lesson.mjs --check --all` 通过
- [x] 7.2 `node scripts/export.mjs` 成功，`api/courses.json` 中五门课归属 `a-marxism-mao`、系列顺序 01→05，`api/groups/a-marxism-mao.json` 含 57 讲
- [x] 7.3 外链核对：全部外部 URL 都在对应课程 `RESOURCES.md` 中且实测 200；抽查篇名、日期、卷次与已核验目录一致

## Workflow follow-up

- 归档 change：`openspec archive expand-mao-selected-works-five-volumes`，随后提交并推送更新 PR。
