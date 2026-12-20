# dsh-ui-beautify

给 DSH 的 Web 界面换一套好看、好读、随时能还原的外观：**8 套内置主题**、**3 张内置壁纸**，也可以自己上传壁纸、导入主题。设置由 DSH 宿主持久化，重启不丢；所有效果都是可撤销的一层覆盖，卸载插件即恢复官方样式。

v5 是一次完整重写：主题从「写死的四个预设」变成「可复制的主题模板」，壁纸独立成库，浅色 / 深色都跟着官方主题走。

## v5 能做什么

- **8 套内置主题**：默认、深海蓝、暖沙、松石绿、午夜（深色）、森林、玫瑰、单色。一键应用，颜色覆盖强调色、背景、面板、输入框、文字、描边六个角色。
- **组件材质可调**：侧边栏、会话区、输入区、消息、设置面板、菜单、代码、按钮八个区域，各自调不透明度；菜单与输入区还支持毛玻璃模糊，能做出「透出壁纸的磨砂界面」。
- **内置 + 自选壁纸**：极光、沙丘、午夜三张抽象内置图；也可以上传自己的图（PNG / JPEG / WebP / GIF，单张 ≤ 16 MiB），调适配方式、位置、不透明度、模糊与遮罩。
- **用户主题导入 / 导出**：主题就是一份 JSON，导入后进入「我的主题」，可导出、可删除；内置主题只读，不会被子改动。
- **持久 + 并发安全**：状态写在 DSH 宿主里（换浏览器、清缓存、重启桌面版都不丢），浏览器只保留首屏缓存；多窗口同时改会按版本号检测冲突，不会互相覆盖。
- **彻底可逆**：主题 token 层、组件材质、背景层、自定义 CSS 都是插件自己的层，关掉插件即全部移除；「重置」回到官方默认外观。
- **外观设置页**：入口是「设置 → 外观」，带自己的图标；浅色 / 深色模式由 DSH 决定，插件不抢偏好。

## 安装

要求：DSH **`>=0.2.0-rc.1 <0.4.0-0`**。下限依据：`theme.overrideTokens`、`locale`、`slots`、`settings.section`、`remote.$mount` 在 `0.2.0-rc.1` 存在；`settings.section.icon` 是 0.2.1 之后才加的座位，旧宿主上走 `slots.inject` 自动跳过（设置页仍可用，只少一个图标）。插件是手写 ESM，**不需要构建**；仓库里的 `node_modules` 只服务测试。

**Web / CLI 宿主**：

    # 发布态（钉死 commit，最稳）
    dsh plugin --profile web add github:Zalpha263/dsh-ui-beautify#<40 位 commit>

    # 开发态：直接指向本地目录（源码即部署）
    dsh plugin --profile web add D:/path/to/dsh-ui-beautify

    # 升级 / 卸载
    dsh plugin --profile web install
    dsh plugin --profile web remove dsh-ui-beautify

**桌面版（DeepSeek Harness 桌面应用）**：`desktop` profile 由应用独占，不能用命令行加。请在应用侧边栏的**插件**页用**绝对路径**（或仓库地址）添加本插件目录，然后重启应用。

安装完**重启 DSH**，打开「设置 → 外观」即可。

## 使用

### 主题

1. 设置 → 外观 → 主题列表里点一套。
2. 应用主题会把它的颜色、组件材质、token 覆盖、附加 CSS **复制**进当前外观状态；当前壁纸保持不变。
3. 之后手动调的滑块 / 壁纸**不会写回主题文件**；重新点一次同一主题，会用主题文件里的原值覆盖这些微调（这是「模板」的预期行为）。

### 壁纸

1. 在外观页选一张内置壁纸，或点上传选择本地图片（PNG / JPEG / WebP / GIF，≤ 16 MiB；**SVG 不受支持**）。
2. 调适配（`cover` / `contain`）、位置（`center` / `top` / `bottom`）、不透明度、模糊、遮罩。
3. 选「无」即撤掉壁纸。

### 组件材质

外观页给八个区域各一组滑块：

| 区域 | 影响 |
| --- | --- |
| 侧边栏 | 导航与会话列表所在整列 |
| 会话区 | 消息列表所在的大面 |
| 输入区 | composer 与底部工具条 |
| 消息 | 消息气泡 / 卡片 |
| 设置面板 | 设置弹层 |
| 菜单 | 右键菜单、下拉菜单、浮层 |
| 代码 | 代码块 |
| 按钮 | 主按钮与次按钮 |

不透明度越低越透；菜单与输入区的模糊滑块越高越「毛玻璃」。文字区域（消息 / 代码）建议保持不透明。

### 用户主题

- 导入：在「外观」里选择主题 JSON 文件（或粘贴 JSON），校验 / 清洗通过后出现在「我的主题」。
- 导出：把**当前外观**保存成一份主题 JSON 下载（颜色、组件、token、自定义 CSS 的副本），可带到另一台机器再导入；它不是「导出某个已有主题文件」。
- 删除：只删用户主题；内置主题是只读的。

