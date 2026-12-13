# 主题包格式（Theme Pack）

主题包是一份 JSON 文件，描述**一套外观模板**：六个颜色角色、八个组件组的材质、可选的官方 token 覆盖和可选的附加 CSS。应用主题时，客户端把这些值**复制**进外观状态（不会长期引用主题文件），所以主题文件是只读素材，状态才是界面的事实来源。

机器可校验的定义在 [`../schema/theme-pack.schema.json`](../schema/theme-pack.schema.json)（JSON Schema draft 2020-12），本文解释每个字段的语义与使用约定。

## 存放在哪里

| 类型 | 位置 | 命名空间 | 可写 |
| --- | --- | --- | --- |
| 内置主题 | 插件包 `themes/*.json`（由代码里的内置清单登记） | `builtin:<slug>` | 否，随插件升级替换 |
| 用户主题 | `<DSH_HOME>/storages/dsh-ui-beautify/themes/<slug>.json` | `user:<slug>` | 是，导入 / 删除 |
| 已应用副本 | `<DSH_HOME>/storages/dsh-ui-beautify/state.json` 里的 `colors` / `components` / `tokens` / `customCss` | — | 由客户端写状态 |

`DSH_HOME` 默认 `~/.dsh`（Windows：`C:\Users\<你>\.dsh`），可用环境变量覆盖。文件里的 `id` 是裸 slug（如 `ocean`），宿主对外加命名空间前缀（`builtin:ocean`）。用户主题与内置主题是两个命名空间，同 slug 不冲突。

## 完整格式

```json
{
  "schemaVersion": 1,
  "id": "ocean",
  "name": "深海蓝",
  "author": "dsh-ui-beautify",
  "testedHost": "0.3.0-rc.1",
  "colors": {
    "accent": "#2563eb",
    "background": "#f4f7fc",
    "panel": "#ffffff",
    "input": "#ffffff",
    "text": "#1e3a8a",
    "border": "#dce3f0"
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
  "background": { "url": "", "fit": "cover", "position": "center", "scrim": 0.2 },
  "tokens": {},
  "css": ""
}
```

### 顶层字段

| 字段 | 必填 | 类型 / 约束 | 说明 |
| --- | --- | --- | --- |
| `schemaVersion` | 是 | 常量 `1` | 格式版本；不兼容变更才会升 2 |
| `id` | 是 | 小写 slug，1–64 字符（字母、数字、连字符、下划线） | 与文件名一致；宿主暴露为 `builtin:<id>` / `user:<id>` |
| `name` | 是 | 1–80 字符 | 界面显示名，可用中文 |
| `author` | 否 | ≤120 字符 | 作者；内置主题统一 `dsh-ui-beautify` |
| `testedHost` | 否 | ≤40 字符 | 验证过的 DSH 版本，便于排障 |
| `colors` | 是 | 六个角色，全部必填 | 见下 |
| `components` | 是 | 八个组件组，全部必填 | 见下 |
| `background` | 否 | 对象 | 主题自带背景模板；内置主题 `url` 恒为空 |
| `tokens` | 否 | 对象，默认 `{}` | 官方 `--dsw-*` token 覆盖，两种配色模式都必填 |
| `css` | 否 | 字符串，默认 `""` | 附加 CSS，见「CSS 的安全边界」 |

未知字段会被 schema 拒绝（`additionalProperties: false`），避免拼写错误被静默忽略；宿主在导入时会忽略未知字段并按已知字段清洗。

## 颜色角色

`colors` 的六个键是固定的，不允许增删：

| 键 | 视觉职责 | 典型消费者 |
| --- | --- | --- |
| `accent` | 强调色 | 链接、选中态、主按钮、加载指示、焦点环 |
| `background` | 应用底色 | 文档画布、会话主区底色 |
| `panel` | 面板表面 | 侧边栏、卡片、设置面板 |
| `input` | 输入表面 | composer、文本框、搜索框 |
| `text` | 主文字色 | 正文、标题 |
| `border` | 描边与分隔线 | 卡片边、输入框边、分隔线 |

取值是 CSS 颜色：`#rgb` / `#rrggbb` / `#rrggbbaa`、`rgb()` / `rgba()` / `hsl()`，**或者空字符串**。空串表示「沿用宿主默认」，`default` 主题的六个角色全是空串。颜色名、`var()`、`transparent` 等其它写法不会被采用（该角色退回宿主默认），因此主题里的颜色请只写上面几种。

颜色角色是**单一颜色**，不区分浅色/深色；主题描述一套值。官方 `light` / `dark` 偏好仍由 DSH 主题服务决定，插件不接管。

## 组件组

`components` 固定八组，与状态里的组一一对应：

