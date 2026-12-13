# 架构（v5）

本文说明 dsh-ui-beautify v5 的分层、数据流与生命周期。目标读者是维护者与需要判断「某个行为该由哪一层负责」的插件作者。

## 目标与边界

v5 只做两件事：

1. **外观模板**：把主题包里的 `colors` / `components` / `tokens` / `css` 复制进外观状态，形成可撤销的一层覆盖。
2. **整页壁纸**：选择内置或用户上传的图片，按适配方式、位置、不透明度、模糊、遮罩铺在界面背景层。

不做的事：不接管 DSH 的浅色 / 深色偏好（`light` / `dark` / `system` 仍由官方主题服务决定），不注册自定义主题 id 作为持久偏好，不修改官方包文件，不在模块顶层碰 DOM。

## 分层总览

```
┌─────────────────────────────────────────────────────────────┐
│ 浏览器（client half, lib/client.js）                         │
│                                                             │
│  「外观」设置页 (settings.section + settings.section.icon)   │
│        │ 用户操作                                            │
│        ▼                                                    │
│  客户端主题引擎                                              │
│   ├─ token 层      ctx.theme.overrideTokens("ui-beautify")  │
│   ├─ 组件材质层    opacity / blur → 稳定选择器上的自定义属性  │
│   ├─ 背景层        wallpaper + fit/position/opacity/blur/scrim│
│   └─ 自定义 CSS 层 主题包 css（插件自有 <style>，可整体移除） │
│        │                                                    │
│        ▼                                                    │
│  状态镜像 state（内存）──写──▶ localStorage 缓存（首屏用）    │
│        │                                                    │
└────────┼────────────────────────────────────────────────────┘
         │ Remote（uiBeautify 命名空间，JSON 过线）
         ▼
┌─────────────────────────────────────────────────────────────┐
│ 宿主（host half, lib/index.js）                              │
│                                                             │
│  UiBeautifyService (TypertRemoteService)                    │
│   ├─ 状态库    state.json（schemaVersion 2, revision, 原子写）│
│   ├─ 主题库    内置 themes/*.json（只读）+ 用户 themes/       │
│   ├─ 壁纸库    内置 wallpapers/*（只读）+ 用户 wallpapers/     │
│   └─ 迁移      v4 state → state.v4-backup.json + v5 state    │
│                                                             │
│  文件系统：<DSH_HOME>/storages/dsh-ui-beautify/               │
└─────────────────────────────────────────────────────────────┘
```

四层各司其职：**状态**是唯一事实来源，**模板**是只读素材，**渲染层**只消费状态，**Remote** 只做读写与校验。任何一层都不直接改另一层的文件。

## Host 半区

### 服务注册

宿主在插件 `apply()` 里注册一个 `TypertRemoteService`，命名空间固定为 `uiBeautify`。浏览器侧通过 `remote.uiBeautify.<method>()` 调用；方法名与参数名必须与宿主源码逐字一致（Gateway 按源码参数名推导 wire 参数），所以「文档里的参数名」就是「代码里的参数名」。

- 服务随插件 fiber 一起销毁，不需要额外的 `dispose`。
- 每个方法要么返回数据，要么抛可读错误；客户端把失败展示为面板提示，不把异常吞成静默状态。

### 内置库与用户库

| 库 | 位置 | 读写 | 引用格式 |
| --- | --- | --- | --- |
| 内置主题 | 包内 `themes/*.json`（宿主扫描目录枚举；客户端带兜底副本） | 只读 | `builtin:<slug>` |
| 用户主题 | `<DSH_HOME>/storages/dsh-ui-beautify/themes/` | 可读写 | `user:<slug>` |
| 内置壁纸 | 包内 `wallpapers/` + `index.json` | 只读 | `builtin:<filename>` |
| 用户壁纸 | `<DSH_HOME>/storages/dsh-ui-beautify/wallpapers/` | 可读写 | `user:<sha256>.<ext>` |

`DSH_HOME` 取环境变量 `DSH_HOME`，未设置时回落 `~/.dsh`。内置库随插件包升级整体替换；用户库不会被升级覆盖。

