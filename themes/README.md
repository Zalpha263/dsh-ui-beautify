# 内置主题包

这个目录是 dsh-ui-beautify v5 的**内置主题数据**，也是主题格式的参考实现。客户端与宿主半区都直接读取这些 JSON 文件；它们不是构建产物，改完即生效（重启 DSH 后）。

> 这些文件属于插件包本身，**是只读的内置数据**：插件不会在运行时改写它们，界面里的「应用主题」只是把这套值**复制**进外观状态，不会改动这里的文件。升级插件会整包替换本目录。

## 文件一览

| 文件 | `id` | 名称 | 说明 |
| --- | --- | --- | --- |
| `default.json` | `default` | 默认 | 全部颜色留空、不透明组件；「还原默认」即回到这一套 |
| `ocean.json` | `ocean` | 深海蓝 | 蓝色强调，浅色底 |
| `sand.json` | `sand` | 暖沙 | 琥珀强调，暖白底 |
| `teal.json` | `teal` | 松石绿 | 青绿强调，浅青底 |
| `midnight.json` | `midnight` | 午夜 | 深色配色（深蓝底 + 浅紫强调） |
| `forest.json` | `forest` | 森林 | 绿色强调，浅绿底 |
| `rose.json` | `rose` | 玫瑰 | 玫红强调，浅粉底 |
| `mono.json` | `mono` | 单色 | 中性灰强调，无彩度 |

宿主对外暴露时会在 `id` 前加命名空间：`ocean` → `builtin:ocean`。用户导入的主题用另外的命名空间，永远不会与内置 id 冲突。

## JSON 结构

完整的机器可校验定义见 [`../schema/theme-pack.schema.json`](../schema/theme-pack.schema.json)（JSON Schema draft 2020-12）。下面按字段解释。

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

| 字段 | 类型 | 约束 | 说明 |
| --- | --- | --- | --- |
| `schemaVersion` | number | 必须为 `1` | 格式版本；未来不兼容变更才会升到 2 |
| `id` | string | 小写 slug（小写字母、数字、连字符、下划线，≤64 字符，首字符不能是连字符） | 文件名与 id 一致；宿主加 `builtin:` 前缀 |
| `name` | string | 1–80 字 | 界面显示名，可用中文 |
| `author` | string | — | 内置主题统一为 `dsh-ui-beautify` |
| `testedHost` | string | 语义化版本 | 写这套值验证过的 DSH 版本，便于排障 |
| `colors` | object | 六个角色都必填 | 见下 |
| `components` | object | 八组都必填 | 见下 |
| `background` | object | — | 主题自带的背景设置；**内置主题一律 `url: ""`** |
| `tokens` | object | 可选，默认 `{}` | `{ light, dark }` 两套的 `--dsw-*` token 覆盖 |
| `css` | string | 可选，默认 `""` | 主题附带的 CSS，见「CSS 的安全边界」 |

### 颜色角色 `colors`

| 键 | 用途 | 空值语义 |
| --- | --- | --- |
| `accent` | 强调色：链接、选中态、主按钮、加载指示 | 空串 = 沿用宿主默认 |
| `background` | 应用底色（文档画布 / 对话区底） | 空串 = 沿用宿主默认 |
| `panel` | 面板 / 卡片 / 侧边栏表面 | 空串 = 沿用宿主默认 |
| `input` | 输入框、composer 底色 | 空串 = 沿用宿主默认 |
| `text` | 主文字色 | 空串 = 沿用宿主默认 |
| `border` | 分隔线与描边 | 空串 = 沿用宿主默认 |

`default.json` 六个角色全是空串，表示「不覆盖任何颜色」。其它内置主题都是具体的 `#rrggbb` 值。颜色只接受 `#rgb` / `#rrggbb` / `#rrggbbaa`、`rgb()` / `rgba()` / `hsl()` 与空串；颜色名、`var()` 等其它写法不会被采用（该角色退回宿主默认）。

### 组件组 `components`

每个组件组有两个参数：

- `opacity`：该区域表面的不透明度，`0`–`1` 的数字；`1` 表示完全不透明。
- `blur`：该区域背后内容的高斯模糊半径（px），`0`–`20` 的整数；`0` 表示不模糊。当前仅 `menu` 与 `composer` 有稳定选择器并实际施加，其它组保留字段用于主题兼容。

八个组与界面区域的对应关系：

| 组 | 对应区域 |
| --- | --- |
| `sidebar` | 左侧边栏（导航、会话列表） |
| `conversation` | 会话主区（消息列表所在的大面） |
| `composer` | 底部输入区（composer 与工具条） |
| `message` | 消息气泡 / 消息卡片 |
| `settings` | 设置面板 |
| `menu` | 右键菜单、下拉菜单、浮层 |
| `code` | 代码块与等宽内容 |
| `buttons` | 按钮（含主按钮与次按钮） |

不透明度和模糊叠加在颜色角色之上：颜色先决定「什么色」，组件组决定「多透 / 多虚」。想让某个区域透出壁纸就降低它的 opacity；想让 `menu` / `composer` 形成毛玻璃就加大对应的 blur。`default.json` 里所有组都是 `1` / `0`，即完全实心、不模糊。

