# DSH 0.2.2-rc.1 兼容说明

本文记录 dsh-ui-beautify v5 面向 **DSH 0.2.2-rc.1** 的宿主事实、支持范围、旧版本回退方式，以及每次升级 DSH 后必须复核的清单。所有事实都以本机安装的 0.2.2-rc.1 运行时为准（核对方法见文末「事实来源」）。

## 目标宿主

- 主要目标：**DSH 0.2.2-rc.1**（桌面运行时 `runtime.json` 的 `desktopVersion`；官方主题包 `@deepseek-ai/dsh-client-ui-theme` 的 `package.json` 版本同为 `0.2.2-rc.1`）。
- 兼容下限：0.2.0 系列（含 0.2.0-rc.x / 0.2.1-rc.x），差异见「旧版本回退」。
- 主题包里的 `testedHost` 字段统一写 `0.2.2-rc.1`。

## 0.2.2-rc.1 的宿主事实

### 主题服务 `ctx.theme`

官方 `@deepseek-ai/dsh-client-ui-theme` 提供 `ThemeRuntime`，浏览器插件通过 `ctx.theme` 使用。要点：

- **只拥有两种内置配色**：`light` / `dark`；`system` 是「偏好」而不是主题，按 `prefers-color-scheme` 解析。
- 持久偏好只有 `light` / `dark` / `system` 三个值（设置命名空间 `ui-theme` 的 `preference` 字段）。**自定义主题 id 不能成为持久偏好** —— 见下「没有自定义主题偏好」。
- 服务不碰 DOM；发布不可变 `ThemeSnapshot`（`preference` / `active` / `themes` / `revision`），由 ui-layout 消费。
- 第三方主题的扩展方式是 **token 覆盖层**，调用形式如下：

      const dispose = ctx.theme.overrideTokens('ui-beautify', {
        '--dsw-alias-brand-primary': { light: '#2563eb', dark: '#818cf8' },
        // ...
      })

  每个 token 的值必须是 `{ light, dark }` 对；只给裸字符串会抛教学错误。同一 `source` 重复调用会**整体替换**该层并重新排到最上层；返回的 disposer 只移除本次创建的层（若该 source 已被更新的调用替换，disposer 是 no-op）。
- `register({ id, colorScheme, tokens })` 可注册主题；0.2.2 起还支持可选的 `icons`（主题图标替换，非法图标抛 `TypeError`）。重复 id 抛错，`system` 不能注册。**v5 不使用 `register`**，因为注册的主题 id 只存在于进程内，不能持久。
- `getTheme()` 读快照；`setTheme(id)` 是唯一偏好写入口，只接受已注册 id 或 `system`，未知 id 抛 `theme "<id>" is not registered`；`theme/change` 事件携带新快照。
- `exportInspectTokens()` 导出当前 token 目录（含内置目录与覆盖层里出现的新名字），是**升级后核对 token 的公开入口**。

### 设置页 `settings.section` 与 `settings.section.icon`

官方 `@deepseek-ai/dsh-client-ui-settings`（外壳在 `settings-general`）提供设置页 slot：

- `settings.section` 是 list slot。注册一个设置页的形态如下：

      ctx.slots.inject('settings.section', () =>
        ctx.slots.register(
          { name: 'settings.section', id: 'ui-beautify', order: 6, label: '外观' },
          Panel,
        ),
      )

  选项：`id`（页面 key，驱动 `only` 过滤与导航）、`order`（导航顺序）、`label`（显示文字）。本插件使用静态字符串 `外观` 以兼容 0.2.0/0.2.1；0.2.2 也接受 thunk，但静态字符串在所有目标宿主上行为一致。
- `settings.section.icon` 是 0.2.2 起提供的**配套图标 slot**：用与 `settings.section` 条目**相同的 `id`** 注册一个图标组件，外壳会把它渲染进导航行；`id` 不匹配则不渲染。组件接收 `{ size, active }`（像素尺寸与是否为当前页），外壳负责按钮、标签与装饰性容器。没有匹配图标时外壳渲染默认图标，释放贡献后恢复默认。
- 单个设置项（不需要整页）走 `settings.general.item`；官方主题的「外观」偏好行就是该 slot 的贡献者。