| 组 | 对应区域 | 说明 |
| --- | --- | --- |
| `sidebar` | 侧边栏 | 导航、会话列表所在的整列 |
| `conversation` | 会话主区 | 消息列表所在的大面 |
| `composer` | 输入区 | composer 与底部工具条 |
| `message` | 消息 | 消息气泡 / 消息卡片 |
| `settings` | 设置面板 | 设置弹层的表面 |
| `menu` | 菜单 / 浮层 | 右键菜单、下拉菜单、浮层 |
| `code` | 代码 | 代码块、等宽内容 |
| `buttons` | 按钮 | 主按钮与次按钮 |

每组两个参数：

| 参数 | 范围 | 语义 |
| --- | --- | --- |
| `opacity` | `0`–`1`（number） | 表面不透明度；`1` 完全不透明，`0` 全透明 |
| `blur` | `0`–`20`（integer，px） | 表面背后的模糊半径；`0` 不加模糊。当前仅 `menu` 与 `composer` 有稳定选择器并实际施加，其它组保留字段用于主题兼容 |

语义是「材质」而不是「颜色」：

- 把 `conversation.opacity` 调低，会话区就会半透并透出壁纸；把 `menu.blur` 或 `composer.blur` 调高，对应的浮层/输入区会形成毛玻璃。
- 想保持文字可读，通常把 `message` / `code` 留在 `opacity: 1`。
- `opacity` 与 `blur` 都是**叠加在颜色之上**的渲染参数；颜色缺省时仍按官方主题上色。

## 背景模板

`background` 是主题可携带的背景设置，但**内置主题一律不强制壁纸**：

| 字段 | 取值 | 说明 |
| --- | --- | --- |
| `url` | 字符串 | 背景地址。内置主题恒为 `""`；应用主题时**保留当前壁纸**，不会用主题的 `url` 覆盖用户选择 |
| `fit` | `cover` / `contain` | 缩放方式 |
| `position` | `center` / `top` / `bottom` | 对齐位置 |
| `scrim` | `0`–`1` | 可读性遮罩强度 |