宿主枚举库时返回 `{ themes, warnings }`（主题）与 `{ wallpapers, warnings }`（壁纸）。**单个坏文件不应该让整个列表失败**：解析失败的项被跳过，原因进 `warnings`，界面照常可用。

### 状态存储

状态文件：`<DSH_HOME>/storages/dsh-ui-beautify/state.json`。v5 的形状如下（**没有 appearance 外层包装**）：

```json
{
  "schemaVersion": 2,
  "revision": 0,
  "updatedAt": "2026-11-12T03:20:00.000Z",
  "presetId": "builtin:ocean",
  "colors": {
    "accent": "#2563eb", "background": "#f4f7fc", "panel": "#ffffff",
    "input": "#ffffff", "text": "#1e3a8a", "border": "#dce3f0"
  },
  "components": {
    "sidebar":      { "opacity": 0.9,  "blur": 0 },
    "conversation": { "opacity": 0.92, "blur": 0 },
    "composer":     { "opacity": 0.96, "blur": 0 },
    "message":      { "opacity": 1,    "blur": 0 },
    "settings":     { "opacity": 0.98, "blur": 0 },
    "menu":         { "opacity": 0.92, "blur": 8 },
    "code":         { "opacity": 1,    "blur": 0 },
    "buttons":      { "opacity": 1,    "blur": 0 }
  },
  "background": {
    "kind": "none",
    "wallpaperId": "",
    "url": "",
    "fit": "cover",
    "position": "center",
    "opacity": 1,
    "blur": 0,
    "scrim": 0.2
  },
  "tokens": {},
  "customCss": ""
}
```

- `schemaVersion`：v5 固定为 `2`；宿主读写时校验。
- `revision`：单调递增的整数，用于并发控制（见下）。
- `updatedAt`：宿主写入时刷新的 ISO 时间。
- `presetId`：当前应用的主题引用（`builtin:*` / `user:*`）。用户手动微调后变成 `custom`，表示「当前外观已不等于任何主题文件的原值」；默认状态是 `builtin:default`。**它只是「最近应用了谁」的记录**；界面实际渲染以 `colors` / `components` / `tokens` / `customCss` 的副本为准。
- `colors` / `components`：模板复制出来的值；空串颜色表示「沿用宿主默认」。
- `background.kind`：`none`（无壁纸）/ `image`（内置或用户壁纸，配合 `wallpaperId`）/ `url`（直接 URL）/ `legacy`（迁移期保留的旧形态）。
- `tokens`：`--dsw-*` token 的 `{ light, dark }` 覆盖表。
- `customCss`：主题包 `css` 的副本。

宿主持久化约定：

- **原子写**：先写 `state.json.tmp` 再 rename，崩溃不会留下半个 JSON。
- **revision CAS**：`saveState(state, expectedRevision)` 只有在 `expectedRevision` 等于当前 revision 时才写入，并返回新 revision；不匹配时返回 `{ conflict: true, revision, state }`（最新状态），由客户端决定重试或提示。`expectedRevision` 为负数表示跳过校验（显式覆盖），客户端日常保存都传正数。
- 写入时由宿主补 `schemaVersion: 2`、`revision + 1` 与 `updatedAt`；`state.json` 体积上限 1 MiB（只存颜色 / 数值 / 引用，不存图片字节）。
- 读失败（缺失 / 损坏 / 非对象 / 超限）归一为「没有状态」，不抛给客户端。
- 写入前做无损 JSON 与体积校验；非法载荷返回可读错误。
- v4 状态在迁移前先备份为 `state.v4-backup.json`（宿主在 `loadState()` 时复制，只写一次、不覆盖已有备份）；**形状转换在浏览器半区完成**，宿主持久化层只负责原样读写，详见 [`MIGRATION.md`](MIGRATION.md)。

### 输入校验