v5 用 `settings.section` 注册「外观」页；`settings.section.icon` 可用则注册自定义图标，不可用则静默使用默认图标（兼容旧版本的关键）。

### 14 个公开 token

`ctx.theme.exportInspectTokens()` 的内置目录（0.2.2-rc.1）共有 **14 个**公开 token，全部是 CSS 颜色、都要求 `{ light, dark }` 两种模式：

| # | token | 视觉职责 |
| --- | --- | --- |
| 1 | `--dsw-alias-bg-base` | 应用基础背景 |
| 2 | `--dsw-alias-bg-layer-1` | 主抬升表面背景 |
| 3 | `--dsw-alias-bg-layer-2` | 次级嵌套表面背景 |
| 4 | `--dsw-alias-bg-overlay` | 浮层 / 弹层背景 |
| 5 | `--dsw-alias-border-l1` | 主细描边 |
| 6 | `--dsw-alias-border-l2` | 次级更强描边 |
| 7 | `--dsw-alias-brand-primary` | 主品牌强调色 |
| 8 | `--dsw-alias-label-primary` | 主文字色 |
| 9 | `--dsw-alias-label-secondary` | 次文字色 |
| 10 | `--dsw-alias-state-error-primary` | 错误状态主色 |
| 11 | `--dsw-alias-state-idle-primary` | 空闲 / 未激活状态主色 |
| 12 | `--dsw-alias-state-success-primary` | 成功状态主色 |
| 13 | `--dsw-alias-state-warn-primary` | 警告状态主色 |
| 14 | `--dsw-specific-sidebar-fill` | 侧边栏列与标题行背景 |

这 14 个之外的 token（例如 `--dsw-static-*`、`--dsw-alias-button-info-*`、`--dsw-specific-bubble`）**不在公开清单里**。v5 只把主题包 `tokens` 里写到的名字发给 `overrideTokens`，因此不承诺非公开 token 的稳定性；主题作者要覆盖它们需要自行承担升级风险，并且每次升级复核（见维护清单）。

### Remote 服务

- 客户端通过 `remote` 服务的命名空间访问宿主：`remote.uiBeautify.loadState()` 等。
- 宿主用 `TypertRemoteService` 注册服务（`super(ctx, 'uiBeautify')`）；方法用 `@Remote` 语义标记，宿主源码用「手动装饰器上下文」写法，因为 Node 24 不接受 stage-3 装饰器语法。
- **Gateway 按源码参数名推导 wire 参数**：参数必须是简单标识符，不能解构 / 默认值 / 剩余参数；客户端按位置传参，参数名逐字一致。改名会直接破坏线上调用。
- 每次调用是独立 JSON 往返，适合状态读写、主题 / 壁纸的元数据与 base64 内容；没有流式接口。

### 没有「自定义主题偏好」

0.2.2-rc.1 的持久主题偏好 schema 只接受 `light` / `dark` / `system`：

- 调用 `ctx.theme.setTheme('builtin:ocean')` 会抛错（未注册 id）；即使注册了自定义 id，该 id 也**不会**被写入用户设置文档 —— 第三方主题 id 是进程内扩展，不跨内置 settings schema 持久。
- 因此 v5 **不**尝试把主题塞进宿主偏好。主题的应用结果是本插件自己 `state.json` 里的 `presetId` 加复制出来的 token 覆盖层；浅色 / 深色模式仍由官方偏好决定。
- 这个边界是设计事实，不是临时限制：官方主题包文档明确「第三方主题是扩展点，不是产品」，且不校验一组覆盖是否完整。

## v5 在 0.2.2-rc.1 上支持什么

