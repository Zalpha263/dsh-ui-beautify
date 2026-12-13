# 从 v4.2.0 迁移到 v5

v4.2.0 的外观状态是「一个预设 id + 一张 data URL 背景图」，v5 把它拆成「主题模板副本 + 独立壁纸库 + 显式状态结构」。迁移**自动完成、带备份、可回滚**：宿主持久化层负责备份，浏览器半区负责把旧形状转换成 v5 状态。

## 迁移原则

1. **宿主权威**：转换后的 `state.json` 是唯一事实来源；v4 的浏览器缓存只读，只用于首屏和兜底。
2. **先备份后写入**：宿主在每次 `loadState()` 时检查 v4 状态文件，若还没有备份就先复制为 `state.v4-backup.json`；备份只写一次，不覆盖已有备份。
3. **幂等**：已经是 v5 形状（`schemaVersion: 2` 或含 `colors` / `components`）的状态不会再次转换；重复启动不会重复备份。
4. **不删用户文件**：迁移不改动、不删除 v4 留下的任何内容；背景图 data URL 会另存为用户壁纸，原值保留在备份里。
5. **失败不阻塞**：单张背景图无法识别时退化为「无壁纸」，界面照常启动；能保留的旧背景会以 `legacy` 形式继续显示。

## 旧数据长什么样

### 宿主状态 `state.json`（v4.2.0）

    {"preset":"ocean","bg":null}

- `preset`：四套内置预设之一（`default` / `ocean` / `sand` / `teal`），缺失视为 `default`。
- `bg`：`null` 表示无背景；否则通常是 `data:image/...;base64,...` 的 data URL（v4 在浏览器侧把图片压到最长边 2560 px，宿主侧上限 8 MiB）。

### 浏览器 `localStorage`（v4 只读迁移源）

| key | 内容 | v5 处理 |
| --- | --- | --- |
| `dsh-ui-beautify:preset` | 预设 id 字符串 | 仅在宿主无状态时读取，用于首屏兜底 |
| `dsh-ui-beautify:bg` | 背景 data URL | 仅在宿主无状态时读取，用于首屏兜底 |
| `dsh-ui-beautify:state` | 旧版整包状态 JSON（更早版本） | 只读兼容，取其中的 `preset` / `bg`；解析失败即忽略 |

v5 **不会写入或删除**这三个 key；迁移完成后它们可以安全清除（见文末「回滚」）。v5 自己的缓存是 `dsh-ui-beautify:cache:v5`（只存状态，不存图片字节）。

## 字段映射

| v4 | v5 | 说明 |
| --- | --- | --- |
| `preset: "ocean"` | `presetId: "builtin:ocean"` + `colors` / `components` / `tokens` / `customCss` | 从对应内置主题复制模板值 |
| `preset` 缺失 / 未知值 | `presetId: "builtin:default"` + 空颜色 + 全 `1/0` 组件 | `default` 主题即「不覆盖」 |
| `bg: null` | `background: { kind: "none", ... }` | 不铺壁纸 |
| `bg: "data:image/png;base64,..."` | 先标记为 `kind: "legacy"`，再解码存为用户壁纸；成功后 `kind: "image"`、`wallpaperId: "user:<sha256>.<ext>"` | 宿主任一校验通过才会落盘；内容寻址，重复图片只存一份 |
| 其他字符串 `bg` | `background: { kind: "none", ... }` | v4 只支持 data URL，非 data URL 的字符串不会被迁移 |
| 无法识别的 data URL / 超过 16 MiB / 不支持的格式 | 保留 `kind: "legacy"` 与原始 data URL 继续显示，并提示错误 | 不丢背景；下次启动会再次尝试迁移 |