| 对象 | 规则 |
| --- | --- |
| 主题包 | 符合 [`../schema/theme-pack.schema.json`](../schema/theme-pack.schema.json)：`schemaVersion=1`、`id` 为小写 slug、六个颜色角色、八个组件组、opacity `0..1`、blur `0..20`、scrim `0..1` |
| 用户主题 | `saveTheme` 校验通过后入 `user:<slug>`；同 slug 覆盖旧文件 |
| 壁纸格式 | 只接受 PNG / JPEG / WebP / GIF；以文件内容（魔数）为准，**拒绝 SVG** |
| 壁纸体积 | 单文件 ≤ 16 MiB |
| 壁纸 id | 用户壁纸内容寻址：`user:<sha256>.<ext>`，与用户原文件名无关 |
| 主题/壁纸引用 | `builtin:` 与 `user:` 两个命名空间互不覆盖；未知引用按「不存在」处理，不崩溃 |

## 浏览器半区

### 启动顺序

1. 读 `localStorage["dsh-ui-beautify:cache:v5"]`：小状态缓存，**只存状态、不存图片字节**。命中则先按缓存渲染首屏，避免闪烁。
2. 调 `remote.uiBeautify.loadState()`。宿主是权威：返回 `{ state, revision }` 后覆盖缓存并重新渲染。
3. 宿主无状态（首次安装 / 状态损坏）时沿用缓存，并把缓存回灌一次；两者都没有就用默认状态。
4. 把可用状态写回缓存（通过校验后）。

缓存不可信：它只是首屏加速。任何「宿主已返回」的场景都以宿主值为准。

### 主题引擎

主题包是**模板**，不是补丁：

```
applyTheme(pack):
  1. 取当前状态
  2. colors ← pack.colors（整体替换六个角色）
  3. components ← pack.components（整体替换八组）
  4. tokens ← pack.tokens（整体替换）
  5. customCss ← pack.css（整体替换）
  6. presetId ← builtin:<id> | user:<id>
  7. background 保持不变（应用主题不强制换壁纸）
  8. saveState(next, expectedRevision)
```

因此「应用主题」之后用户在面板上的微调（改透明度、换壁纸、加自定义 CSS）只改状态，不会回写主题文件；再次应用同一主题会用文件里的原值覆盖当前微调。

渲染侧分四层，全部由客户端持有、可整体撤销：

| 层 | 作用 | 实现要点 |
| --- | --- | --- |
| token 层 | 把 `state.tokens` 折成官方 token 覆盖 | 一次 `ctx.theme.overrideTokens("ui-beautify", tokens)`；同一 source 重复调用会整体替换该层；颜色模式取 `light` / `dark` 对 |
| 组件材质层 | 八个组件组的 opacity；blur 目前施加到 menu / composer 的稳定选择器 | 通过稳定选择器 + CSS 自定义属性施加，不写死 CSS Module 哈希类名 |
| 背景层 | 壁纸、适配、位置、不透明度、模糊、遮罩 | 背景图来自 `readWallpaper` 的 base64（客户端转 Blob/Data URL），或 `background.url` |
| 自定义 CSS 层 | 主题包 `css` | 插件自有的一个 `<style>` 节点，切换/卸载时整节点移除 |

### 组件组

固定八组，命名与主题 JSON、状态 JSON 完全一致：

`sidebar`、`conversation`、`composer`、`message`、`settings`、`menu`、`code`、`buttons`。

每组两个值：`opacity`（0–1）与 `blur`（0–20 px）。渲染层把 `opacity` 映射到各区域的表面容器；`blur` 目前只对 `menu` / `composer` 的稳定选择器施加：

- `opacity` 决定「表面色透出多少背景」；`1` 时区域不透明，壁纸只在区域外可见。
- `blur` 决定「表面背后的内容糊多少」；`0` 时不加 `backdrop-filter`。其它组保留该值以兼容主题数据，但当前不施加。
- 不存在的组按默认值（`opacity: 1`, `blur: 0`）处理。

组件组是**材质**，颜色角色是**颜色**：先由 `colors` 决定表面色，再由组件组决定这层色有多透、多虚。两者叠在官方主题之上，官方主题作为兜底。

### 背景层

`background` 的字段决定渲染：