| 能力 | 实现的宿主接口 | 备注 |
| --- | --- | --- |
| 外观设置页 | `settings.section` | 标题「外观」，可注册图标 |
| 设置页导航图标 | `settings.section.icon` | 有则用，无则默认 |
| 主题 token 覆盖 | `ctx.theme.overrideTokens` | `source = "ui-beautify"`，单层整体替换 |
| 组件材质 / 背景层 / 附加 CSS | 插件自有样式层 | 不写哈希类名，卸载可完全移除 |
| 状态持久化 | `remote.uiBeautify.loadState/saveState` | revision CAS |
| v4 状态迁移 | 宿主备份 + 浏览器半区形状转换 | 生成 `state.v4-backup.json` 后写 v5 状态 |
| 内置主题 / 壁纸 | 包内 `themes/`、`wallpapers/` | 只读，按清单枚举 |
| 用户主题 / 壁纸 | 宿主存储目录 | `<DSH_HOME>/storages/dsh-ui-beautify/{themes,wallpapers}/` |
| 浅色 / 深色适配 | 官方主题快照 + token 的 light/dark 值 | 插件不接管偏好 |

## 旧版本回退（0.2.0 / 0.2.1）

v5 的 `engines.dsh` 覆盖 0.2.0 系列；在旧版本上按以下策略降级，**不阻塞启动**：

| 能力 | 0.2.2-rc.1 | 0.2.0 / 0.2.1 的行为 | v5 回退 |
| --- | --- | --- | --- |
| `settings.section` | 有 | 有（选项相同） | 正常注册「外观」页 |
| `settings.section.icon` | 有 | **无** | 探测 slot 是否存在；不满足则跳过图标注册，使用外壳默认图标 |
| `ctx.theme.overrideTokens` | 有，`{light,dark}` 对 | 有，语义相同（0.2.0-rc.2 已核对） | 正常使用；不依赖 `exportInspectTokens` 是否存在 |
| `ctx.theme.exportInspectTokens` | 有 | 旧版可能没有 | 仅用于诊断 / 维护，运行时按函数存在性判断，不调用也不影响功能 |
| `register({ icons })` | 支持 | 不支持 | v5 不使用 `register` |
| 自定义主题偏好持久化 | 不支持 | 不支持 | v5 始终把主题状态放在自己的 `state.json` |
| Remote 服务 | 有 | 自 0.2.0-rc.1 起有（v4 已使用） | 调用失败时进入「缓存只读」模式 |
| 主题字号 / 字体设置 schema | 0.2.2 扩展了 `fontSizes` / `fontFamilies` | 旧版只有 `preference` / `fontSize` | v5 不读写这些字段，互不影响 |

旧宿主上的行为约定：

- **不假设任何新 API 存在**：所有可选能力都用特性探测（typeof / try-catch），缺失时静默降级，不弹错、不写坏状态。
- **0.2.0 / 0.2.1 上图标可能是默认图标**：这是预期差异，不影响功能；不要为了图标去注册不存在的 slot（未知 slot 抛错会让整个设置页挂掉）。
- **0.2.1 及更早的桌面宿主可能没有 Remote 半区**（v4.1.0 之前）：此时只用 `localStorage` 缓存渲染，设置不跨重启持久化，面板应给出提示。

## 启动安全规则（硬约束）

这些规则决定「插件在最坏情况下会不会把界面弄挂」，每次改动都要守住：

1. **不把自定义主题 id 写进官方主题偏好**：不调用 `setTheme('builtin:...')` / `setTheme('user:...')`，不依赖「注册主题」来持久。官方偏好只允许 `light` / `dark` / `system`。
2. **Remote 是可选的**：`remote.uiBeautify` 不存在、调用抛错、连接未就绪时，插件必须继续用缓存渲染；不能把 await 失败变成白屏。
3. **模块顶层不碰 DOM / localStorage / remote**：所有副作用在 `apply()` 或 slot 注册之后发生；不在 import 阶段查询 `document`、不注册全局事件、不写 storage。
4. **每项副作用都有退路**：`ctx.effect` / slot 贡献 / `overrideTokens` 的 disposer 成对出现；抛错也要保证已注册的层被清掉。
5. **缓存不是事实来源**：缓存只加速首屏；宿主返回后以宿主为准；缓存与宿主冲突时覆盖缓存，不反向覆盖宿主。
6. **localStorage 读写全部包 try/catch**：配额满、隐私模式、被禁用时退化为「无缓存运行」。
7. **CSS 注入幂等**：同一主题重复应用不产生重复样式节点；切主题先移除旧层再装新层。
8. **大小与格式前置校验**：壁纸 ≤ 16 MiB、只允许 PNG/JPEG/WebP/GIF（拒绝 SVG）；状态与主题包先校验再写盘。