迁移后的 v5 状态形如：

    {
      "schemaVersion": 2,
      "revision": 1,
      "updatedAt": "2026-11-12T03:20:00.000Z",
      "presetId": "builtin:ocean",
      "colors": { "accent": "#2563eb", "background": "#f4f7fc", "panel": "#ffffff", "input": "#ffffff", "text": "#1e3a8a", "border": "#dce3f0" },
      "components": {
        "sidebar": { "opacity": 0.9, "blur": 0 },
        "conversation": { "opacity": 0.92, "blur": 0 },
        "composer": { "opacity": 0.96, "blur": 0 },
        "message": { "opacity": 1, "blur": 0 },
        "settings": { "opacity": 0.98, "blur": 0 },
        "menu": { "opacity": 0.92, "blur": 8 },
        "code": { "opacity": 1, "blur": 0 },
        "buttons": { "opacity": 1, "blur": 0 }
      },
      "background": {
        "kind": "image",
        "wallpaperId": "user:<sha256>.png",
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

`schemaVersion` / `revision` / `updatedAt` 由宿主在 `saveState` 时补上并维护；`state.json` 的其它字段就是浏览器侧的 v5 状态。

`background` 的默认值：`fit: "cover"`、`position: "center"`、`opacity: 1`、`blur: 0`、`scrim: 0.2`。v4 没有这些字段，迁移时取默认值。

## 迁移流程

### 1. 宿主侧：只备份，不转换

1. `loadState()` 先调用备份逻辑：如果 `state.json` 存在且 `state.v4-backup.json` 不存在，原样复制一份。
2. 然后读取 `state.json` 并原样返回给浏览器：可能是 v5 状态，也可能是 v4 的 `{preset,bg}`。
3. 备份失败（权限 / 磁盘）不会让读取失败，只是没有备份；后续写入照常尝试。

### 2. 浏览器侧：识别形状并转换

1. 启动先读 `cache:v5` 渲染首屏；没有缓存时读 v4 的三个 localStorage key，用 `preset` / `bg` 拼出临时状态，避免白屏。
2. 调 `loadState()` 拿宿主状态，按以下顺序识别：
   - 带 `appearance` 外层（更早版本的包装形状）→ 取内层按 v5 清洗；
   - `schemaVersion: 2` 或已有 `colors` / `components` → 按 v5 清洗；若 `background.kind` 是 `legacy` 的 data URL，继续做背景迁移；
   - 否则按 v4 `{preset, bg}` 处理：套用对应主题模板，背景 data URL 先标成 `legacy`。
3. 背景迁移：从 data URL 解析 MIME 与 base64，调 `saveWallpaper(base64, mime)` 存成用户壁纸；成功后把状态改成 `kind: "image"`、`wallpaperId: "user:<sha>.<ext>"`。
4. 如果识别出旧形状或做了背景迁移（状态有变化），安排一次保存：`saveState(state, expectedRevision)`，宿主写入 v5 形状并递增 revision。
5. 保存失败 / 冲突按常规处理：冲突时采用宿主返回的最新状态，重放仍失败的旧数据下次启动再试。

### 3. 之后的启动

- `state.json` 已是 `schemaVersion: 2`：正常读取、清洗、应用，不再走迁移分支。
- 旧的三个 localStorage key 可以一直留着（v5 只读），不影响运行。

## 备份

| 文件 | 内容 | 何时产生 |
| --- | --- | --- |
| `state.v4-backup.json` | v4.2.0 的原始 `state.json` 内容（含背景 data URL） | 宿主首次 `loadState()` 时，若备份不存在则写一次 |
| `state.json` | v5 状态（schemaVersion 2） | 迁移后的第一次保存 / 之后每次保存 |
| `themes/*.json` | 用户主题 | 用户导入时 |
| `wallpapers/*` | 用户壁纸（含从 v4 背景迁移来的图） | 用户上传 / 迁移解码时 |

路径都在 `<DSH_HOME>/storages/dsh-ui-beautify/` 下（`DSH_HOME` 默认 `~/.dsh`，Windows 为 `C:\Users\<你>\.dsh`）。

备份的价值：v4 的背景 data URL 迁移成功后不再存在于 `state.json`（已转成用户壁纸文件），**备份是回滚时唯一能还原原始背景的载体**。不要手动删除它，除非确定不再需要回滚。

## 回滚到 v4.2.0

适用场景：升级 v5 后发现不兼容、或想临时退回旧版。

1. **退出 DSH**（桌面应用完全退出，避免运行中写 `state.json`）。
2. 记录当前 v5 状态（可选）：把 `state.json` 另存为 `state.v5-backup.json`，便于再次升级时对照。
3. 用 `state.v4-backup.json` **覆盖** `state.json`。
4. 卸载 v5、安装 v4.2.0（同一个插件包，只是版本不同）：

       dsh plugin --profile web remove dsh-ui-beautify
       dsh plugin --profile web add github:Zalpha263/dsh-ui-beautify#<v4.2.0 的 40 位 commit>

   桌面版在应用的「插件」页里把插件目录 / 仓库指回 v4.2.0，或装 v4.2.0 的 tarball。
5. 重启 DSH。v4.2.0 会读回 `{"preset":..., "bg":...}`，外观恢复到升级前。

注意：

- v5 的 `themes/` / `wallpapers/` 用户文件可以留着（v4 不读它们）；确认不再回滚 v5 后可以清理。
- `dsh-ui-beautify:cache:v5` 对 v4 无意义，可清除；v4 的三个旧 key 在迁移时没有被删，回滚后仍然可用。
- 如果当时没生成 `state.v4-backup.json`（例如 v4 状态本来就不存在，或手删了备份），回滚后只能得到默认外观，背景图需从别处恢复。

## 临时禁用（不卸载）

只想先关掉插件、不想丢数据时，可以在 profile 的 patch 里把插件行禁用：

1. 打开 `<DSH_HOME>/profiles/<profile>/cordis.patch.yml`（没有就新建）。
2. 用与插件行相同的 `id` 覆盖并置 `disabled: true`：

       - id: ui-beautify
         disabled: true

3. 重启 DSH。

效果：插件不加载，设置里的「外观」入口消失，token 覆盖 / 背景层 / 自定义 CSS 全部撤销，界面回到官方外观；`state.json`、用户主题、用户壁纸、备份都原样保留。把 `disabled: true` 删掉或改成 `false` 再重启即可恢复。

> 桌面应用也可在「插件」页直接停用 / 启用该插件；效果相同。不同 DSH 小版本的 profile 行配置可能略有差异，以宿主文档为准。

## 升级后检查清单

1. 打开「设置 → 外观」：主题列表应有 8 个内置主题；之前选中的预设应处于选中态。
2. 背景：升级前有背景图 → 应显示同一张图（现在来自用户壁纸库）；升级前无背景 → 保持无。
3. 重启 DSH：外观不变（宿主状态生效）。
4. 换一个浏览器 / 清缓存：外观不变（宿主是权威）。
5. 检查 `<DSH_HOME>/storages/dsh-ui-beautify/state.v4-backup.json` 存在且内容与旧 `state.json` 一致。
6. 如果背景没迁移成功：查面板提示与 `wallpapers/` 目录；确认原 data URL 的 MIME 在 PNG/JPEG/WebP/GIF 之内、解码后 ≤ 16 MiB。失败时会保留 `legacy` 形式继续显示，不会白屏。

## 常见问题

| 问题 | 原因与处理 |
| --- | --- |
| 升级后外观变成默认 | 宿主没有读到 v4 状态（文件缺失 / 损坏），或主题模板取不到。检查 `state.json` 与 `state.v4-backup.json`；确认插件版本是 v5 |
| 背景图没了 | 原 data URL 的 MIME 不受支持或超过 16 MiB，迁移失败且 legacy 形式也无法保存。从备份或原图重新上传 |
| 设置每次重启都丢 | 宿主半区未加载（旧宿主 / 插件只有客户端半区）；确认 `remote.uiBeautify` 可用，或升级宿主 |
| 回滚后背景变默认 | 没有用 `state.v4-backup.json` 覆盖 `state.json`；v4 只认 `{preset,bg}` |
| 禁用插件后设置入口消失 | 预期：禁用即不加载插件；数据仍在，重新启用后恢复 |