主题格式、颜色角色、组件组、token 与 CSS 安全边界见 [`docs/THEME-PACK.md`](docs/THEME-PACK.md)。

### 重置

设置 → 外观 → 重置：把外观恢复默认（默认主题、无壁纸、不透明组件、无自定义 CSS）。不会删除用户主题与壁纸文件。

## 目录与存储

插件包里：

| 路径 | 内容 |
| --- | --- |
| `themes/` | 8 个内置主题 JSON + 说明（只读） |
| `wallpapers/` | 3 张内置壁纸 + `index.json` 清单（只读） |
| `schema/` | 主题包的 JSON Schema |
| `docs/` | 架构、主题格式、兼容性、迁移文档 |

用户数据在宿主存储目录（`DSH_HOME` 默认 `~/.dsh`，Windows 为 `C:\Users\<你>\.dsh`，可用环境变量 `DSH_HOME` 覆盖）：

    <DSH_HOME>/storages/dsh-ui-beautify/
    ├── state.json            # v5 外观状态（权威）
    ├── state.v4-backup.json  # 从 v4.2.0 升级时的原始状态备份
    ├── themes/               # 用户导入的主题
    └── wallpapers/           # 用户上传的壁纸

浏览器里只有一个首屏缓存 `dsh-ui-beautify:cache:v5`（只存状态，不存图片字节）。它只是缓存：宿主返回后以宿主为准。

## 兼容性

- 面向 DSH **0.3.x**；主题包的 `testedHost` 标记为 `0.3.0-rc.1`，表示按该版本契约编写，实际 UI 仍需在目标宿主机上走查。
- 浅色 / 深色偏好由 DSH 官方主题服务决定；**DSH 不支持把自定义主题设为持久偏好**，所以 v5 的主题状态放在本插件自己的 `state.json`，通过官方 token 覆盖层生效。
- 0.2.0 / 0.2.1 上部分新能力缺失时自动降级：设置页图标使用默认图标、Remote 不可用时进入「只缓存、不持久」模式，不阻塞启动。
- 升级 DSH 前请按 [`docs/COMPAT-0.2.2.md`](docs/COMPAT-0.2.2.md) 的维护清单复核 14 个公开 token 与 Remote 参数。

## 常见问题

| 问题 | 原因与处理 |
| --- | --- |
| 设置里没有「外观」 | 安装后没重启 DSH，或插件未加载；重启后再看 |
| 重启 DSH 后设置丢了 | 宿主半区没有加载（旧宿主 / 只装了客户端半区）；确认 `remote.uiBeautify` 可用并升级宿主 |
| 换浏览器 / 清缓存后外观变了 | 不应发生：宿主是权威；若宿主也没存过（首次安装前），才会只剩默认外观 |
| 壁纸上传失败 | 检查格式（PNG/JPEG/WebP/GIF）、体积（≤ 16 MiB）；SVG 会被明确拒绝 |
| 壁纸有了但文字看不清 | 调高壁纸「遮罩」，或降低背景层不透明度、降低组件透明度 |
| 界面变卡 | 大面积毛玻璃代价高：把 `blur` 调回 0、把组件 `opacity` 调高，或换无壁纸 |
| 升级 v5 后外观变成默认 | 迁移没跑通：查 `state.v4-backup.json` 是否生成，步骤见 [`docs/MIGRATION.md`](docs/MIGRATION.md) |
| 卸载后还有样式残留 | 硬刷新（Ctrl+F5）；必要时重启 DSH。残留状态数据不会自动删，见下 |
| 某个区域颜色没跟着主题走 | 可能命中了非公开 token / 哈希类名；按 `docs/COMPAT-0.2.2.md` 的 token 清单排查 |

## 重置与卸载

