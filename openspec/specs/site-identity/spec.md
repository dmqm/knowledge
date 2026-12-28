# site-identity Specification

## Purpose

定义拾页在浏览器标签、手机主屏与 PWA 场景下的站点标识资产：同一套视觉几何、可重复生成、文件名长期稳定。

## Requirements

### Requirement: 图标视觉一致

favicon、apple-touch-icon 与 PWA 192/512 图标 SHALL 共用同一套几何：相同的背景圆角比例、相同厚度的书页中缝、相同的前景位置；SVG 与 PNG SHALL NOT 出现一方圆角、一方满幅方角的差异。16px 渲染下书页中缝 SHALL 仍可辨识且不与书页粘连。

#### Scenario: SVG 与 PNG 几何一致

- **WHEN** 把 `favicon.svg` 与 `icon-512.png` 缩放到同一尺寸并叠加比较
- **THEN** 背景圆角、中缝宽度与前景位置一致（64px 基准下偏差不超过 2px）

#### Scenario: 最小尺寸可辨识

- **WHEN** 站点图标以 16×16 显示在浏览器标签页
- **THEN** 书页中缝仍可见，不与白色书页融为一体

### Requirement: PWA 图标安全区

maskable 图标 SHALL 将前景置于中心直径 80% 的安全圆内，四角 SHALL 为不透明背景色，SHALL NOT 依赖透明留白；`apple-touch-icon` SHALL 为满幅不透明方形底。

#### Scenario: 圆形裁切不切到前景

- **WHEN** 系统按圆形或圆角遮罩裁切 `icon-192.png`
- **THEN** 书页与中缝完整可见，不被裁掉

#### Scenario: 四角不透明

- **WHEN** 查看 `apple-touch-icon.png` 与 `icon-512.png` 的四角像素
- **THEN** 四角均为不透明背景色，没有透明像素

### Requirement: 零依赖可重复生成

图标资产 SHALL 能由仓库内脚本仅用 Node 内置模块重新生成；生成过程 SHALL NOT 引入第三方依赖、网络请求或额外构建步骤，且同一输入 SHALL 产生字节一致的结果。

#### Scenario: 重新生成可复现

- **WHEN** 在干净工作区运行图标生成脚本两次
- **THEN** 两次生成的 PNG 字节完全一致

#### Scenario: 不引入依赖

- **WHEN** 生成脚本落地后检查 `package.json`
- **THEN** 依赖列表仍为空，生成命令不访问网络

### Requirement: 资产文件名稳定

图标文件名与引用路径 SHALL 保持 `favicon.svg`、`apple-touch-icon.png`、`icon-192.png`、`icon-512.png`；`public/index.html` 的四个绝对路径字面量与 `site.webmanifest` 的 icons 条目 SHALL NOT 改动。

#### Scenario: 换图不换名仍可导出

- **WHEN** 重绘后的图标以原文件名替换，运行 `node scripts/export.mjs`
- **THEN** 导出成功，`dist/assets/` 下四个图标齐全，无替换锚点报错

#### Scenario: 引用不变

- **WHEN** 检查 `public/index.html` 与 `public/site.webmanifest`
- **THEN** 图标引用字符串与改动前完全一致