背景的文件来源（内置壁纸 / 用户上传）由壁纸库和外观状态管理，主题包只描述参数。**应用主题时 `background` 不会被复制进状态**（当前壁纸保持不变），它主要是主题文件里的可选元数据与导出参考。详见 [`ARCHITECTURE.md`](ARCHITECTURE.md#背景层) 与 [`../wallpapers/README.md`](../wallpapers/README.md)。

## tokens

`tokens` 用于覆盖官方 `--dsw-*` token，结构是「token 名 → `{ light, dark }`」：

```json
"tokens": {
  "--dsw-alias-brand-primary": { "light": "#2563eb", "dark": "#818cf8" },
  "--dsw-specific-sidebar-fill": { "light": "#ffffff", "dark": "#1e293b" }
}
```

规则：

- 键必须是官方主题服务接受的 `--dsw-*` 名字；当前公开目录共 14 个（清单见 [`COMPAT-0.2.2.md`](COMPAT-0.2.2.md#14-个公开-token)）。
- **两种模式都必须给值**：只写 `light` 或只写 `dark` 的条目会被丢弃（该 token 不生效），否则切到另一种模式就会失去可读性。值必须是颜色（与 `colors` 相同的 `#hex` / `rgb()` / `hsl()` 写法）。
- 一张主题最多 200 个 token 覆盖；超出部分被忽略。
- 应用主题时，整张 `tokens` 复制进状态；客户端把它作为**一层** `ctx.theme.overrideTokens("ui-beautify", ...)` 施加，而不是逐条注册。
- 同一主题多次应用是「整体替换该层」，不会叠加出重复层。
- 内置主题目前 `tokens` 为空：颜色走 `colors` 角色即可。`tokens` 是给需要覆盖状态色（成功/警告/错误/空闲）、字号无关前景色等细粒度场景的高级口子。

## CSS 的安全边界

`css` 是主题作者唯一能写「任意样式」的入口。客户端把它当**不可信文本**处理：注入到自己持有的 `<style>` 节点里，不经过 `innerHTML`，不执行脚本，切换/重置/卸载时整节点移除。

安全与可维护约定：

1. **不加载外部资源**：不写 `@import`，不用 `url()` 指向网络或本地文件。主题必须自包含，背景图请走壁纸库。
2. **不写整串 CSS Module 哈希类名**：`.uV2eYG_primary` 这类前缀随构建变化，DSH 升级就会失效。优先用 `--dsw-*` token 和稳定的语义属性选择器（例如 `[data-slot="..."]`、组件公开的属性/状态标记）。
3. **不做全局重置**：不要写 `* { ... }`、`html { ... }` 这类会波及设置面板与其它插件的规则；样式应限定在插件自己的作用域内。
4. **不改布局骨架**：主题只做视觉（颜色、遮挡、圆角、阴影），不改尺寸与布局；布局是宿主职责。
5. **不写 `!important` 连发**：优先用 token 与正常优先级；确需覆盖时单条使用并加注释。
6. **长度受控**：`css` 上限 64 KiB（宿主与客户端都会截断超出部分）；大段样式应拆成可读的注释块，便于审查。
7. **可逆**：任何规则都要在「不应用该主题」时完全消失；不要依赖注入顺序或永久副作用。

内置主题的 `css` 都是空串，这是最安全、最可维护的默认。

## 导入 / 导出 / 删除

| 操作 | Remote 调用 | 说明 |
| --- | --- | --- |
| 列出 | `listThemes()` → `{ themes, warnings }` | 内置 + 用户主题合并；单个坏文件只进 `warnings` |
| 读取 | `readTheme(id)` → `{ theme }` | `id` 是带命名空间的引用 |
| 导入 | `saveTheme(theme)` → `{ id, source: 'user', theme }` | 客户端先清洗/校验，宿主再校验并落盘到用户主题目录，id 变成 `user:<slug>` |
| 导出 | 无 Remote 调用（前端生成） | 把**当前外观状态**转成一份主题 JSON 下载（`colors` / `components` / `tokens` / `customCss` 的副本），不是导出某个已有主题 |
| 删除 | `deleteTheme(id)` → `{ deleted: boolean }` | 只删用户主题；`builtin:*` 只读，删除请求会被拒绝或不产生效果 |

导入时的清洗规则（宁可少生效，也不让坏数据进状态）：

- `schemaVersion` 必须是 `1`，否则拒绝导入。
- `id` / `slug` 会被归一为 `user:<slug>`（转小写、非法字符替换为 `-`、最多 64 字符）；同 slug 的已有用户主题被覆盖。
- 缺失或非法的颜色角色退回空串；`components` 的 opacity / blur 会被夹到合法范围；`background` 按状态字段清洗。
- `tokens` 里不是 `{light,dark}` 颜色对的条目被丢弃；`css` 超过 64 KiB 的部分被截断。
- 没有任何一步会让导入整体失败（除 `schemaVersion` 与「不是 JSON 对象」）；清洗后的主题才落盘。

导出的 JSON 可以直接再导入到另一台机器（同一 DSH 版本下），不依赖本机路径。

## 与状态的关系

应用主题后的状态形如（节选）：

```json
{
  "presetId": "builtin:ocean",
  "colors": { "accent": "#2563eb", "...": "..." },
  "components": { "sidebar": { "opacity": 0.9, "blur": 0 }, "...": "..." },
  "tokens": {},
  "customCss": ""
}
```

要点：

- `presetId` 只记录「最近应用了哪个主题」，用于界面上的选中态与「恢复主题默认值」；真正渲染的是复制后的字段。
- **主题文件被删 / 升级后 id 变化，不会让当前外观失效**——状态里已有副本，界面照常渲染；只是无法再「重新应用」那个主题。
- 导出永远导出**当前外观**（`presetId` 为 `custom` 的微调结果也包含在内），因此可以把微调后的外观保存成新主题。
- 手动改颜色 / 组件 / 壁纸后，`presetId` 会变成 `custom`，表示「不再等于任何主题文件的原值」。
- 应用主题不会动 `background`（当前壁纸保持不变），也不会动用户的其它偏好。
- 用户改过的透明度等参数保存在状态里；重新应用主题会覆盖这些微调，这是模板语义的预期行为。

## 最小示例

`themes/default.json`（所有值留空 / 不覆盖）就是最小合法主题：

```json
{
  "schemaVersion": 1,
  "id": "default",
  "name": "默认",
  "colors": { "accent": "", "background": "", "panel": "", "input": "", "text": "", "border": "" },
  "components": {
    "sidebar":      { "opacity": 1, "blur": 0 },
    "conversation": { "opacity": 1, "blur": 0 },
    "composer":     { "opacity": 1, "blur": 0 },
    "message":      { "opacity": 1, "blur": 0 },
    "settings":     { "opacity": 1, "blur": 0 },
    "menu":         { "opacity": 1, "blur": 0 },
    "code":         { "opacity": 1, "blur": 0 },
    "buttons":      { "opacity": 1, "blur": 0 }
  },
  "background": { "url": "", "fit": "cover", "position": "center", "scrim": 0.2 },
  "tokens": {},
  "css": ""
}
```

## 校验

```bash
# 1) 语法
python -m json.tool my-theme.json

# 2) 结构（需要支持 draft 2020-12 的校验器）
python -c "import json,jsonschema; s=json.load(open('schema/theme-pack.schema.json',encoding='utf-8')); d=json.load(open('my-theme.json',encoding='utf-8')); jsonschema.Draft202012Validator(s).validate(d); print('ok')"
```

没有 `jsonschema` 时也可用 Node 的 ajv（draft 2020-12 入口），或在 DSH 客户端里走「导入」——导入前的校验与这份 schema 一致。

## 相关文档

- [`../themes/README.md`](../themes/README.md)：内置主题列表与新增步骤。
- [`../schema/theme-pack.schema.json`](../schema/theme-pack.schema.json)：机器可读定义。
- [`ARCHITECTURE.md`](ARCHITECTURE.md)：主题引擎与状态的关系。
- [`COMPAT-0.2.2.md`](COMPAT-0.2.2.md)：14 个公开 token 与升级维护清单。