- **重置外观**：设置 → 外观 → 重置；或删除 `<DSH_HOME>/storages/dsh-ui-beautify/state.json` 后重启（会按首次安装处理）。
- **临时禁用**：在 profile 的 `cordis.patch.yml` 里给 `ui-beautify` 行加 `disabled: true` 并重启，数据保留（详见迁移文档）。
- **卸载插件**：`dsh plugin --profile web remove dsh-ui-beautify`（桌面版在插件页移除）。样式层会随插件卸载全部撤销。
- **彻底清理数据**：确认不再需要后，手动删除 `<DSH_HOME>/storages/dsh-ui-beautify/` 整个目录。
- 回滚到 v4.2.0 的步骤见 [`docs/MIGRATION.md`](docs/MIGRATION.md#回滚到-v420)。

## 开发者

两个半区都是手写源码，没有构建步骤：

| 文件 | 职责 |
| --- | --- |
| `lib/index.js` | Host 半区入口：导出 `apply`、`CONTRIBUTION` 与 `UiBeautifyService` |
| `lib/host/service.js` | `uiBeautify` Remote 服务：`loadState` / `saveState`、主题与壁纸方法、手工 Remote 描述符 |
| `lib/host/state-store.js` | 宿主状态文件：原子写、体积校验、v4 备份（`state.v4-backup.json`） |
| `lib/host/theme-library.js` | 内置 / 用户主题枚举、读取、导入、删除 |
| `lib/host/wallpaper-library.js` | 内置 / 用户壁纸枚举、读取、上传（内容寻址）、删除 |
| `lib/host/paths.js` | `DSH_HOME` / 包内目录 / 用户目录解析 |
| `lib/client.js` | 浏览器半区：设置页、主题引擎、背景层、缓存与 v4 迁移 |
| `themes/` | 内置主题数据（只读） |
| `wallpapers/` | 内置壁纸与清单（只读） |
| `schema/theme-pack.schema.json` | 主题包 JSON Schema |
| `test/` | 测试脚本（node 直接运行，共四个文件） |
| `docs/` | 架构 / 主题格式 / 兼容性 / 迁移 |

测试（都是直接运行的脚本；`npm test` 会把四个文件按顺序串起来跑，在受限沙箱里也可用）：

    node test/client-smoke.test.mjs
    node test/state.test.mjs
    node test/asset.test.mjs
    node test/host.test.mjs

    # 语法检查
    node --check lib/index.js
    node --check lib/host/service.js
    node --check lib/client.js

校验内置主题 JSON：

    python -m json.tool themes/ocean.json
    python -c "import json,jsonschema; s=json.load(open('schema/theme-pack.schema.json',encoding='utf-8')); d=json.load(open('themes/ocean.json',encoding='utf-8')); jsonschema.Draft202012Validator(s).validate(d); print('ok')"

## 更新日志

### v5.1.1
- **放宽兼容范围**：`engines.dsh` / peer 放宽为 **`>=0.2.0-rc.1 <0.4.0-0`**。依据：`theme.overrideTokens`、39 个 `--dsw-*` token、`locale`、`slots`、`settings.section`、`remote.$mount` 在 `0.2.0-rc.1` 都在。
- **已知降级**：`settings.section.icon` 座位在 0.2.0-rc.1 尚未声明，插件用 `slots.inject` 注册，旧宿主上自动跳过 —— 设置页正常，只是少一个图标。

### v5.1.0
- **适配 DSH 0.3.0-rc.1**：`engines.dsh` / peer 统一为 `>=0.3.0-rc.1 <0.4.0-0`；dev 依赖新增 `@deepseek-ai/cordis ~4.2.0` 并把 typert-protocol 对齐 `0.3.0-rc.1`。
- **兼容核对（代码零改动）**：`ctx.theme.overrideTokens`、39 个 `--dsw-*` token（宿主 453 个定义里全部命中）、`settings.section` / `settings.section.icon` 注册形状、`ctx.locale`、`remote.$mount` + 10 个 strict 描述符与手工 Remote 标记、`body[data-ds-dark-theme]` / `[data-composer-card]` / `[role="menu"]` 选择器、`<DSH_HOME>/storages/dsh-ui-beautify` 落盘 —— 全部兼容；新增的标准 props（`useTheme` 等）只是宿主注入，本插件组件不读。
- **元数据**：主题包 `testedHost` 由 `0.2.2-rc.1` 更新为 `0.3.0-rc.1`。
- **验证**：`npm test` 30/30（client-smoke 13 / state 7 / asset 6 / host 4）；真实 0.3.0-rc.1 typert-registry 注册 10 个 descriptor 成功；隔离 profile 真实挂载通过。

### v5.0.0

- **整体重写**：主题从写死预设改为「主题模板 → 复制进状态」，新增 8 套内置主题（含深色「午夜」）与用户主题导入 / 导出。
- **壁纸独立成库**：3 张内置抽象壁纸 + 用户上传；新增适配、位置、不透明度、模糊、遮罩；SVG 明确拒绝、单文件上限 16 MiB。
- **状态结构升级**：`state.json` 升到 schemaVersion 2（`presetId` / `colors` / `components` / `background` / `tokens` / `customCss`），带 revision 并发控制；v4.2.0 状态由宿主备份为 `state.v4-backup.json`，浏览器半区自动转换。
- **新设置页**：「设置 → 外观」，包含主题、壁纸、八组材质滑块与重置。
- **新 Remote 契约**：`loadState` / `saveState` / `listThemes` / `readTheme` / `saveTheme` / `deleteTheme` / `listWallpapers` / `readWallpaper` / `saveWallpaper` / `deleteWallpaper`。
- **文档**：新增 `docs/ARCHITECTURE.md`、`docs/THEME-PACK.md`、`docs/COMPAT-0.2.2.md`、`docs/MIGRATION.md`，主题与壁纸目录各带 README。

更早版本的更新记录见 git 历史；v4.2.0 及以前的持久化与预设行为已由 v5 取代。

## License

[MITNC-1.0](LICENSE)