| 字段 | 作用 |
| --- | --- |
| `kind` | `none` 不铺图；`image` 用 `wallpaperId` 读取壁纸；`url` 用 `url` 直接引用；`legacy` 用于迁移兼容 |
| `wallpaperId` | `builtin:<filename>` 或 `user:<sha256>.<ext>` |
| `url` | `kind: "url"` 时的直接地址 |
| `fit` | `cover` / `contain` |
| `position` | `center` / `top` / `bottom` |
| `opacity` | 壁纸层不透明度 0–1 |
| `blur` | 壁纸层模糊 px |
| `scrim` | 壁纸之上的可读性遮罩 0–1 |

内置壁纸在宿主启动时由 `wallpapers/index.json` 登记，文件缺失或损坏只产生 warning。用户壁纸保存时由宿主做格式/体积校验后落盘，删除时按 id 删。

选择壁纸时若所有组件都还是 `opacity: 1`（完全实心，壁纸会被挡住），客户端会先自动把几个大面降到可透视的默认值（会话区、侧边栏、输入区、设置、菜单、消息）；这是一次性的上手默认，之后用户自己的调整不会再被自动改写。

### 状态与缓存

- 内存里的 state 是渲染的唯一输入；每次变更先更新内存（即时可见），再经防抖写宿主。
- `localStorage["dsh-ui-beautify:cache:v5"]` 存状态副本（无图片字节，避免撞 5 MB 配额）。
- v4 的键（`dsh-ui-beautify:preset`、`dsh-ui-beautify:bg`、`dsh-ui-beautify:state`）只读不写，只用于一次性迁移，详见 [`MIGRATION.md`](MIGRATION.md)。
- 宿主侧 `state.json` 是权威；`revision` 冲突时以宿主返回的最新状态为准。

## 数据流

### 启动

```
client boot
  └─ 读 cache:v5 ──命中──▶ 先渲染
  └─ remote.uiBeautify.loadState() ──▶ { state, revision }
        ├─ 有 state ──▶ 应用 state，覆盖缓存
        └─ state=null ──▶ 用缓存（若有）并回灌宿主，否则默认状态
```

### 应用主题

```
用户点「应用」
  └─ 若主题未加载：readTheme(id) 或 listThemes() 里取
  └─ 构造 next state（模板复制，保留 background）
  └─ saveState(next, expectedRevision)
        ├─ { ok: true, revision }       ──▶ 更新 revision，写缓存
        └─ { conflict: true, state }    ──▶ 用宿主 state 重放用户操作或提示重试
```

### 选择 / 上传壁纸

```
内置壁纸：listWallpapers() ──▶ 选中 builtin:<file>
          readWallpaper("builtin:<file>") ──▶ { base64, mime, name, bytes }
          生成 Blob URL，写入 background { kind:"image", wallpaperId, fit, position, ... }

用户上传：本地文件 ──▶ base64
          saveWallpaper(base64, mime) ──▶ { id:"user:<sha256>.<ext>", source:"user", ... }
          readWallpaper(id) 或直接用内存字节渲染
          写入 background { kind:"image", wallpaperId: id, ... }
```

### 导入 / 导出用户主题

```
导入：主题 JSON ──▶ saveTheme(theme) ──▶ { id:"user:<slug>", source:"user", theme }
      ──▶ 出现在主题列表（user:<slug>）
导出：readTheme(id) ──▶ 把 theme 对象另存为 JSON 文件
删除：deleteTheme(id) ──▶ { deleted: boolean }（只删用户主题；builtin 只读）
```

### 重置

```
reset()
  └─ 构造默认状态（presetId builtin:default、colors 空、components 全 1/0、background kind none、tokens {}、customCss ""）
  └─ saveState(next, expectedRevision)
  └─ 缓存同步改写为默认状态（不是删除缓存）
```

「还原默认」不删除用户主题/壁纸文件，只把状态恢复默认。

### 并发与 revision

所有写入都带 `expectedRevision`。宿主在写入成功时把 revision +1 并回传；不匹配时**不写**，返回最新 state：

- 客户端收到 conflict 后：重新应用用户意图一次（基于最新 state 重放），仍冲突则提示「设置已在别处更新」。
- 这样多标签页 / 多设备同时改外观不会互相覆盖。