## 升级维护清单

每次 DSH 版本变化（尤其是 0.2.x 内的小版本）都按下面顺序复核一遍，全部通过才算兼容：

1. **token 目录**：在目标宿主上调用 `ctx.theme.exportInspectTokens()`（或读官方 README / 源码的 `BUILTIN_INSPECT_TOKENS`），与本文「14 个公开 token」表比对。
   - 新增 token：可选择性加入主题包 `tokens`，不加入也不影响。
   - 重命名 / 删除 token：把主题包与客户端里对应的覆盖删掉或改名；**不能让 `overrideTokens` 收到已不存在的名字还假装成功**（当前 API 会接受未知名字，所以更要人工核对）。
2. **覆盖层语义**：确认 `overrideTokens(source, tokens)` 仍要求 `{light,dark}` 对；确认同一 source 仍是整体替换、disposer 语义未变。
3. **设置 slot**：确认 `settings.section` 仍接受 `{ id, order, label }`；确认 `settings.section.icon` 是否存在（0.2.2 起才有），并实测「有图标 / 无图标」两条路径。
4. **Remote 契约**：对照宿主源码核对 `uiBeautify` 十个方法的**参数名与参数顺序**；Gateway 按参数名推导 wire，改一个名字就会断。改完先跑一遍「重启后状态还在」的冒烟。
5. **偏好边界**：确认官方主题偏好仍是 `light/dark/system`；确认没有把自定义主题 id 写进 `ui-theme` 设置命名空间。
6. **数据文件**：确认 `themes/*.json` 8 个都能解析、符合 [`../schema/theme-pack.schema.json`](../schema/theme-pack.schema.json)；`wallpapers/index.json` 的 3 项与实际文件一致，JPEG 签名 `FF D8 FF`、单文件 < 500 KB。
7. **状态与迁移**：确认 `state.json` 读写 schemaVersion 2 正常；用 v4 状态（`{"preset":"ocean","bg":null}`）实测迁移生成 `state.v4-backup.json` 且外观正确。
8. **冒烟**：空 `DSH_HOME` 冷启动 → 打开「外观」→ 应用主题 → 上传壁纸 → 重启宿主（确认设置还在）→ 刷新页面（确认缓存与宿主一致）→ 禁用插件（确认样式完全消失）。

## 事实来源

本文的宿主事实来自对**本机已安装 0.2.2-rc.1 运行时**的只读核对：

- 桌面 `runtime.json` 的 `desktopVersion: "0.2.2-rc.1"`；
- `app.asar` 内 `@deepseek-ai/dsh-client-ui-theme@0.2.2-rc.1` 的 `lib/client.js`：`BUILTIN_INSPECT_TOKENS`（14 项）、`ThemeRuntime` 的 `setTheme` / `register` / `overrideTokens` / `exportInspectTokens` 与偏好常量；
- `@deepseek-ai/dsh-client-ui-settings-general@0.2.2-rc.1` 的 `lib/client.js`：导航行 `renderSlot("settings.section.icon", { size: 16, active })` 与默认图标回退；`settings.section` 的 list slot 读取；
- `@deepseek-ai/dsh-client-ui-settings@0.2.2-rc.1` 的 `README.zh.md`：`settings.section.icon` 的契约说明；
- 官方主题包文档：第三方主题 id 是进程内扩展、不跨内置 settings schema 持久，且官方不校验覆盖完整性。

`$comment` 类内部实现细节（如 `overrideSeq`、层排序）不作为对外契约，只用于解释行为；升级时以公开类型与 README 为准。