### 背景 `background`

| 字段 | 取值 | 说明 |
| --- | --- | --- |
| `url` | 字符串 | 内置主题固定为 `""`；应用主题**不会**强制换壁纸，当前壁纸保持不变。用户背景由壁纸状态单独管理 |
| `fit` | `cover` / `contain` | 壁纸缩放方式（与外观状态里的取值一致） |
| `position` | `center` / `top` / `bottom` | 壁纸对齐位置 |
| `scrim` | `0`–`1` | 壁纸之上的可读性遮罩强度；`0` 无遮罩，`1` 全遮 |

### tokens

`tokens` 是官方主题 token 的覆盖表，两种配色模式都必须给值：

```json
"tokens": {
  "--dsw-alias-brand-primary": { "light": "#2563eb", "dark": "#818cf8" }
}
```

- 键必须是 `ctx.theme.overrideTokens()` 接受的 `--dsw-*` 名字；官方公开目录共 14 个 token（见 [`../docs/THEME-PACK.md`](../docs/THEME-PACK.md)）。
- 值是 `{ "light": "...", "dark": "..." }`，两个值都必须是颜色（与 `colors` 相同的写法）；只写一个模式或写成非颜色值的条目会被**丢弃**（该条不生效），不会让整个主题导入失败。
- 内置主题目前 `tokens` 为空对象，颜色全部走 `colors` 角色；`tokens` 是给需要更细粒度覆盖的高级主题留的口子。

### css

`css` 是主题自带的样式文本，应用主题时注入、切走时整体移除；上限 **64 KiB**，超出部分会被宿主 / 客户端截断。它能做 `colors` / `components` 表达不了的细节，但有安全边界（详见 [`../docs/THEME-PACK.md`](../docs/THEME-PACK.md#css-的安全边界)）：

- 不要写死官方 CSS Module 的哈希类名（`.uV2eYG_primary` 这类前缀会随构建变化），优先用 `--dsw-*` token 与稳定的语义属性选择器。
- 不要用 `url()` 加载外部资源、不要写 `@import`，主题应是自包含的。
- 注入范围仅限本插件自己的样式层，卸载或切换主题时整层移除。

## 怎么新增一个主题

### 方式一：用户主题（推荐，不改插件包）

把主题 JSON 放到：

```
<DSH_HOME>/storages/dsh-ui-beautify/themes/<id>.json
```

- `DSH_HOME` 默认是 `~/.dsh`（Windows 为 `C:\Users\<你>\.dsh`），可用环境变量 `DSH_HOME` 覆盖。
- 文件名建议与 `id` 一致；同名会覆盖旧文件。
- 放好后重启 DSH（或重新打开设置面板）即可在「外观」里看到；用户主题不会被插件升级覆盖，也不会写回插件包。
- 用户主题用独立的命名空间标识，与 `builtin:*` 不冲突；具体导入/删除流程见 [`../docs/THEME-PACK.md`](../docs/THEME-PACK.md)。

### 方式二：贡献为内置主题（改仓库）

1. 复制一份 `ocean.json` 改成新文件，例如 `themes/sakura.json`。
2. 改 `id`（必须与文件名一致）与 `name`，按需替换 `colors` / `components` / `tokens` / `css`。
3. 用 schema 校验（见下）。
4. 宿主会扫描 `themes/` 目录并自动列出内置主题，新增文件即可被枚举；但客户端自带一份**兜底清单**（宿主不可用时使用），若希望离线 / 首屏也能看到新主题，需要同步 `lib/client.js` 里对应的兜底数据。
5. 重新安装/重启 DSH 验证。

### 校验

```bash
# 任意 JSON 工具都能先查语法
python -m json.tool themes/sakura.json

# 用仓库里的 schema 做结构校验（需要支持 draft 2020-12 的校验器，例如 Python jsonschema / ajv）
python -c "import json,jsonschema; schema=json.load(open('schema/theme-pack.schema.json',encoding='utf-8')); doc=json.load(open('themes/sakura.json',encoding='utf-8')); jsonschema.Draft202012Validator(schema).validate(doc); print('ok')"
```

本目录的 8 个内置文件在合入前都会跑一遍 schema 校验与 JSON 解析，确保没有语法错误。

## 设计约定

- **主题是模板，不是补丁**：应用主题时把这套 `colors` / `components` / `tokens` / `css` **复制**进外观状态；之后用户在界面上做的微调不会回写主题文件，主题文件也不会反过来约束用户状态。
- **内置主题不强制壁纸**：`background.url` 恒为 `""`，应用主题只改颜色与材质；壁纸是独立的用户选择。
- **浅色 / 深色**：内置主题按浅色底设计（`midnight` 为深色底）。主题只描述一套值；官方 `light` / `dark` 偏好仍由 DSH 主题服务决定，插件不接管配色模式切换。
- **命名空间**：内置主题在宿主侧统一暴露为 `builtin:<id>`，用户主题用另外的来源前缀；两边 id 不会互相覆盖。