## Remote API 契约

命名空间：`uiBeautify`。调用形式：`remote.uiBeautify.<method>(...)`。

| 方法 | 参数 | 返回 |
| --- | --- | --- |
| `loadState` | — | `{ state, revision }` |
| `saveState` | `state, expectedRevision` | `{ ok, revision }` 或 `{ conflict: true, revision, state }` |
| `listThemes` | — | `{ themes: Theme[], warnings: string[] }` |
| `readTheme` | `id` | `{ theme: Theme }` |
| `saveTheme` | `theme` | `{ id, source: 'user', theme: Theme }` |
| `deleteTheme` | `id` | `{ deleted: boolean }` |
| `listWallpapers` | — | `{ wallpapers: WallpaperMeta[], warnings: string[] }` |
| `readWallpaper` | `id` | `{ base64, mime, name, bytes }` |
| `saveWallpaper` | `base64, mime` | `{ id, source: 'user', name, mime, bytes }` |
| `deleteWallpaper` | `id` | `{ deleted: boolean }` |

对象形状：

- `Theme`：`{ id, slug, source, name, author, testedHost, colors, components, background, tokens, css }`。`id` 是带命名空间的引用（`builtin:ocean` / `user:my-theme`），`slug` 是文件里的裸 id。
- `WallpaperMeta`：`{ id, source: 'builtin' | 'user', name, mime, bytes }`。

参数名必须与宿主源码逐字一致；改名前先改宿主、再改客户端、再改本文档。

## 反转与释放

插件必须做到「关掉即还原」，v5 的每一项资源都有对应释放路径：

| 资源 | 释放方式 |
| --- | --- |
| token 覆盖层 | `overrideTokens` 返回的 disposer，插件 dispose 时调用 |
| 组件材质层 | 样式由插件样式表/属性承载，随插件卸载整体移除 |
| 背景层 | 背景样式在插件层内；Blob URL 用完即 `URL.revokeObjectURL` |
| 自定义 CSS | 插件自有的 `<style>` 节点，切主题/重置/卸载时移除 |
| 事件监听 / 定时器 | `ctx.effect` 注册，dispose 时统一回收 |
| 设置页 | `settings.section` 与 `settings.section.icon` 的 slot 贡献由 slot 框架在插件卸载时释放 |
| 宿主服务 | `TypertRemoteService` 随插件 fiber 销毁 |

「插件被禁用 / 卸载」后，官方主题回到未覆盖状态；用户文件（`state.json`、`themes/`、`wallpapers/`、`state.v4-backup.json`）不自动删除。

## 失败模式

| 现象 | 设计上的处理 |
| --- | --- |
| 宿主没有 `uiBeautify` 服务（旧宿主 / 宿主半区未加载） | Remote 调用失败被捕获：只用缓存渲染，面板提示「宿主不可用」，设置仍可在当前页面生效但不持久化 |
| `state.json` 损坏 / 超限 | 读为 `null`，按首次安装处理；不阻塞启动 |
| 内置主题/壁纸文件坏了 | 列表跳过该项并带 `warnings`，其余可用 |
| revision 冲突 | 返回最新 state，客户端重放用户意图或提示 |
| 壁纸格式/体积不合法 | 保存失败，返回可读错误，状态不变 |
| 主题包不合法 | `saveTheme` 拒绝，返回可读错误 |
| 主题 id 已存在（用户主题同 slug） | 覆盖旧文件，返回新 theme |
| 应用了不存在的主题引用 | 按「无模板」渲染，保留当前颜色/材质，界面提示，不崩溃 |

## 相关文档

- [`THEME-PACK.md`](THEME-PACK.md)：主题格式与导入导出细节。
- [`COMPAT-0.2.2.md`](COMPAT-0.2.2.md)：面向 DSH 0.2.2-rc.1 的兼容事实与维护清单。
- [`MIGRATION.md`](MIGRATION.md)：v4.2.0 → v5 的迁移、回滚与禁用。
- [`../schema/theme-pack.schema.json`](../schema/theme-pack.schema.json)：机器可校验的主题定义。
