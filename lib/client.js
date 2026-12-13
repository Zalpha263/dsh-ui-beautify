window.__ModuleLoader__.load({
  id: 'dsh-ui-beautify',
  factory: (require) => {
    var module = { exports: {} };
    var exports = module.exports;
    Object.defineProperty(exports, Symbol.toStringTag, { value: 'Module' });
    const React = require('react');

    const VERSION = '5.0.0';
    const PLUGIN_ID = 'dsh-ui-beautify';
    const SOURCE = 'ui-beautify';
    const NS = 'uiBeautify';
    const CACHE_KEY = 'dsh-ui-beautify:cache:v5';
    const LEGACY_PRESET_KEY = 'dsh-ui-beautify:preset';
    const LEGACY_BG_KEY = 'dsh-ui-beautify:bg';
    const LEGACY_STATE_KEY = 'dsh-ui-beautify:state';
    const STATE_VERSION = 2;
    const MAX_WALLPAPER_BYTES = 16 * 1024 * 1024;
    const MAX_EDGE = 4096;
    const SAVE_DEBOUNCE_MS = 500;
    const STYLE_ATTR = 'data-plugin-css';
    const STYLE_ID = 'dsh-ui-beautify';
    const BG_ID = 'dsh-ui-beautify-bg';

    const I18N = {
      zh: {
        panel: '外观',
        title: '外观工作室',
        subtitle: '调整 DSH 的颜色、组件效果和壁纸；所有修改实时生效，重启后保留。',
        'status.connected': '宿主已连接',
        'status.offline': '宿主离线，设置只保存在当前浏览器',
        'status.saved': '已保存',
        'status.saving': '保存中…',
        'status.error': '保存失败',
        'tabs.theme': '主题',
        'tabs.components': '组件',
        'tabs.wallpaper': '壁纸',
        'tabs.advanced': '高级',
        presets: '配色预设',
        'presets.hint': '选一套现成的，再在下面微调；微调不会改坏原主题文件。',
        colors: '颜色',
        'colors.hint': '留空表示沿用 DSH 原色。6 个角色会自动生成浅色/深色两套值。',
        'role.accent': '强调色',
        'role.background': '背景',
        'role.panel': '面板',
        'role.input': '输入框',
        'role.text': '文字',
        'role.border': '边框',
        'component.sidebar': '侧栏',
        'component.conversation': '对话区',
        'component.composer': '输入区',
        'component.message': '消息气泡',
        'component.settings': '设置面板',
        'component.menu': '菜单/浮层',
        'component.code': '代码块',
        'component.buttons': '按钮/标签',
        'components.title': '组件效果',
        'components.hint': '先调“全部统一”，再单独改某一组；模糊只作用于支持的浮层和输入区。',
        'components.master': '全部统一',
        'components.opacity': '不透明度',
        'components.blur': '毛玻璃',
        'components.sidebarOpaque': '侧栏保持不透明',
        'background.title': '壁纸',
        'background.hint': '上传或选择一张壁纸。壁纸会铺在最底层，不挡设置弹窗和菜单。',
        'background.upload': '上传壁纸',
        'background.url': '图片地址',
        'background.load': '加载地址',
        'background.remove': '移除壁纸',
        'background.fit': '适配方式',
        'background.cover': '铺满',
        'background.contain': '完整显示',
        'background.position': '位置',
        'background.center': '居中',
        'background.top': '顶部',
        'background.bottom': '底部',
        'background.opacity': '壁纸透明度',
        'background.blur': '壁纸模糊',
        'background.scrim': '可读遮罩',
        'background.builtin': '内置壁纸',
        'background.mine': '我的壁纸',
        'background.empty': '还没有壁纸。上传一张，或从内置壁纸里选。',
        'background.current': '当前壁纸',
        'advanced.title': '高级',
        'advanced.tokens': 'Token 覆盖',
        'advanced.tokens.hint': '只给想抠细节的人。值必须是浅色/深色成对字符串；留空表示不覆盖。',
        'advanced.search': '搜索 token',
        'advanced.css': '自定义 CSS',
        'advanced.css.hint': '只在本机生效；导入别人的主题时会自动清理外部请求。',
        'advanced.diagnostics': '诊断',
        'advanced.import': '导入主题 JSON',
        'advanced.export': '导出当前主题',
        'advanced.copy': '复制 JSON',
        'advanced.paste': '粘贴 JSON',
        'advanced.apply': '应用粘贴的主题',
        'advanced.paste.placeholder': '在这里粘贴主题 JSON…',
        'diagnostics.host': '宿主',
        'diagnostics.themes': '主题数',
        'diagnostics.wallpapers': '壁纸数',
        'diagnostics.state': '状态大小',
        'diagnostics.version': '插件版本',
        'diagnostics.warnings': '警告',
        'diagnostics.lastError': '最近错误',
        reset: '重置全部',
        'reset.confirm': '确定恢复 DSH 原生外观？壁纸文件不会被删除。',
        'notice.savedLocal': '宿主不可用，修改已保存在浏览器缓存。',
        'notice.uploading': '正在处理壁纸…',
        'notice.uploaded': '壁纸已保存。',
        'notice.imported': '主题已导入。',
        'notice.exported': '主题 JSON 已生成。',
        'notice.invalidTheme': '主题 JSON 无效：',
        'notice.contrast': '当前文字与背景对比度偏低，可能影响阅读。',
        'contrast.fix': '自动修正文字色',
        'empty': '暂无',
        'common.reset': '恢复默认',
        'common.delete': '删除',
        'common.close': '关闭'
      },
      en: {
        panel: 'Appearance',
        title: 'Appearance Studio',
        subtitle: 'Tune DSH colors, component effects and wallpaper. Changes apply live and survive restarts.',
        'status.connected': 'Host connected',
        'status.offline': 'Host offline; settings live in this browser only',
        'status.saved': 'Saved',
        'status.saving': 'Saving…',
        'status.error': 'Save failed',
        'tabs.theme': 'Theme',
        'tabs.components': 'Components',
        'tabs.wallpaper': 'Wallpaper',
        'tabs.advanced': 'Advanced',
        presets: 'Presets',
        'presets.hint': 'Pick a preset, then fine-tune. Editing does not modify the original theme file.',
        colors: 'Colors',
        'colors.hint': 'Leave empty to keep the DSH color. Six roles generate both light and dark values.',
        'role.accent': 'Accent',
        'role.background': 'Background',
        'role.panel': 'Panel',
        'role.input': 'Input',
        'role.text': 'Text',
        'role.border': 'Border',
        'component.sidebar': 'Sidebar',
        'component.conversation': 'Conversation',
        'component.composer': 'Composer',
        'component.message': 'Message bubble',
        'component.settings': 'Settings',
        'component.menu': 'Menus / overlays',
        'component.code': 'Code',
        'component.buttons': 'Buttons / chips',
        'components.title': 'Component effects',
        'components.hint': 'Use the master slider first, then override one group. Blur applies to supported overlays and the composer.',
        'components.master': 'All components',
        'components.opacity': 'Opacity',
        'components.blur': 'Glass blur',
        'components.sidebarOpaque': 'Keep sidebar opaque',
        'background.title': 'Wallpaper',
        'background.hint': 'Upload or choose a wallpaper. It sits behind the UI and never covers settings dialogs or menus.',
        'background.upload': 'Upload wallpaper',
        'background.url': 'Image URL',
        'background.load': 'Load URL',
        'background.remove': 'Remove wallpaper',
        'background.fit': 'Fit',
        'background.cover': 'Cover',
        'background.contain': 'Contain',
        'background.position': 'Position',
        'background.center': 'Center',
        'background.top': 'Top',
        'background.bottom': 'Bottom',
        'background.opacity': 'Wallpaper opacity',
        'background.blur': 'Wallpaper blur',
        'background.scrim': 'Readability scrim',
        'background.builtin': 'Built-in',
        'background.mine': 'Mine',
        'background.empty': 'No wallpaper yet. Upload one or pick a built-in.',
        'background.current': 'Current wallpaper',
        'advanced.title': 'Advanced',
        'advanced.tokens': 'Token overrides',
        'advanced.tokens.hint': 'For fine-grained work. Values are light/dark string pairs; empty means default.',
        'advanced.search': 'Search tokens',
        'advanced.css': 'Custom CSS',
        'advanced.css.hint': 'Local only; imported themes have external requests stripped.',
        'advanced.diagnostics': 'Diagnostics',
        'advanced.import': 'Import theme JSON',
        'advanced.export': 'Export current theme',
        'advanced.copy': 'Copy JSON',
        'advanced.paste': 'Paste JSON',
        'advanced.apply': 'Apply pasted theme',
        'advanced.paste.placeholder': 'Paste a theme JSON here…',
        'diagnostics.host': 'Host',
        'diagnostics.themes': 'Themes',
        'diagnostics.wallpapers': 'Wallpapers',
        'diagnostics.state': 'State size',
        'diagnostics.version': 'Plugin version',
        'diagnostics.warnings': 'Warnings',
        'diagnostics.lastError': 'Last error',
        reset: 'Reset all',
        'reset.confirm': 'Restore the stock DSH appearance? Wallpaper files are kept.',
        'notice.savedLocal': 'Host unavailable; changes are cached in this browser.',
        'notice.uploading': 'Processing wallpaper…',
        'notice.uploaded': 'Wallpaper saved.',
        'notice.imported': 'Theme imported.',
        'notice.exported': 'Theme JSON created.',
        'notice.invalidTheme': 'Invalid theme JSON: ',
        'notice.contrast': 'Text/background contrast is low; readability may suffer.',
        'contrast.fix': 'Fix text color',
        'empty': 'None',
        'common.reset': 'Reset',
        'common.delete': 'Delete',
        'common.close': 'Close'
      }
    };

    const ROLES = [
      { id: 'accent', label: 'role.accent' },
      { id: 'background', label: 'role.background' },
      { id: 'panel', label: 'role.panel' },
      { id: 'input', label: 'role.input' },
      { id: 'text', label: 'role.text' },
      { id: 'border', label: 'role.border' }
    ];

    const COMPONENT_GROUPS = [
      { id: 'sidebar', label: 'component.sidebar', role: 'panel', tokens: ['--dsw-specific-sidebar-fill'], blur: false },
      { id: 'conversation', label: 'component.conversation', role: 'background', tokens: ['--dsw-alias-bg-base'], blur: false },
      { id: 'composer', label: 'component.composer', role: 'input', tokens: ['--dsw-specific-input-major', '--dsw-specific-selector'], blur: true, selector: '[data-composer-card]' },
      { id: 'message', label: 'component.message', role: 'accent', tokens: ['--dsw-specific-bubble', '--dsw-specific-bubble-highlight'], blur: false },
      { id: 'settings', label: 'component.settings', role: 'panel', tokens: ['--dsw-alias-bg-layer-2'], blur: false },
      { id: 'menu', label: 'component.menu', role: 'panel', tokens: ['--dsw-specific-menu', '--dsw-alias-bg-overlay'], blur: true, selector: '[role="menu"], [role="listbox"]' },
      { id: 'code', label: 'component.code', role: 'panel', tokens: ['--dsw-alias-markdown-code-block', '--dsw-alias-markdown-inline-code'], blur: false },
      { id: 'buttons', label: 'component.buttons', role: 'accent', tokens: ['--dsw-alias-button-info-fill', '--dsw-alias-button-info-hover', '--dsw-alias-interactive-bg-hover'], blur: false }
    ];

    const TOKEN_CATALOGUE = [
      { name: '--dsw-alias-bg-base', label: '应用底色', tier: 'public' },
      { name: '--dsw-alias-bg-layer-1', label: '一级表面', tier: 'public' },
      { name: '--dsw-alias-bg-layer-2', label: '二级表面', tier: 'public' },
      { name: '--dsw-alias-bg-overlay', label: '浮层背景', tier: 'public' },
      { name: '--dsw-alias-border-l1', label: '弱边框', tier: 'public' },
      { name: '--dsw-alias-border-l2', label: '强边框', tier: 'public' },
      { name: '--dsw-alias-brand-primary', label: '品牌强调色', tier: 'public' },
      { name: '--dsw-alias-label-primary', label: '主文字', tier: 'public' },
      { name: '--dsw-alias-label-secondary', label: '次文字', tier: 'public' },
      { name: '--dsw-alias-state-error-primary', label: '错误状态', tier: 'public' },
      { name: '--dsw-alias-state-idle-primary', label: '空闲状态', tier: 'public' },
      { name: '--dsw-alias-state-success-primary', label: '成功状态', tier: 'public' },
      { name: '--dsw-alias-state-warn-primary', label: '警告状态', tier: 'public' },
      { name: '--dsw-specific-sidebar-fill', label: '侧栏底色', tier: 'public' },
      { name: '--dsw-alias-state-business-primary', label: '业务强调色', tier: 'internal' },
      { name: '--dsw-alias-button-info-fill', label: '主按钮底色', tier: 'internal' },
      { name: '--dsw-alias-button-info-hover', label: '主按钮悬停', tier: 'internal' },
      { name: '--dsw-specific-bubble', label: '用户气泡', tier: 'internal' },
      { name: '--dsw-specific-bubble-highlight', label: '气泡高亮', tier: 'internal' },
      { name: '--dsw-specific-input-major', label: '输入框底色', tier: 'internal' },
      { name: '--dsw-specific-menu', label: '菜单底色', tier: 'internal' },
      { name: '--dsw-alias-markdown-code-block', label: '代码块', tier: 'internal' },
      { name: '--dsw-alias-markdown-inline-code', label: '行内代码', tier: 'internal' },
      { name: '--dsw-alias-interactive-bg-hover', label: '交互悬停', tier: 'internal' },
      { name: '--dsw-focus-ring-color', label: '焦点环', tier: 'internal' }
    ];

    const STOCK_SURFACES = {
      '--dsw-alias-bg-base': { light: '#ffffff', dark: '#151517' },
      '--dsw-alias-bg-layer-1': { light: '#ffffff', dark: '#232324' },
      '--dsw-alias-bg-layer-2': { light: '#ffffff', dark: '#2c2c2e' },
      '--dsw-alias-bg-layer-3': { light: '#ffffff', dark: '#353638' },
      '--dsw-alias-bg-overlay': { light: '#e9ecf2', dark: '#61666b' },
      '--dsw-alias-bg-module-platform': { light: '#f5f6f7', dark: '#353638' },
      '--dsw-specific-sidebar-fill': { light: '#f9fafb', dark: '#1b1b1c' },
      '--dsw-specific-input-major': { light: '#ffffff', dark: '#2c2c2e' },
      '--dsw-specific-bubble': { light: '#edf3fe', dark: '#2c2c2e' },
      '--dsw-specific-bubble-highlight': { light: '#d3e2ff', dark: '#43454a' },
      '--dsw-specific-menu': { light: '#ffffff', dark: '#353638' },
      '--dsw-specific-selector': { light: '#f5f6f7', dark: '#353638' },
      '--dsw-alias-markdown-code-block': { light: '#f9fafb', dark: '#1b1b1c' },
      '--dsw-alias-markdown-inline-code': { light: '#ebeef2', dark: '#2c2c2e' },
      '--dsw-alias-button-info-fill': { light: '#4176e6', dark: '#679efe' },
      '--dsw-alias-button-info-hover': { light: '#679efe', dark: '#4176e6' },
      '--dsw-alias-interactive-bg-hover': { light: '#f1f3f5', dark: '#2c2c2e' }
    };

    function baseComponents() {
      return {
        sidebar: { opacity: 1, blur: 0 },
        conversation: { opacity: 1, blur: 0 },
        composer: { opacity: 1, blur: 0 },
        message: { opacity: 1, blur: 0 },
        settings: { opacity: 1, blur: 0 },
        menu: { opacity: 1, blur: 0 },
        code: { opacity: 1, blur: 0 },
        buttons: { opacity: 1, blur: 0 }
      };
    }

    function emptyColors() {
      return { accent: '', background: '', panel: '', input: '', text: '', border: '' };
    }

    function makeTheme(slug, name, colors, overrides) {
      const components = baseComponents();
      const defaults = slug === 'default'
        ? {}
        : { sidebar: { opacity: 0.9 }, conversation: { opacity: 0.92 }, composer: { opacity: 0.96 }, settings: { opacity: 0.98 }, menu: { opacity: 0.92, blur: 8 } };
      const source = overrides && overrides.components ? Object.assign({}, defaults, overrides.components) : defaults;
      for (const id of Object.keys(components)) {
        if (source[id]) {
          components[id].opacity = source[id].opacity === undefined ? 1 : source[id].opacity;
          components[id].blur = source[id].blur === undefined ? 0 : source[id].blur;
        }
      }
      return {
        schemaVersion: 1,
        id: 'builtin:' + slug,
        slug,
        source: 'builtin',
        name,
        author: 'dsh-ui-beautify',
        testedHost: '0.3.0-rc.1',
        colors: Object.assign(emptyColors(), colors || {}),
        components,
        background: { url: '', fit: 'cover', position: 'center', scrim: 0.2 },
        tokens: {},
        css: ''
      };
    }

    const FALLBACK_THEMES = [
      makeTheme('default', '默认', {}, null),
      makeTheme('ocean', '深海蓝', { accent: '#2563eb', background: '#f4f7fc', panel: '#ffffff', input: '#ffffff', text: '#1e3a8a', border: '#dce3f0' }, { components: { sidebar: { opacity: 0.9 }, conversation: { opacity: 0.92 }, composer: { opacity: 0.96 }, settings: { opacity: 0.98 }, menu: { opacity: 0.92, blur: 8 } } }),
      makeTheme('sand', '暖沙', { accent: '#b45309', background: '#fbf7f0', panel: '#ffffff', input: '#ffffff', text: '#5b4636', border: '#e7ddd0' }, null),
      makeTheme('teal', '松石绿', { accent: '#0d9488', background: '#f0faf9', panel: '#ffffff', input: '#ffffff', text: '#134e4a', border: '#d2e8e5' }, null),
      makeTheme('midnight', '午夜', { accent: '#818cf8', background: '#0f172a', panel: '#1e293b', input: '#1e293b', text: '#e2e8f0', border: '#334155' }, { components: { sidebar: { opacity: 0.92 }, conversation: { opacity: 0.94 }, composer: { opacity: 0.96 }, settings: { opacity: 0.98 }, menu: { opacity: 0.94, blur: 10 } } }),
      makeTheme('forest', '森林', { accent: '#15803d', background: '#f3faf4', panel: '#ffffff', input: '#ffffff', text: '#14532d', border: '#d7e8d9' }, null),
      makeTheme('rose', '玫瑰', { accent: '#e11d48', background: '#fff5f7', panel: '#ffffff', input: '#ffffff', text: '#881337', border: '#f3d6dd' }, null),
      makeTheme('mono', '单色', { accent: '#52525b', background: '#fafafa', panel: '#ffffff', input: '#ffffff', text: '#27272a', border: '#e4e4e7' }, null)
    ];

    const DEFAULT_STATE = {
      schemaVersion: STATE_VERSION,
      presetId: 'builtin:default',
      colors: emptyColors(),
      components: baseComponents(),
      background: { kind: 'none', wallpaperId: '', url: '', fit: 'cover', position: 'center', opacity: 1, blur: 0, scrim: 0.2 },
      tokens: {},
      customCss: ''
    };

    function clamp(value, min, max) {
      if (typeof value !== 'number' || !Number.isFinite(value)) return min;
      return Math.min(max, Math.max(min, value));
    }

    function parseColor(input) {
      if (typeof input !== 'string') return null;
      const text = input.trim();
      if (text === '') return null;
      let match = /^#([0-9a-f]{3,8})$/i.exec(text);
      if (match) {
        let hex = match[1];
        if (hex.length === 3 || hex.length === 4) {
          hex = hex.split('').map((char) => char + char).join('');
        }
        if (hex.length === 6) hex += 'ff';
        if (hex.length !== 8) return null;
        return {
          r: parseInt(hex.slice(0, 2), 16),
          g: parseInt(hex.slice(2, 4), 16),
          b: parseInt(hex.slice(4, 6), 16),
          a: parseInt(hex.slice(6, 8), 16) / 255
        };
      }
      match = /^rgba?\(\s*([0-9.]+)\s*,\s*([0-9.]+)\s*,\s*([0-9.]+)(?:\s*,\s*([0-9.]+%?))?\s*\)$/i.exec(text);
      if (match) {
        const alpha = match[4] === undefined ? 1 : match[4].endsWith('%') ? parseFloat(match[4]) / 100 : parseFloat(match[4]);
        return {
          r: clamp(Math.round(parseFloat(match[1])), 0, 255),
          g: clamp(Math.round(parseFloat(match[2])), 0, 255),
          b: clamp(Math.round(parseFloat(match[3])), 0, 255),
          a: clamp(alpha, 0, 1)
        };
      }
      match = /^hsla?\(\s*([0-9.]+)(?:deg)?\s*,\s*([0-9.]+)%\s*,\s*([0-9.]+)%(?:\s*,\s*([0-9.]+%?))?\s*\)$/i.exec(text);
      if (match) {
        const alpha = match[4] === undefined ? 1 : match[4].endsWith('%') ? parseFloat(match[4]) / 100 : parseFloat(match[4]);
        const rgb = hslToRgb(parseFloat(match[1]), parseFloat(match[2]) / 100, parseFloat(match[3]) / 100);
        return { r: rgb.r, g: rgb.g, b: rgb.b, a: clamp(alpha, 0, 1) };
      }
      return null;
    }

    function hslToRgb(h, s, l) {
      const hue = ((h % 360) + 360) % 360 / 360;
      if (s === 0) {
        const value = Math.round(l * 255);
        return { r: value, g: value, b: value };
      }
      const q = l < 0.5 ? l * (1 + s) : l + s - l * s;
      const p = 2 * l - q;
      const channel = (t) => {
        let value = t;
        if (value < 0) value += 1;
        if (value > 1) value -= 1;
        if (value < 1 / 6) return p + (q - p) * 6 * value;
        if (value < 1 / 2) return q;
        if (value < 2 / 3) return p + (q - p) * (2 / 3 - value) * 6;
        return p;
      };
      return {
        r: Math.round(channel(hue + 1 / 3) * 255),
        g: Math.round(channel(hue) * 255),
        b: Math.round(channel(hue - 1 / 3) * 255)
      };
    }

    function hexFromColor(color) {
      const part = (value) => clamp(Math.round(value), 0, 255).toString(16).padStart(2, '0');
      return '#' + part(color.r) + part(color.g) + part(color.b);
    }

    function formatColor(color) {
      if (color.a < 1) {
        return 'rgba(' + color.r + ', ' + color.g + ', ' + color.b + ', ' + Number(color.a.toFixed(3)) + ')';
      }
      return hexFromColor(color);
    }

    function normalizeColor(value) {
      const color = parseColor(value);
      if (color === null) return '';
      return formatColor(color);
    }

    function withAlpha(value, alpha) {
      const color = parseColor(value);
      if (color === null) return '';
      return 'rgba(' + color.r + ', ' + color.g + ', ' + color.b + ', ' + Number(clamp(alpha, 0, 1).toFixed(3)) + ')';
    }

    function mixColor(left, right, weight) {
      const a = parseColor(left);
      const b = parseColor(right);
      if (a === null) return b;
      if (b === null) return a;
      const t = clamp(weight, 0, 1);
      return {
        r: Math.round(a.r + (b.r - a.r) * t),
        g: Math.round(a.g + (b.g - a.g) * t),
        b: Math.round(a.b + (b.b - a.b) * t),
        a: a.a + (b.a - a.a) * t
      };
    }

    function mixHex(left, right, weight) {
      const color = mixColor(left, right, weight);
      return color === null ? '' : formatColor(color);
    }

    function relativeLuminance(value) {
      const color = parseColor(value);
      if (color === null) return 0;
      const channel = (part) => {
        const value = part / 255;
        return value <= 0.03928 ? value / 12.92 : Math.pow((value + 0.055) / 1.055, 2.4);
      };
      return 0.2126 * channel(color.r) + 0.7152 * channel(color.g) + 0.0722 * channel(color.b);
    }

    function contrastRatio(left, right) {
      const a = relativeLuminance(left);
      const b = relativeLuminance(right);
      const light = Math.max(a, b);
      const dark = Math.min(a, b);
      return (light + 0.05) / (dark + 0.05);
    }

    function bestInk(background, lightInk, darkInk) {
      const light = lightInk || '#fafaf9';
      const dark = darkInk || '#0f1115';
      return contrastRatio(background, light) >= contrastRatio(background, dark) ? light : dark;
    }

    function isDarkColor(value) {
      const color = parseColor(value);
      if (color === null) return false;
      return relativeLuminance(value) < 0.36;
    }

    function isColorLike(value) {
      return normalizeColor(value) !== '';
    }

    function normalizeColorValue(value) {
      if (typeof value !== 'string') return '';
      const text = value.trim();
      if (text === '') return '';
      return isColorLike(text) ? normalizeColor(text) : '';
    }

    function clone(value) {
      return JSON.parse(JSON.stringify(value));
    }

    function isPlainObject(value) {
      if (typeof value !== 'object' || value === null || Array.isArray(value)) return false;
      const proto = Object.getPrototypeOf(value);
      return proto === Object.prototype || proto === null;
    }

    function sanitizeComponents(raw) {
      const source = isPlainObject(raw) ? raw : {};
      const result = baseComponents();
      for (const group of COMPONENT_GROUPS) {
        const item = isPlainObject(source[group.id]) ? source[group.id] : {};
        result[group.id] = {
          opacity: clamp(typeof item.opacity === 'number' ? item.opacity : 1, 0, 1),
          blur: clamp(typeof item.blur === 'number' ? item.blur : 0, 0, 20)
        };
      }
      return result;
    }

    function sanitizeBackground(raw) {
      const source = isPlainObject(raw) ? raw : {};
      const kind = source.kind === 'image' || source.kind === 'url' || source.kind === 'legacy' ? source.kind : 'none';
      const maxUrl = kind === 'legacy' ? Math.ceil((MAX_WALLPAPER_BYTES * 4) / 3) + 128 : 4096;
      return {
        kind,
        wallpaperId: typeof source.wallpaperId === 'string' ? source.wallpaperId.slice(0, 200) : '',
        url: typeof source.url === 'string' ? source.url.slice(0, maxUrl) : '',
        fit: source.fit === 'contain' ? 'contain' : 'cover',
        position: source.position === 'top' || source.position === 'bottom' ? source.position : 'center',
        opacity: clamp(typeof source.opacity === 'number' ? source.opacity : 1, 0, 1),
        blur: clamp(typeof source.blur === 'number' ? source.blur : 0, 0, 40),
        scrim: clamp(typeof source.scrim === 'number' ? source.scrim : 0.2, 0, 1)
      };
    }

    function sanitizeTokens(raw) {
      const result = {};
      if (!isPlainObject(raw)) return result;
      let count = 0;
      for (const name of Object.keys(raw)) {
        if (count >= 200) break;
        if (!name.startsWith('--dsw-')) continue;
        const pair = raw[name];
        if (!isPlainObject(pair)) continue;
        const light = typeof pair.light === 'string' ? pair.light.trim() : '';
        const dark = typeof pair.dark === 'string' ? pair.dark.trim() : '';
        if (light === '' || dark === '') continue;
        if (!isColorLike(light) || !isColorLike(dark)) continue;
        result[name] = { light: normalizeColor(light), dark: normalizeColor(dark) };
        count += 1;
      }
      return result;
    }

    function sanitizeState(raw) {
      const source = isPlainObject(raw) ? raw : {};
      const colors = emptyColors();
      const rawColors = isPlainObject(source.colors) ? source.colors : {};
      for (const role of ROLES) {
        colors[role.id] = normalizeColorValue(rawColors[role.id]);
      }
      const presetId = typeof source.presetId === 'string' ? source.presetId.slice(0, 120) : 'builtin:default';
      return {
        schemaVersion: STATE_VERSION,
        presetId,
        colors,
        components: sanitizeComponents(source.components),
        background: sanitizeBackground(source.background),
        tokens: sanitizeTokens(source.tokens),
        customCss: typeof source.customCss === 'string' ? source.customCss.slice(0, 64 * 1024) : ''
      };
    }

    function sanitizeTheme(raw, nameFallback) {
      if (!isPlainObject(raw)) throw new Error('theme must be a JSON object');
      const version = raw.schemaVersion === undefined ? 1 : raw.schemaVersion;
      if (version !== 1) throw new Error('unsupported theme schemaVersion ' + String(version));
      const rawId = typeof raw.slug === 'string' ? raw.slug : typeof raw.id === 'string' ? raw.id.split(':').pop() : '';
      const id = rawId.toLowerCase().replace(/[^a-z0-9_-]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 64) || 'custom';
      const colors = emptyColors();
      const rawColors = isPlainObject(raw.colors) ? raw.colors : {};
      for (const role of ROLES) {
        colors[role.id] = normalizeColorValue(rawColors[role.id]);
      }
      return {
        schemaVersion: 1,
        id,
        slug: id,
        source: 'user',
        name: typeof raw.name === 'string' && raw.name.trim() !== '' ? raw.name.trim().slice(0, 80) : (nameFallback || '导入的主题'),
        author: typeof raw.author === 'string' ? raw.author.slice(0, 120) : '',
        testedHost: typeof raw.testedHost === 'string' ? raw.testedHost.slice(0, 40) : '',
        colors,
        components: sanitizeComponents(raw.components),
        background: isPlainObject(raw.background) ? raw.background : {},
        tokens: sanitizeTokens(raw.tokens),
        css: sanitizeImportedCss(raw.css)
      };
    }

    function sanitizeImportedCss(css) {
      if (typeof css !== 'string') return '';
      return sanitizeCss(css)
        .replace(/url\(\s*['"]?https?:[^)]*\)/gi, 'none')
        .slice(0, 64 * 1024);
    }

    function applyThemeToState(state, theme) {
      const next = clone(state);
      next.presetId = theme.id;
      next.colors = clone(theme.colors || emptyColors());
      next.components = sanitizeComponents(theme.components);
      next.tokens = sanitizeTokens(theme.tokens);
      next.customCss = typeof theme.css === 'string' ? theme.css.slice(0, 64 * 1024) : '';
      return next;
    }

    function stateToTheme(state, name) {
      return {
        schemaVersion: 1,
        id: 'custom',
        slug: 'custom',
        source: 'user',
        name: name || '我的外观',
        author: 'dsh-ui-beautify',
        testedHost: '0.3.0-rc.1',
        colors: clone(state.colors),
        components: clone(state.components),
        background: state.background.kind === 'url' ? { url: state.background.url, fit: state.background.fit, position: state.background.position, scrim: state.background.scrim } : { url: '', fit: 'cover', position: 'center', scrim: 0.2 },
        tokens: clone(state.tokens),
        css: state.customCss
      };
    }

    function ensureSurfacesForWallpaper(state) {
      const next = clone(state);
      const pairs = [
        ['conversation', 0.88],
        ['sidebar', 0.9],
        ['composer', 0.96],
        ['settings', 0.96],
        ['menu', 0.92],
        ['message', 0.96]
      ];
      for (const pair of pairs) {
        const group = next.components[pair[0]];
        if (group && group.opacity >= 0.999) group.opacity = pair[1];
      }
      return next;
    }

    function withAllOpacity(state, opacity) {
      const next = clone(state);
      for (const group of COMPONENT_GROUPS) {
        next.components[group.id].opacity = clamp(opacity, 0, 1);
      }
      return next;
    }

    function stateBytes(state) {
      try {
        return JSON.stringify(state).length;
      } catch {
        return 0;
      }
    }

    function contrastWarnings(state) {
      const warnings = [];
      const background = state.colors.background || (isDarkColor(state.colors.text) ? '#151517' : '#ffffff');
      const text = state.colors.text || (isDarkColor(background) ? '#f5f5f5' : '#111827');
      if (contrastRatio(text, background) < 4.5) warnings.push('text');
      const accent = state.colors.accent;
      if (accent !== '') {
        const ink = bestInk(accent);
        if (contrastRatio(ink, accent) < 4.5) warnings.push('accent');
      }
      return warnings;
    }

    function fixTextContrast(state) {
      const next = clone(state);
      const background = next.colors.background || (isDarkColor(next.colors.text) ? '#151517' : '#ffffff');
      next.colors.text = bestInk(background, '#fafaf9', '#0f1115');
      next.presetId = 'custom';
      return next;
    }

    function stockSurface(token) {
      return STOCK_SURFACES[token] || { light: '#ffffff', dark: '#1e1e1e' };
    }

    function buildTokens(state) {
      const tokens = {};
      const colors = state.colors;
      const set = (name, light, dark) => {
        if (typeof light !== 'string' || typeof dark !== 'string') return;
        tokens[name] = { light, dark };
      };
      const setStock = (name, alpha) => {
        const pair = stockSurface(name);
        if (alpha >= 0.999) return;
        set(name, withAlpha(pair.light, alpha), withAlpha(pair.dark, alpha));
      };
      const setRoleOrStock = (name, color, alpha) => {
        const pair = stockSurface(name);
        const light = color || pair.light;
        const dark = color || pair.dark;
        if (alpha >= 0.999) {
          if (color) set(name, light, dark);
          return;
        }
        set(name, withAlpha(light, alpha), withAlpha(dark, alpha));
      };

      const background = colors.background || '';
      const panel = colors.panel || '';
      const input = colors.input || '';
      const text = colors.text || '';
      const border = colors.border || '';
      const accent = colors.accent || '';
      const backgroundIsDark = background !== '' && isDarkColor(background);
      const base = background || (isDarkColor(panel || text) ? '#151517' : '#ffffff');

      if (background !== '') {
        set('--dsw-alias-bg-base', background, background);
        const step1 = mixHex(background, backgroundIsDark ? '#000000' : '#ffffff', 0.04);
        const step2 = mixHex(background, backgroundIsDark ? '#000000' : '#ffffff', 0.08);
        const step3 = mixHex(background, backgroundIsDark ? '#000000' : '#ffffff', 0.14);
        const overlay = mixHex(background, backgroundIsDark ? '#000000' : '#ffffff', 0.18);
        set('--dsw-alias-bg-layer-1', step1, step1);
        set('--dsw-alias-bg-layer-2', step2, step2);
        set('--dsw-alias-bg-layer-3', step3, step3);
        set('--dsw-alias-bg-overlay', overlay, overlay);
        set('--dsw-alias-bg-module-platform', step2, step2);
        if (panel === '') set('--dsw-specific-sidebar-fill', mixHex(background, backgroundIsDark ? '#000000' : '#ffffff', 0.05), mixHex(background, backgroundIsDark ? '#000000' : '#ffffff', 0.05));
      }

      if (panel !== '') {
        set('--dsw-alias-bg-layer-1', panel, panel);
        const step2 = mixHex(panel, base, 0.08);
        const step3 = mixHex(panel, base, 0.14);
        const overlay = mixHex(panel, base, 0.1);
        set('--dsw-alias-bg-layer-2', step2, step2);
        set('--dsw-alias-bg-layer-3', step3, step3);
        set('--dsw-alias-bg-overlay', overlay, overlay);
        set('--dsw-alias-bg-module-platform', mixHex(panel, base, 0.06), mixHex(panel, base, 0.06));
        set('--dsw-specific-sidebar-fill', mixHex(panel, base, 0.04), mixHex(panel, base, 0.04));
        set('--dsw-specific-menu', panel, panel);
      }

      if (input !== '') {
        set('--dsw-specific-input-major', input, input);
        set('--dsw-specific-login-input', mixHex(input, base, 0.06), mixHex(input, base, 0.06));
        set('--dsw-specific-selector', mixHex(input, base, 0.04), mixHex(input, base, 0.04));
      }

      if (text !== '') {
        set('--dsw-alias-label-primary', text, text);
        set('--dsw-alias-label-secondary', mixHex(text, base, 0.38), mixHex(text, base, 0.38));
        set('--dsw-alias-label-tertiary', mixHex(text, base, 0.58), mixHex(text, base, 0.58));
        const ink = bestInk(accent || base);
        set('--dsw-alias-label-primary-inverted', ink, ink);
        set('--dsw-alias-label-primary-foreground', ink, ink);
      }

      if (border !== '') {
        set('--dsw-alias-border-l1', border, border);
        set('--dsw-alias-border-l2', mixHex(border, text || base, 0.16), mixHex(border, text || base, 0.16));
        set('--dsw-alias-border-l3', mixHex(border, text || base, 0.32), mixHex(border, text || base, 0.32));
      }

      if (accent !== '') {
        set('--dsw-alias-brand-primary', accent, accent);
        set('--dsw-alias-state-business-primary', accent, accent);
        set('--dsw-alias-button-info-fill', accent, accent);
        set('--dsw-alias-button-info-hover', mixHex(accent, isDarkColor(accent) ? '#ffffff' : '#000000', 0.15), mixHex(accent, isDarkColor(accent) ? '#ffffff' : '#000000', 0.15));
        set('--dsw-alias-button-primary-hover', mixHex(accent, isDarkColor(accent) ? '#ffffff' : '#000000', 0.22), mixHex(accent, isDarkColor(accent) ? '#ffffff' : '#000000', 0.22));
        set('--dsw-focus-ring-color', accent, accent);
        const bubble = mixHex(base, accent, 0.18);
        const bubbleHigh = mixHex(accent, base, 0.32);
        set('--dsw-specific-bubble', bubble, bubble);
        set('--dsw-specific-bubble-highlight', bubbleHigh, bubbleHigh);
        const ink = bestInk(accent);
        set('--dsw-alias-label-primary-foreground', ink, ink);
      }

      for (const group of COMPONENT_GROUPS) {
        const component = state.components[group.id] || { opacity: 1, blur: 0 };
        const alpha = clamp(component.opacity, 0, 1);
        if (alpha >= 0.999) continue;
        const color = group.role && colors[group.role] ? colors[group.role] : '';
        for (const token of group.tokens) {
          if (group.id === 'message' && accent !== '') {
            const source = token.indexOf('highlight') >= 0 ? mixHex(accent, base, 0.32) : mixHex(base, accent, 0.18);
            set(token, withAlpha(source, alpha), withAlpha(source, alpha));
            continue;
          }
          setRoleOrStock(token, color, alpha);
        }
      }

      for (const name of Object.keys(state.tokens)) {
        const pair = state.tokens[name];
        if (!pair) continue;
        if (typeof pair.light === 'string' && typeof pair.dark === 'string') {
          set(name, pair.light, pair.dark);
        }
      }

      return tokens;
    }

    const STUDIO_CSS = [
      '#dsh-ui-beautify-bg{position:fixed;inset:-48px;z-index:-1;pointer-events:none;background-repeat:no-repeat;background-position:var(--ub-bg-position,center);background-size:var(--ub-bg-size,cover);background-image:linear-gradient(rgba(255,255,255,var(--ub-bg-scrim,0)),rgba(255,255,255,var(--ub-bg-scrim,0))),var(--ub-bg-image,none);opacity:var(--ub-bg-opacity,1);filter:blur(var(--ub-bg-blur,0px));}',
      'body[data-ds-dark-theme] #dsh-ui-beautify-bg{background-image:linear-gradient(rgba(8,10,18,var(--ub-bg-scrim,0)),rgba(8,10,18,var(--ub-bg-scrim,0))),var(--ub-bg-image,none);}',
      '#dsh-ui-beautify-bg[data-empty="true"]{display:none;}',
      'body[data-ub-wallpaper="on"]{background-color:transparent !important;}',
      'body[data-ub-menu-blur="on"] [role="menu"],body[data-ub-menu-blur="on"] [role="listbox"]{-webkit-backdrop-filter:blur(var(--ub-menu-blur,0px));backdrop-filter:blur(var(--ub-menu-blur,0px));}',
      'body[data-ub-composer-blur="on"] [data-composer-card]{-webkit-backdrop-filter:blur(var(--ub-composer-blur,0px));backdrop-filter:blur(var(--ub-composer-blur,0px));}',
      '[data-ub-studio]{box-sizing:border-box;min-height:100%;padding:4px 4px 44px;background:var(--dsw-alias-bg-layer-2);color:var(--dsw-alias-label-primary);font-family:var(--dsw-font-family);font-size:14px;line-height:22px;}',
      '[data-ub-studio] *{box-sizing:border-box;}',
      '.ub-head{display:flex;align-items:flex-start;justify-content:space-between;gap:16px;padding:8px 0 14px;border-bottom:1px solid var(--dsw-alias-border-l2);}',
      '.ub-title{margin:0;font-size:18px;line-height:26px;font-weight:600;color:var(--dsw-alias-label-primary);}',
      '.ub-subtitle{margin:4px 0 0;font-size:13px;line-height:20px;color:var(--dsw-alias-label-secondary);max-width:560px;}',
      '.ub-status{display:flex;align-items:center;gap:8px;flex:none;font-size:12px;line-height:18px;color:var(--dsw-alias-label-secondary);}',
      '.ub-dot{width:7px;height:7px;border-radius:50%;background:var(--dsw-alias-state-success-primary);}',
      '.ub-dot.offline{background:var(--dsw-alias-state-warn-primary);}',
      '.ub-dot.error{background:var(--dsw-alias-state-error-primary);}',
      '.ub-tabs{display:flex;gap:4px;flex-wrap:wrap;padding:14px 0 2px;}',
      '.ub-tab{appearance:none;border:0;background:transparent;color:var(--dsw-alias-label-secondary);font:inherit;cursor:pointer;padding:7px 12px;border-radius:8px;}',
      '.ub-tab:hover{background:var(--dsw-alias-interactive-bg-hover);color:var(--dsw-alias-label-primary);}',
      '.ub-tab.active{background:var(--dsw-alias-bg-module-platform);color:var(--dsw-alias-label-primary);font-weight:600;}',
      '.ub-panel{padding-top:16px;}',
      '.ub-section{margin:0 0 22px;}',
      '.ub-section-title{margin:0 0 4px;font-size:15px;line-height:23px;font-weight:600;color:var(--dsw-alias-label-primary);}',
      '.ub-hint{margin:0 0 12px;font-size:12px;line-height:18px;color:var(--dsw-alias-label-secondary);}',
      '.ub-presets{display:grid;grid-template-columns:repeat(auto-fill,minmax(148px,1fr));gap:10px;}',
      '.ub-preset-wrap{position:relative;min-width:0;}',
      '.ub-preset{appearance:none;text-align:left;width:100%;border:1px solid var(--dsw-alias-border-l2);background:var(--dsw-alias-bg-layer-1);color:var(--dsw-alias-label-primary);border-radius:12px;padding:10px;cursor:pointer;font:inherit;transition:border-color .15s ease,background .15s ease;}',
      '.ub-preset-delete{position:absolute;top:6px;right:6px;width:24px;height:24px;border:1px solid var(--dsw-alias-border-l2);border-radius:7px;background:var(--dsw-alias-bg-layer-2);color:var(--dsw-alias-label-secondary);cursor:pointer;line-height:1;font-size:14px;}',
      '.ub-preset-delete:hover{color:var(--dsw-alias-state-error-primary);border-color:var(--dsw-alias-state-error-primary);}',
      '.ub-preset:hover{background:var(--dsw-alias-interactive-bg-hover);}',
      '.ub-preset.selected{border-color:var(--dsw-alias-brand-primary);box-shadow:0 0 0 1px var(--dsw-alias-brand-primary) inset;}',
      '.ub-preset-name{display:block;font-weight:600;margin-bottom:8px;}',
      '.ub-swatches{display:flex;gap:4px;}',
      '.ub-swatch{width:18px;height:18px;border-radius:50%;border:1px solid var(--dsw-alias-border-l3);display:inline-block;}',
      '.ub-color-list{display:flex;flex-direction:column;gap:4px;}',
      '.ub-color-row{display:grid;grid-template-columns:minmax(0,1fr) 44px minmax(96px,150px) 34px;align-items:center;gap:8px;padding:6px 0;border-bottom:1px solid var(--dsw-alias-border-l1);}',
      '.ub-color-row:last-child{border-bottom:0;}',
      '.ub-color-label{color:var(--dsw-alias-label-primary);}',
      '.ub-color-input{width:34px;height:30px;padding:0;border:1px solid var(--dsw-alias-border-l2);border-radius:7px;background:transparent;cursor:pointer;}',
      '.ub-input{width:100%;min-width:0;border:1px solid var(--dsw-alias-border-l2);background:var(--dsw-specific-input-major);color:var(--dsw-alias-label-primary);border-radius:8px;padding:6px 8px;font:inherit;font-size:13px;}',
      '.ub-input:focus{outline:2px solid var(--dsw-focus-ring-color,var(--dsw-alias-brand-primary));outline-offset:1px;}',
      '.ub-icon-btn{appearance:none;border:1px solid var(--dsw-alias-border-l2);background:transparent;color:var(--dsw-alias-label-secondary);border-radius:7px;width:30px;height:30px;cursor:pointer;font:inherit;font-size:15px;line-height:1;}',
      '.ub-icon-btn:hover{background:var(--dsw-alias-interactive-bg-hover);color:var(--dsw-alias-label-primary);}',
      '.ub-row{display:grid;grid-template-columns:minmax(0,1fr) minmax(170px,220px);align-items:center;gap:16px;padding:8px 0;border-bottom:1px solid var(--dsw-alias-border-l1);}',
      '.ub-row:last-child{border-bottom:0;}',
      '.ub-row-label{display:flex;flex-direction:column;gap:2px;min-width:0;}',
      '.ub-row-name{color:var(--dsw-alias-label-primary);}',
      '.ub-row-desc{color:var(--dsw-alias-label-secondary);font-size:12px;line-height:17px;}',
      '.ub-row-control{display:flex;align-items:center;gap:8px;justify-content:flex-end;}',
      '.ub-range{width:150px;max-width:100%;accent-color:var(--dsw-alias-brand-primary);}',
      '.ub-value{flex:none;width:42px;text-align:right;color:var(--dsw-alias-label-secondary);font-variant-numeric:tabular-nums;font-size:12px;}',
      '.ub-btn{appearance:none;border:1px solid var(--dsw-alias-border-l2);background:var(--dsw-alias-bg-layer-1);color:var(--dsw-alias-label-primary);border-radius:8px;padding:7px 12px;cursor:pointer;font:inherit;font-size:13px;line-height:18px;display:inline-flex;align-items:center;gap:6px;}',
      '.ub-btn:hover{background:var(--dsw-alias-interactive-bg-hover);}',
      '.ub-btn.primary{background:var(--dsw-alias-brand-primary);border-color:var(--dsw-alias-brand-primary);color:var(--dsw-alias-label-primary-foreground);}',
      '.ub-btn.danger{color:var(--dsw-alias-state-error-primary);border-color:var(--dsw-alias-state-error-primary);}',
      '.ub-btn:disabled{opacity:.55;cursor:not-allowed;}',
      '.ub-actions{display:flex;gap:8px;flex-wrap:wrap;align-items:center;}',
      '.ub-notice{margin:10px 0 0;padding:8px 10px;border-radius:8px;background:var(--dsw-alias-state-warn-tertiary);color:var(--dsw-alias-state-warn-primary);font-size:12px;line-height:18px;}',
      '.ub-notice.error{background:var(--dsw-alias-state-error-secondary);color:var(--dsw-alias-state-error-primary);}',
      '.ub-notice.ok{background:var(--dsw-alias-state-success-tertiary);color:var(--dsw-alias-state-success-primary);}',
      '.ub-wallpapers{display:grid;grid-template-columns:repeat(auto-fill,minmax(150px,1fr));gap:10px;}',
      '.ub-wallpaper{position:relative;appearance:none;border:1px solid var(--dsw-alias-border-l2);background:var(--dsw-alias-bg-layer-1);border-radius:12px;padding:0;overflow:hidden;cursor:pointer;color:var(--dsw-alias-label-primary);font:inherit;text-align:left;}',
      '.ub-wallpaper.selected{border-color:var(--dsw-alias-brand-primary);box-shadow:0 0 0 1px var(--dsw-alias-brand-primary) inset;}',
      '.ub-wallpaper-thumb{display:block;width:100%;aspect-ratio:16/10;object-fit:cover;background:linear-gradient(135deg,var(--dsw-alias-bg-module-platform),var(--dsw-alias-bg-layer-1));}',
      '.ub-wallpaper-meta{display:flex;align-items:center;justify-content:space-between;gap:6px;padding:7px 8px;font-size:12px;line-height:17px;}',
      '.ub-wallpaper-name{min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;}',
      '.ub-empty{padding:22px 12px;border:1px dashed var(--dsw-alias-border-l2);border-radius:12px;color:var(--dsw-alias-label-secondary);font-size:13px;line-height:20px;text-align:center;}',
      '.ub-token-tools{display:flex;gap:8px;align-items:center;margin-bottom:10px;}',
      '.ub-token-list{max-height:360px;overflow:auto;border:1px solid var(--dsw-alias-border-l1);border-radius:10px;}',
      '.ub-token-row{display:grid;grid-template-columns:minmax(0,1fr) 92px 92px;gap:8px;align-items:center;padding:6px 8px;border-bottom:1px solid var(--dsw-alias-border-l1);}',
      '.ub-token-row:last-child{border-bottom:0;}',
      '.ub-token-name{font-family:var(--dsw-font-markdown-code,monospace);font-size:11px;line-height:16px;color:var(--dsw-alias-label-secondary);overflow-wrap:anywhere;}',
      '.ub-code{width:100%;min-height:140px;resize:vertical;border:1px solid var(--dsw-alias-border-l2);border-radius:10px;background:var(--dsw-specific-input-major);color:var(--dsw-alias-label-primary);padding:10px;font-family:var(--dsw-font-markdown-code,monospace);font-size:12px;line-height:18px;}',
      '.ub-code:focus{outline:2px solid var(--dsw-focus-ring-color,var(--dsw-alias-brand-primary));outline-offset:1px;}',
      '.ub-diagnostics{display:grid;grid-template-columns:max-content minmax(0,1fr);gap:4px 14px;font-size:12px;line-height:18px;color:var(--dsw-alias-label-secondary);}',
      '.ub-diagnostics strong{color:var(--dsw-alias-label-primary);font-weight:500;}',
      '.ub-preview{margin-top:14px;border:1px solid var(--dsw-alias-border-l2);border-radius:12px;overflow:hidden;background:var(--dsw-alias-bg-layer-1);}',
      '.ub-preview-bar{display:flex;align-items:center;gap:6px;padding:8px 10px;background:var(--dsw-alias-bg-module-platform);border-bottom:1px solid var(--dsw-alias-border-l1);}',
      '.ub-preview-dot{width:8px;height:8px;border-radius:50%;background:var(--dsw-alias-border-l3);}',
      '.ub-preview-body{display:grid;grid-template-columns:120px minmax(0,1fr);min-height:96px;}',
      '.ub-preview-side{background:var(--dsw-specific-sidebar-fill);padding:10px;display:flex;flex-direction:column;gap:6px;}',
      '.ub-preview-line{height:7px;border-radius:4px;background:var(--dsw-alias-border-l2);}',
      '.ub-preview-line.short{width:64%;}',
      '.ub-preview-main{padding:10px;display:flex;flex-direction:column;gap:8px;}',
      '.ub-preview-bubble{align-self:flex-end;max-width:78%;padding:7px 10px;border-radius:12px;background:var(--dsw-specific-bubble);color:var(--dsw-alias-label-primary);font-size:12px;line-height:17px;}',
      '.ub-preview-accent{display:inline-flex;align-items:center;justify-content:center;align-self:flex-start;padding:5px 10px;border-radius:999px;background:var(--dsw-alias-brand-primary);color:var(--dsw-alias-label-primary-foreground);font-size:11px;line-height:16px;}',
      '@media (max-width:700px){.ub-head{flex-direction:column;gap:8px}.ub-row{grid-template-columns:1fr;gap:6px}.ub-row-control{justify-content:flex-start}.ub-color-row{grid-template-columns:minmax(0,1fr) 44px minmax(80px,1fr) 30px}.ub-token-row{grid-template-columns:1fr 1fr}.ub-token-name{grid-column:1/-1}.ub-preview-body{grid-template-columns:96px minmax(0,1fr)}.ub-range{width:100%;flex:1}.ub-presets{grid-template-columns:repeat(2,minmax(0,1fr))}.ub-wallpapers{grid-template-columns:repeat(2,minmax(0,1fr))}}',
      '@media (prefers-reduced-motion:reduce){[data-ub-studio] *{transition:none!important;animation:none!important}}'
    ].join('\n');

    let runtime = null;

    function ensureDom() {
      if (typeof document === 'undefined' || !document.head || !document.body) return;
      let style = document.querySelector('style[' + STYLE_ATTR + '="' + STYLE_ID + '"]');
      if (style === null) {
        style = document.createElement('style');
        style.setAttribute(STYLE_ATTR, STYLE_ID);
        document.head.appendChild(style);
      }
      if (style.textContent !== STUDIO_CSS) style.textContent = STUDIO_CSS;
      let custom = document.querySelector('style[' + STYLE_ATTR + '="' + STYLE_ID + '/custom"]');
      if (custom === null) {
        custom = document.createElement('style');
        custom.setAttribute(STYLE_ATTR, STYLE_ID + '/custom');
        document.head.appendChild(custom);
      }
      let bg = document.getElementById(BG_ID);
      if (bg === null) {
        bg = document.createElement('div');
        bg.id = BG_ID;
        bg.setAttribute('data-empty', 'true');
        document.body.prepend(bg);
      }
      runtime.dom = { style, custom, bg };
    }

    function disposeDom() {
      if (typeof document === 'undefined') return;
      const style = document.querySelector('style[' + STYLE_ATTR + '="' + STYLE_ID + '"]');
      if (style) style.remove();
      const custom = document.querySelector('style[' + STYLE_ATTR + '="' + STYLE_ID + '/custom"]');
      if (custom) custom.remove();
      const bg = document.getElementById(BG_ID);
      if (bg) bg.remove();
      if (document.body) {
        document.body.removeAttribute('data-ub-wallpaper');
        document.body.removeAttribute('data-ub-menu-blur');
        document.body.removeAttribute('data-ub-composer-blur');
        document.body.style.removeProperty('--ub-menu-blur');
        document.body.style.removeProperty('--ub-composer-blur');
      }
      if (runtime) {
        for (const url of Object.values(runtime.wallpaperUrls || {})) {
          if (typeof url === 'string' && url.startsWith('blob:')) URL.revokeObjectURL(url);
        }
        runtime.wallpaperUrls = {};
        runtime.currentBgUrl = '';
      }
    }

    function sanitizeCss(css) {
      if (typeof css !== 'string' || css === '') return '';
      return css
        .replace(/@import[^;]+;/gi, '')
        .replace(/expression\s*\(/gi, '')
        .replace(/javascript\s*:/gi, '')
        .slice(0, 64 * 1024);
    }

    function applyCustomCss(state) {
      if (!runtime.dom) return;
      const css = sanitizeCss(state.customCss);
      if (runtime.dom.custom.textContent !== css) runtime.dom.custom.textContent = css;
    }

    function applyBlurAttrs(state) {
      if (typeof document === 'undefined' || !document.body) return;
      const menuBlur = state.components.menu && state.components.menu.blur ? state.components.menu.blur : 0;
      const composerBlur = state.components.composer && state.components.composer.blur ? state.components.composer.blur : 0;
      document.body.style.setProperty('--ub-menu-blur', menuBlur + 'px');
      document.body.style.setProperty('--ub-composer-blur', composerBlur + 'px');
      if (menuBlur > 0) document.body.setAttribute('data-ub-menu-blur', 'on');
      else document.body.removeAttribute('data-ub-menu-blur');
      if (composerBlur > 0) document.body.setAttribute('data-ub-composer-blur', 'on');
      else document.body.removeAttribute('data-ub-composer-blur');
    }

    function applyBackgroundVars(state) {
      if (!runtime.dom) return;
      const bg = runtime.dom.bg;
      const background = state.background;
      const hasImage = runtime.currentBgUrl !== '';
      if (document.body) {
        if (hasImage) document.body.setAttribute('data-ub-wallpaper', 'on');
        else document.body.removeAttribute('data-ub-wallpaper');
      }
      bg.setAttribute('data-empty', hasImage ? 'false' : 'true');
      bg.style.setProperty('--ub-bg-image', hasImage ? 'url("' + runtime.currentBgUrl.replace(/"/g, '%22') + '")' : 'none');
      bg.style.setProperty('--ub-bg-opacity', String(background.opacity));
      bg.style.setProperty('--ub-bg-blur', background.blur + 'px');
      bg.style.setProperty('--ub-bg-scrim', hasImage ? String(background.scrim) : '0');
      bg.style.setProperty('--ub-bg-size', background.fit === 'contain' ? 'contain' : 'cover');
      bg.style.setProperty('--ub-bg-position', background.position === 'top' ? 'top center' : background.position === 'bottom' ? 'bottom center' : 'center');
    }

    function setCurrentBgUrl(url) {
      if (!runtime) return;
      if (runtime.currentBgUrl && runtime.currentBgUrl !== url && runtime.currentBgUrl.startsWith('blob:')) {
        const cached = Object.values(runtime.wallpaperUrls || {}).indexOf(runtime.currentBgUrl) >= 0;
        if (!cached) URL.revokeObjectURL(runtime.currentBgUrl);
      }
      runtime.currentBgUrl = url || '';
    }

    async function obtainWallpaperUrl(id) {
      if (!runtime) return '';
      if (!id) return '';
      if (runtime.wallpaperUrls[id]) return runtime.wallpaperUrls[id];
      if (!runtime.bridge) throw new Error('host bridge unavailable');
      const result = await runtime.bridge.readWallpaper(id);
      if (!runtime) return '';
      if (!result || typeof result.base64 !== 'string') throw new Error('wallpaper data missing');
      const binary = atob(result.base64);
      const bytes = new Uint8Array(binary.length);
      for (let index = 0; index < binary.length; index += 1) bytes[index] = binary.charCodeAt(index);
      const blob = new Blob([bytes], { type: result.mime || 'image/webp' });
      const url = URL.createObjectURL(blob);
      runtime.wallpaperUrls[id] = url;
      return url;
    }

    async function loadBackground(state) {
      if (!runtime) return;
      const request = (runtime.bgRequest || 0) + 1;
      runtime.bgRequest = request;
      const background = state.background;
      if (background.kind === 'image' && !runtime.bridge) {
        setCurrentBgUrl('');
        applyBackgroundVars(state);
        return;
      }
      try {
        if (background.kind === 'none') {
          setCurrentBgUrl('');
        } else if (background.kind === 'url' || background.kind === 'legacy') {
          setCurrentBgUrl(background.url || '');
        } else if (background.kind === 'image' && background.wallpaperId) {
          const url = await obtainWallpaperUrl(background.wallpaperId);
          if (request !== runtime.bgRequest) return;
          setCurrentBgUrl(url);
        } else {
          setCurrentBgUrl('');
        }
      } catch (error) {
        if (!runtime) return;
        if (request === runtime.bgRequest) runtime.setError(error);
        if (request === runtime.bgRequest) setCurrentBgUrl('');
      }
      if (!runtime) return;
      if (request !== runtime.bgRequest) return;
      applyBackgroundVars(state);
      runtime.notify();
    }

    function applyTokenLayer(state) {
      if (!runtime || !runtime.ctx.theme) return;
      const tokens = buildTokens(state);
      const hash = JSON.stringify(tokens);
      if (hash === runtime.lastTokensHash) return;
      runtime.lastTokensHash = hash;
      if (runtime.tokenDisposer) {
        try { runtime.tokenDisposer(); } catch { /* already disposed */ }
        runtime.tokenDisposer = null;
      }
      if (Object.keys(tokens).length === 0) return;
      runtime.tokenDisposer = runtime.ctx.theme.overrideTokens(SOURCE, tokens);
    }

    function applyAppearance(next, options) {
      if (!runtime) return;
      const state = sanitizeState(next);
      runtime.state = state;
      ensureDom();
      applyTokenLayer(state);
      applyCustomCss(state);
      applyBlurAttrs(state);
      applyBackgroundVars(state);
      runtime.contrast = contrastWarnings(state);
      runtime.notify();
      if (options && options.loadBackground !== false) {
        loadBackground(state).catch((error) => runtime.setError(error));
      }
      if (!options || options.persist !== false) {
        runtime.userEdited = true;
        runtime.scheduleSave();
      }
    }

    function safeApply(next, options) {
      if (!runtime) return false;
      const previous = runtime.state;
      try {
        applyAppearance(next, options);
        runtime.lastError = '';
        return true;
      } catch (error) {
        runtime.setError(error);
        if (previous) {
          try { applyAppearance(previous, { persist: false, loadBackground: false }); } catch { /* keep previous screen */ }
        }
        return false;
      }
    }

    function readCache() {
      try {
        const raw = window.localStorage.getItem(CACHE_KEY);
        if (raw === null || raw === '') return null;
        const parsed = JSON.parse(raw);
        if (!parsed || typeof parsed !== 'object') return null;
        return parsed;
      } catch {
        return null;
      }
    }

    function writeCache(value) {
      try {
        window.localStorage.setItem(CACHE_KEY, JSON.stringify(value));
        return true;
      } catch {
        return false;
      }
    }

    function removeCache() {
      try { window.localStorage.removeItem(CACHE_KEY); } catch { /* ignore */ }
    }

    function readLegacyCache() {
      const result = { preset: '', bg: '' };
      try {
        const raw = window.localStorage.getItem(LEGACY_STATE_KEY);
        if (raw !== null && raw !== '') {
          const parsed = JSON.parse(raw);
          if (parsed && typeof parsed === 'object') {
            if (typeof parsed.preset === 'string') result.preset = parsed.preset;
            if (typeof parsed.bg === 'string') result.bg = parsed.bg;
          }
        }
      } catch { /* ignore */ }
      try {
        const preset = window.localStorage.getItem(LEGACY_PRESET_KEY);
        if (typeof preset === 'string' && preset !== '') result.preset = preset;
        const bg = window.localStorage.getItem(LEGACY_BG_KEY);
        if (typeof bg === 'string' && bg !== '') result.bg = bg;
      } catch { /* ignore */ }
      return result;
    }

    function legacyPresetId(value) {
      if (typeof value !== 'string' || value === '') return 'builtin:default';
      if (value === 'default') return 'builtin:default';
      return 'builtin:' + value.replace(/^builtin:/, '');
    }

    function stateFromLegacy(preset, bg) {
      const theme = runtime.themes.find((item) => item.id === legacyPresetId(preset)) || runtime.themes[0] || FALLBACK_THEMES[0];
      const next = applyThemeToState(DEFAULT_STATE, theme);
      if (typeof bg === 'string' && bg.startsWith('data:image/')) {
        next.background = {
          kind: 'legacy',
          wallpaperId: '',
          url: bg,
          fit: 'cover',
          position: 'center',
          opacity: 1,
          blur: 0,
          scrim: 0.2
        };
      }
      return next;
    }

    function restoreCache() {
      const cached = readCache();
      if (cached && cached.state) {
        return sanitizeState(cached.state);
      }
      const legacy = readLegacyCache();
      if (legacy.preset !== '' || legacy.bg !== '') {
        return stateFromLegacy(legacy.preset, legacy.bg);
      }
      return clone(DEFAULT_STATE);
    }

    function saveCache() {
      if (!runtime) return;
      const ok = writeCache({ state: runtime.state });
      if (!ok) {
        const lightweight = clone(runtime.state);
        if (lightweight.background && lightweight.background.kind === 'legacy') lightweight.background = { kind: 'none', wallpaperId: '', url: '', fit: 'cover', position: 'center', opacity: 1, blur: 0, scrim: 0.2 };
        writeCache({ state: lightweight });
      }
    }

    function strictCodec(typeSymbol) {
      return {
        mode: 'strict',
        typeSymbol,
        create: () => ({
          parse(value) { return value; }
        })
      };
    }

    function descriptorOf(method, parameters) {
      const id = PLUGIN_ID + '#uiBeautify/' + method;
      return {
        id,
        service: 'uiBeautify',
        namespace: 'uiBeautify',
        method,
        invocation: { kind: 'direct' },
        parameters: parameters.map((name) => ({
          name,
          wire: name,
          source: 'json',
          codec: strictCodec(id + ':' + name)
        })),
        result: strictCodec(id + ':result'),
        sourceLocation: { file: 'dsh-ui-beautify/lib/client.js', line: 1, column: 1 }
      };
    }

    const CONTRIBUTION = {
      package: PLUGIN_ID,
      descriptors: [
        descriptorOf('loadState', []),
        descriptorOf('saveState', ['state', 'expectedRevision']),
        descriptorOf('listThemes', []),
        descriptorOf('readTheme', ['id']),
        descriptorOf('saveTheme', ['theme']),
        descriptorOf('deleteTheme', ['id']),
        descriptorOf('listWallpapers', []),
        descriptorOf('readWallpaper', ['id']),
        descriptorOf('saveWallpaper', ['base64', 'mime']),
        descriptorOf('deleteWallpaper', ['id'])
      ]
    };

    function unwrapRemote(result) {
      if (result && result.ok === true && Object.prototype.hasOwnProperty.call(result, 'value')) return result.value;
      if (result && result.ok === false) {
        const message = result.error && result.error.message ? result.error.message : 'remote call failed';
        throw new Error(message);
      }
      return result;
    }

    function createBridge(namespace) {
      const call = (method, ...args) => {
        const fn = namespace[method];
        if (typeof fn !== 'function') throw new Error('host method missing: ' + method);
        return Promise.resolve(fn.apply(namespace, args)).then(unwrapRemote);
      };
      return {
        loadState: () => call('loadState'),
        saveState: (state, expectedRevision) => call('saveState', state, expectedRevision),
        listThemes: () => call('listThemes'),
        readTheme: (id) => call('readTheme', id),
        saveTheme: (theme) => call('saveTheme', theme),
        deleteTheme: (id) => call('deleteTheme', id),
        listWallpapers: () => call('listWallpapers'),
        readWallpaper: (id) => call('readWallpaper', id),
        saveWallpaper: (base64, mime) => call('saveWallpaper', base64, mime),
        deleteWallpaper: (id) => call('deleteWallpaper', id)
      };
    }

    function installRemote(scope) {
      const owner = runtime;
      const remote = scope && (scope.remote || (typeof scope.get === 'function' ? scope.get('remote') : undefined));
      if (!owner || !remote || typeof remote.$mount !== 'function') return;
      const effect = typeof scope.effect === 'function' ? scope.effect.bind(scope) : owner.ctx.effect.bind(owner.ctx);
      effect(() => {
        let disposed = false;
        let disposeMount = null;
        Promise.resolve()
          .then(() => remote.$mount(CONTRIBUTION))
          .then(async (dispose) => {
            if (disposed || runtime !== owner) {
              try { await dispose(); } catch { /* ignore */ }
              return;
            }
            disposeMount = dispose;
            const namespace = owner.ctx.get ? owner.ctx.get('remote.uiBeautify') : undefined;
            if (!namespace) throw new Error('remote.uiBeautify namespace is missing');
            owner.bridge = createBridge(namespace);
            owner.hostStatus = 'connected';
            owner.notify();
            await loadFromHost(owner);
            if (runtime !== owner) return;
            if (runtime.state.background.kind === 'legacy') {
              const migrated = await migrateLegacyBackground(runtime.state);
              if (migrated !== null) {
                runtime.state = migrated;
                runtime.apply(migrated, { persist: true });
              }
            }
            await refreshThemes();
            await refreshWallpapers();
            if (runtime && runtime.state.background.kind === 'image') {
              loadBackground(runtime.state).catch((error) => runtime.setError(error));
            }
          })
          .catch((error) => {
            if (!runtime || runtime !== owner) return;
            runtime.hostStatus = 'offline';
            runtime.setError(error);
            if (!runtime.bridge) runtime.notify();
          });
        return () => {
          disposed = true;
          if (runtime && runtime === owner) {
            runtime.bridge = null;
            runtime.hostStatus = 'offline';
            runtime.notify();
          }
          if (disposeMount) {
            try { Promise.resolve(disposeMount()).catch(() => {}); } catch { /* ignore */ }
            disposeMount = null;
          }
        };
      }, 'ui-beautify: remote bridge');
    }

    async function loadFromHost(owner) {
      if (!runtime || !runtime.bridge || (owner && runtime !== owner)) return;
      const result = await runtime.bridge.loadState();
      if (!runtime || (owner && runtime !== owner) || !result) return;
      runtime.stateRevision = typeof result.revision === 'number' ? result.revision : 0;
      if (runtime.userEdited) {
        runtime.scheduleSave();
        return;
      }
      if (!result.state) return;
      const next = await migrateState(result.state);
      runtime.state = next.state;
      runtime.apply(next.state, { persist: false, loadBackground: true });
      if (next.changed) runtime.scheduleSave();
    }

    async function migrateState(raw) {
      if (!isPlainObject(raw)) return { state: clone(DEFAULT_STATE), changed: true };
      if (isPlainObject(raw.appearance)) {
        return { state: sanitizeState(raw.appearance), changed: true };
      }
      if (raw.schemaVersion === STATE_VERSION || isPlainObject(raw.colors) || isPlainObject(raw.components)) {
        const state = sanitizeState(raw);
        let changed = false;
        if (state.background.kind === 'legacy' && state.background.url.startsWith('data:image/')) {
          const migrated = await migrateLegacyBackground(state);
          if (migrated !== null) return { state: migrated, changed: true };
          changed = false;
        }
        return { state, changed };
      }
      const preset = typeof raw.preset === 'string' ? raw.preset : '';
      const bg = typeof raw.bg === 'string' ? raw.bg : '';
      const state = stateFromLegacy(preset, bg);
      let next = state;
      if (state.background.kind === 'legacy') {
        const migrated = await migrateLegacyBackground(state);
        if (migrated !== null) next = migrated;
      }
      return { state: next, changed: true };
    }

    async function migrateLegacyBackground(state) {
      if (!runtime.bridge || state.background.kind !== 'legacy') return null;
      const url = state.background.url;
      const match = /^data:(image\/[a-z0-9.+-]+);base64,(.+)$/i.exec(url);
      if (!match) return null;
      try {
        const saved = await runtime.bridge.saveWallpaper(match[2], match[1]);
        const next = clone(state);
        next.background = {
          kind: 'image',
          wallpaperId: saved.id,
          url: '',
          fit: state.background.fit,
          position: state.background.position,
          opacity: state.background.opacity,
          blur: state.background.blur,
          scrim: state.background.scrim
        };
        return next;
      } catch (error) {
        runtime.setError(error);
        return null;
      }
    }

    function scheduleSave() {
      if (!runtime) return;
      if (runtime.saveTimer !== null) window.clearTimeout(runtime.saveTimer);
      runtime.saveTimer = window.setTimeout(() => {
        runtime.saveTimer = null;
        saveNow().catch((error) => runtime.setError(error));
      }, SAVE_DEBOUNCE_MS);
    }

    async function saveNow() {
      if (!runtime) return;
      saveCache();
      if (!runtime.bridge) {
        runtime.hostStatus = 'offline';
        runtime.notify();
        return;
      }
      if (runtime.state.background.kind === 'legacy') {
        const migrated = await migrateLegacyBackground(runtime.state);
        if (migrated === null) {
          runtime.setNotice('error', '旧背景图暂时无法迁移，已保留在浏览器缓存。');
          return;
        }
        runtime.state = migrated;
        runtime.apply(migrated, { persist: false });
        saveCache();
      }
      runtime.saveStatus = 'saving';
      runtime.notify();
      try {
        const result = await runtime.bridge.saveState(runtime.state, runtime.stateRevision);
        if (!runtime) return;
        if (result && result.conflict) {
          runtime.stateRevision = typeof result.revision === 'number' ? result.revision : runtime.stateRevision;
          runtime.saveStatus = 'saved';
          if (result.state) {
            const next = await migrateState(result.state);
            runtime.state = next.state;
            runtime.apply(next.state, { persist: false, loadBackground: true });
            saveCache();
          }
          runtime.notify();
          return;
        }
        runtime.stateRevision = result && typeof result.revision === 'number' ? result.revision : runtime.stateRevision + 1;
        runtime.saveStatus = 'saved';
        runtime.hostStatus = 'connected';
        runtime.notify();
      } catch (error) {
        runtime.saveStatus = 'error';
        runtime.setError(error);
      }
    }

    async function refreshThemes() {
      if (!runtime) return;
      if (!runtime.bridge) {
        const local = runtime.themes.filter((theme) => theme.source === 'user');
        runtime.themes = FALLBACK_THEMES.slice().concat(local);
        runtime.notify();
        return;
      }
      try {
        const result = await runtime.bridge.listThemes();
        if (!runtime) return;
        const themes = result && Array.isArray(result.themes) ? result.themes : [];
        runtime.themes = themes.length > 0 ? themes : FALLBACK_THEMES.slice();
        runtime.themeWarnings = result && Array.isArray(result.warnings) ? result.warnings : [];
        runtime.notify();
      } catch (error) {
        runtime.themes = FALLBACK_THEMES.slice();
        runtime.setError(error);
      }
    }

    async function refreshWallpapers() {
      if (!runtime) return;
      if (!runtime.bridge) {
        runtime.wallpapers = [];
        runtime.notify();
        return;
      }
      try {
        const result = await runtime.bridge.listWallpapers();
        if (!runtime) return;
        runtime.wallpapers = result && Array.isArray(result.wallpapers) ? result.wallpapers : [];
        runtime.wallpaperWarnings = result && Array.isArray(result.warnings) ? result.warnings : [];
        runtime.notify();
      } catch (error) {
        runtime.wallpapers = [];
        runtime.setError(error);
      }
    }

    function readFileAsDataUrl(file) {
      return new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.onerror = () => reject(new Error('cannot read image file'));
        reader.onload = () => resolve(String(reader.result || ''));
        reader.readAsDataURL(file);
      });
    }

    function fetchAsDataUrl(url) {
      return fetch(url, { mode: 'cors' })
        .then((response) => {
          if (!response.ok) throw new Error('HTTP ' + response.status);
          return response.blob();
        })
        .then((blob) => new Promise((resolve, reject) => {
          const reader = new FileReader();
          reader.onerror = () => reject(new Error('cannot read remote image'));
          reader.onload = () => resolve(String(reader.result || ''));
          reader.readAsDataURL(blob);
        }));
    }

    function dataUrlMime(dataUrl) {
      const match = /^data:([^;]+);base64,/.exec(dataUrl || '');
      return match ? match[1] : 'image/png';
    }

    function dataUrlBase64(dataUrl) {
      const comma = (dataUrl || '').indexOf(',');
      return comma < 0 ? '' : dataUrl.slice(comma + 1);
    }

    function downscaleWallpaper(dataUrl, mime) {
      return new Promise((resolve, reject) => {
        const image = new Image();
        image.onerror = () => reject(new Error('cannot decode image'));
        image.onload = () => {
          try {
            const width = image.naturalWidth || image.width;
            const height = image.naturalHeight || image.height;
            const scale = Math.min(1, MAX_EDGE / Math.max(width, height));
            if (scale === 1 && (mime === 'image/gif' || dataUrl.length <= 12 * 1024 * 1024)) {
              resolve(dataUrl);
              return;
            }
            const canvas = document.createElement('canvas');
            canvas.width = Math.max(1, Math.round(width * scale));
            canvas.height = Math.max(1, Math.round(height * scale));
            const context = canvas.getContext('2d');
            if (context === null) throw new Error('canvas 2d context unavailable');
            context.drawImage(image, 0, 0, canvas.width, canvas.height);
            let encoded = canvas.toDataURL('image/webp', 0.9);
            if (encoded.length > 12 * 1024 * 1024) encoded = canvas.toDataURL('image/jpeg', 0.85);
            if (encoded.length > 16 * 1024 * 1024) throw new Error('image is too large after compression');
            resolve(encoded);
          } catch (error) {
            reject(error);
          }
        };
        image.src = dataUrl;
      });
    }

    function downloadText(filename, text) {
      const blob = new Blob([text], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const anchor = document.createElement('a');
      anchor.href = url;
      anchor.download = filename;
      anchor.style.display = 'none';
      document.body.appendChild(anchor);
      anchor.click();
      anchor.remove();
      window.setTimeout(() => URL.revokeObjectURL(url), 1500);
    }

    function commit(mutator) {
      if (!runtime) return false;
      const next = clone(runtime.state);
      mutator(next);
      return runtime.apply(sanitizeState(next), { persist: true });
    }

    function applyPreset(id) {
      if (!runtime) return;
      const theme = runtime.themes.find((item) => item.id === id) || runtime.themes.find((item) => item.slug === id) || FALLBACK_THEMES[0];
      let next = applyThemeToState(runtime.state, theme);
      next.presetId = theme.id;
      if (next.background.kind !== 'none') next = ensureSurfacesForWallpaper(next);
      runtime.apply(next, { persist: true });
    }

    function setColor(role, value) {
      const normalized = value === '' ? '' : normalizeColorValue(value);
      if (value !== '' && normalized === '') return;
      commit((next) => {
        next.colors[role] = normalized;
        next.presetId = 'custom';
      });
    }

    function setComponent(id, key, value) {
      commit((next) => {
        if (!next.components[id]) next.components[id] = { opacity: 1, blur: 0 };
        if (key === 'opacity') next.components[id].opacity = clamp(value, 0, 1);
        if (key === 'blur') next.components[id].blur = clamp(value, 0, 20);
        next.presetId = 'custom';
      });
    }

    function setAllOpacity(value) {
      const opacity = clamp(value, 0, 1);
      const next = withAllOpacity(runtime.state, opacity);
      next.presetId = 'custom';
      runtime.apply(next, { persist: true });
    }

    function setBackgroundField(field, value) {
      commit((next) => {
        if (field === 'opacity') next.background.opacity = clamp(value, 0, 1);
        else if (field === 'blur') next.background.blur = clamp(value, 0, 40);
        else if (field === 'scrim') next.background.scrim = clamp(value, 0, 1);
        else if (field === 'fit') next.background.fit = value === 'contain' ? 'contain' : 'cover';
        else if (field === 'position') next.background.position = value === 'top' || value === 'bottom' ? value : 'center';
      });
    }

    function applyWallpaper(id) {
      if (!runtime) return;
      const next = clone(runtime.state);
      next.background.kind = 'image';
      next.background.wallpaperId = id;
      next.background.url = '';
      runtime.apply(ensureSurfacesForWallpaper(next), { persist: true });
    }

    function removeWallpaper() {
      setCurrentBgUrl('');
      commit((next) => {
        next.background.kind = 'none';
        next.background.wallpaperId = '';
        next.background.url = '';
      });
    }

    async function uploadWallpaper(file) {
      if (!runtime || !file) return;
      if (!/^image\//.test(file.type) || file.type === 'image/svg+xml') {
        runtime.setNotice('error', '请选择 PNG / JPEG / WebP / GIF 图片。');
        return;
      }
      if (file.size > MAX_WALLPAPER_BYTES) {
        runtime.setNotice('error', '图片超过 16 MiB 上限。');
        return;
      }
      runtime.setNotice('info', runtime.t('notice.uploading'));
      try {
        const original = await readFileAsDataUrl(file);
        const compressed = await downscaleWallpaper(original, file.type);
        const mime = dataUrlMime(compressed);
        const base64 = dataUrlBase64(compressed);
        if (runtime.bridge) {
          const saved = await runtime.bridge.saveWallpaper(base64, mime);
          await refreshWallpapers();
          applyWallpaper(saved.id);
        } else {
          commit((next) => {
            next.background.kind = 'legacy';
            next.background.url = compressed;
            next.background.wallpaperId = '';
          });
          runtime.setNotice('info', runtime.t('notice.savedLocal'));
        }
        runtime.setNotice('ok', runtime.t('notice.uploaded'));
      } catch (error) {
        runtime.setError(error);
      }
    }

    async function loadUrlWallpaper(url) {
      if (!runtime || typeof url !== 'string' || !/^https?:\/\//i.test(url)) {
        runtime.setNotice('error', '请输入 http(s) 图片地址。');
        return;
      }
      runtime.setNotice('info', runtime.t('notice.uploading'));
      try {
        const original = await fetchAsDataUrl(url);
        const compressed = await downscaleWallpaper(original, dataUrlMime(original));
        const mime = dataUrlMime(compressed);
        const base64 = dataUrlBase64(compressed);
        if (runtime.bridge) {
          const saved = await runtime.bridge.saveWallpaper(base64, mime);
          await refreshWallpapers();
          applyWallpaper(saved.id);
        } else {
          commit((next) => {
            next.background.kind = 'url';
            next.background.url = url;
            next.background.wallpaperId = '';
          });
        }
        runtime.setNotice('ok', runtime.t('notice.uploaded'));
      } catch (error) {
        commit((next) => {
          next.background.kind = 'url';
          next.background.url = url;
          next.background.wallpaperId = '';
        });
        runtime.setNotice('error', '图片下载失败，已改为直接引用原地址。');
      }
    }

    async function saveCustomTheme(name) {
      if (!runtime) return null;
      const theme = stateToTheme(runtime.state, name);
      theme.id = 'custom-' + Date.now();
      theme.slug = theme.id;
      try {
        if (runtime.bridge) {
          const saved = await runtime.bridge.saveTheme(theme);
          await refreshThemes();
          const id = saved && saved.id ? saved.id : 'user:' + theme.id;
          runtime.apply({ ...runtime.state, presetId: id }, { persist: true });
          return id;
        }
        theme.id = 'user:' + theme.id;
        theme.source = 'user';
        runtime.themes = runtime.themes.concat([theme]);
        runtime.apply({ ...runtime.state, presetId: theme.id }, { persist: true });
        return theme.id;
      } catch (error) {
        runtime.setError(error);
        return null;
      }
    }

    async function deleteWallpaper(id) {
      if (!runtime) return;
      try {
        if (runtime.bridge && id.indexOf('user:') === 0) await runtime.bridge.deleteWallpaper(id);
        if (runtime.state.background.wallpaperId === id) removeWallpaper();
        await refreshWallpapers();
      } catch (error) {
        runtime.setError(error);
      }
    }

    async function deleteUserTheme(id) {
      if (!runtime) return;
      try {
        if (runtime.bridge && id.indexOf('user:') === 0) await runtime.bridge.deleteTheme(id);
        if (runtime.bridge) await refreshThemes();
        else runtime.themes = runtime.themes.filter((theme) => theme.id !== id);
        if (runtime.state.presetId === id) {
          runtime.apply({ ...runtime.state, presetId: 'custom' }, { persist: true });
        } else {
          runtime.notify();
        }
      } catch (error) {
        runtime.setError(error);
      }
    }

    async function importTheme(raw) {
      if (!runtime) return false;
      try {
        const theme = sanitizeTheme(raw, '导入的主题');
        if (theme.id === 'custom' || theme.id === 'builtin') {
          theme.id = 'imported-' + Date.now();
          theme.slug = theme.id;
        }
        if (runtime.bridge) {
          const saved = await runtime.bridge.saveTheme(theme);
          await refreshThemes();
          const applied = saved && saved.theme ? saved.theme : theme;
          runtime.apply(applyThemeToState(runtime.state, applied), { persist: true });
        } else {
          theme.id = 'user:' + theme.id;
          theme.source = 'user';
          runtime.themes = runtime.themes.concat([theme]);
          runtime.apply(applyThemeToState(runtime.state, theme), { persist: true });
        }
        runtime.setNotice('ok', runtime.t('notice.imported'));
        return true;
      } catch (error) {
        runtime.setNotice('error', runtime.t('notice.invalidTheme') + (error && error.message ? error.message : String(error)));
        return false;
      }
    }

    function exportTheme() {
      if (!runtime) return;
      const theme = stateToTheme(runtime.state, '我的外观');
      downloadText('dsh-ui-beautify-theme.json', JSON.stringify(theme, null, 2));
      runtime.setNotice('ok', runtime.t('notice.exported'));
    }

    function resetAll() {
      if (!runtime) return;
      if (typeof window.confirm === 'function' && !window.confirm(runtime.t('reset.confirm'))) return;
      const next = clone(DEFAULT_STATE);
      setCurrentBgUrl('');
      runtime.apply(next, { persist: true });
      runtime.setNotice('ok', '已恢复默认外观。');
    }

    function fixContrastNow() {
      if (!runtime) return;
      runtime.apply(fixTextContrast(runtime.state), { persist: true });
    }

    async function refreshAll() {
      await refreshThemes();
      await refreshWallpapers();
    }

    async function getWallpaperUrl(id) {
      if (!runtime || !id) return '';
      if (runtime.wallpaperUrls[id]) return runtime.wallpaperUrls[id];
      try {
        const url = await obtainWallpaperUrl(id);
        runtime.notify();
        return url;
      } catch {
        return '';
      }
    }

    const h = React.createElement;

    function useRuntime() {
      const [, force] = React.useState(0);
      React.useEffect(() => {
        return runtime.subscribe(() => force((value) => value + 1));
      }, []);
      return runtime;
    }

    function SectionIcon(props) {
      const size = props && typeof props.size === 'number' ? props.size : 16;
      return h('svg', { width: size, height: size, viewBox: '0 0 24 24', fill: 'none', 'aria-hidden': 'true' },
        h('path', { d: 'M12 3a9 9 0 1 0 0 18c1.2 0 2-.8 2-1.8 0-.8-.5-1.3-1.1-1.8-.5-.4-.9-.8-.9-1.4 0-1 .8-1.7 1.8-1.7H16a5 5 0 0 0 5-5c0-3.5-4-7.3-9-7.3Z', stroke: 'currentColor', strokeWidth: '1.5', strokeLinejoin: 'round' }),
        h('circle', { cx: '7.5', cy: '10.5', r: '1.1', fill: 'currentColor' }),
        h('circle', { cx: '10.5', cy: '7', r: '1.1', fill: 'currentColor' }),
        h('circle', { cx: '15', cy: '7.5', r: '1.1', fill: 'currentColor' })
      );
    }

    function Btn(props) {
      let className = 'ub-btn';
      if (props.primary) className += ' primary';
      if (props.danger) className += ' danger';
      return h('button', {
        type: 'button',
        className,
        onClick: props.onClick,
        disabled: props.disabled,
        title: props.title
      }, props.children);
    }

    function Row(props) {
      return h('div', { className: 'ub-row' },
        h('div', { className: 'ub-row-label' },
          h('span', { className: 'ub-row-name' }, props.label),
          props.desc ? h('span', { className: 'ub-row-desc' }, props.desc) : null
        ),
        h('div', { className: 'ub-row-control' }, props.children)
      );
    }

    function Slider(props) {
      const min = props.min === undefined ? 0 : props.min;
      const max = props.max === undefined ? 1 : props.max;
      const step = props.step === undefined ? 0.01 : props.step;
      const format = props.format || ((value) => String(Math.round(value * 100)) + '%');
      return h('div', { className: 'ub-row-control' },
        h('input', {
          className: 'ub-range',
          type: 'range',
          min,
          max,
          step,
          value: props.value,
          onChange: (event) => props.onChange(Number(event.target.value)),
          'aria-label': props.label
        }),
        h('span', { className: 'ub-value' }, format(props.value))
      );
    }

    function ColorRow(props) {
      const role = props.role;
      const current = runtime.state.colors[role];
      const currentParsed = parseColor(current);
      const colorValue = currentParsed === null ? '#ffffff' : hexFromColor(currentParsed);
      const [text, setText] = React.useState(current);
      React.useEffect(() => { setText(current); }, [current]);
      const commitText = () => {
        const value = text.trim();
        if (value === '') runtime.setColor(role, '');
        else if (isColorLike(value)) runtime.setColor(role, value);
        else setText(current);
      };
      return h('div', { className: 'ub-color-row' },
        h('span', { className: 'ub-color-label' }, runtime.t('role.' + role)),
        h('input', {
          className: 'ub-color-input',
          type: 'color',
          value: colorValue,
          onChange: (event) => runtime.setColor(role, event.target.value),
          'aria-label': runtime.t('role.' + role)
        }),
        h('input', {
          className: 'ub-input',
          type: 'text',
          value: text,
          placeholder: '默认',
          onChange: (event) => setText(event.target.value),
          onBlur: commitText,
          onKeyDown: (event) => { if (event.key === 'Enter') commitText(); },
          spellCheck: false
        }),
        h('button', {
          type: 'button',
          className: 'ub-icon-btn',
          title: runtime.t('common.reset'),
          onClick: () => { setText(''); runtime.setColor(role, ''); }
        }, '↺')
      );
    }

    function PresetCard(props) {
      const theme = props.theme;
      const selected = runtime.state.presetId === theme.id;
      const swatches = [theme.colors.accent, theme.colors.background, theme.colors.panel, theme.colors.text].map((color, index) => h('span', {
        key: index,
        className: 'ub-swatch',
        style: { background: color || ['var(--dsw-alias-brand-primary)', 'var(--dsw-alias-bg-base)', 'var(--dsw-alias-bg-layer-1)', 'var(--dsw-alias-label-primary)'][index] }
      }));
      return h('div', { className: 'ub-preset-wrap' },
        h('button', {
          type: 'button',
          className: 'ub-preset' + (selected ? ' selected' : ''),
          onClick: () => runtime.applyPreset(theme.id),
          title: theme.name
        },
          h('span', { className: 'ub-preset-name' }, theme.name),
          h('span', { className: 'ub-swatches' }, swatches),
          theme.source === 'user' ? h('span', { className: 'ub-row-desc' }, '我的主题') : null
        ),
        theme.source === 'user' ? h('button', {
          type: 'button',
          className: 'ub-preset-delete',
          title: runtime.t('common.delete'),
          onClick: (event) => { event.stopPropagation(); runtime.deleteUserTheme(theme.id); }
        }, '×') : null
      );
    }

    function Preview(props) {
      return h('div', { className: 'ub-preview' },
        h('div', { className: 'ub-preview-bar' },
          h('span', { className: 'ub-preview-dot' }),
          h('span', { className: 'ub-preview-dot' }),
          h('span', { className: 'ub-preview-dot' })
        ),
        h('div', { className: 'ub-preview-body' },
          h('div', { className: 'ub-preview-side' },
            h('span', { className: 'ub-preview-line' }),
            h('span', { className: 'ub-preview-line short' }),
            h('span', { className: 'ub-preview-line' }),
            h('span', { className: 'ub-preview-line short' })
          ),
          h('div', { className: 'ub-preview-main' },
            h('span', { className: 'ub-preview-line short' }),
            h('span', { className: 'ub-preview-bubble' }, '你好，这是消息气泡的预览。'),
            h('span', { className: 'ub-preview-accent' }, '强调按钮')
          )
        )
      );
    }

    function WallpaperCard(props) {
      const item = props.item;
      const [url, setUrl] = React.useState('');
      React.useEffect(() => {
        let alive = true;
        runtime.getWallpaperUrl(item.id).then((value) => { if (alive) setUrl(value); });
        return () => { alive = false; };
      }, [item.id]);
      const selected = runtime.state.background.wallpaperId === item.id;
      return h('div', {
        className: 'ub-wallpaper' + (selected ? ' selected' : ''),
        role: 'button',
        tabIndex: 0,
        onClick: () => runtime.applyWallpaper(item.id),
        onKeyDown: (event) => { if (event.key === 'Enter' || event.key === ' ') runtime.applyWallpaper(item.id); },
        title: item.name
      },
        url ? h('img', { className: 'ub-wallpaper-thumb', src: url, alt: item.name }) : h('div', { className: 'ub-wallpaper-thumb' }),
        h('div', { className: 'ub-wallpaper-meta' },
          h('span', { className: 'ub-wallpaper-name' }, item.name),
          item.source === 'user' ? h('button', {
            type: 'button',
            className: 'ub-icon-btn',
            title: runtime.t('common.delete'),
            onClick: (event) => { event.stopPropagation(); runtime.deleteWallpaper(item.id); }
          }, '×') : null
        )
      );
    }

    function TokenRow(props) {
      const name = props.name;
      const pair = runtime.state.tokens[name] || { light: '', dark: '' };
      const [light, setLight] = React.useState(pair.light);
      const [dark, setDark] = React.useState(pair.dark);
      React.useEffect(() => { setLight(pair.light); setDark(pair.dark); }, [pair.light, pair.dark]);
      const commitPair = () => {
        runtime.commit((next) => {
          const l = light.trim();
          const d = dark.trim();
          if (l !== '' && d !== '' && isColorLike(l) && isColorLike(d)) next.tokens[name] = { light: normalizeColor(l), dark: normalizeColor(d) };
          else delete next.tokens[name];
          next.presetId = 'custom';
        });
      };
      return h('div', { className: 'ub-token-row' },
        h('span', { className: 'ub-token-name' }, name),
        h('input', { className: 'ub-input', type: 'text', value: light, placeholder: 'light', onChange: (event) => setLight(event.target.value), onBlur: commitPair, spellCheck: false }),
        h('input', { className: 'ub-input', type: 'text', value: dark, placeholder: 'dark', onChange: (event) => setDark(event.target.value), onBlur: commitPair, spellCheck: false })
      );
    }

    function Panel() {
      useRuntime();
      const t = runtime.t;
      const state = runtime.state;
      const [tab, setTab] = React.useState('theme');
      const [search, setSearch] = React.useState('');
      const [paste, setPaste] = React.useState('');
      const [url, setUrl] = React.useState('');
      const uploadRef = React.useRef(null);
      const importRef = React.useRef(null);

      const statusText = runtime.hostStatus !== 'connected'
        ? t('status.offline')
        : runtime.saveStatus === 'saving'
          ? t('status.saving')
          : runtime.saveStatus === 'error'
            ? t('status.error')
            : t('status.saved');
      const dotClass = runtime.hostStatus !== 'connected' ? 'offline' : runtime.saveStatus === 'error' ? 'error' : '';

      const tabs = [
        ['theme', t('tabs.theme')],
        ['components', t('tabs.components')],
        ['wallpaper', t('tabs.wallpaper')],
        ['advanced', t('tabs.advanced')]
      ];

      function chooseImportFile(event) {
        const file = event.target.files && event.target.files[0];
        if (file) {
          const reader = new FileReader();
          reader.onload = () => {
            try { runtime.importTheme(JSON.parse(String(reader.result || ''))); }
            catch (error) { runtime.setNotice('error', t('notice.invalidTheme') + (error && error.message ? error.message : String(error))); }
          };
          reader.readAsText(file);
        }
        event.target.value = '';
      }

      function chooseUploadFile(event) {
        const file = event.target.files && event.target.files[0];
        if (file) runtime.uploadWallpaper(file);
        event.target.value = '';
      }

      function saveThemePrompt() {
        const name = window.prompt('主题名称 / Theme name', '我的外观');
        if (name !== null && name.trim() !== '') runtime.saveCustomTheme(name.trim());
      }

      function applyPaste() {
        try {
          runtime.importTheme(JSON.parse(paste));
          setPaste('');
        } catch (error) {
          runtime.setNotice('error', t('notice.invalidTheme') + (error && error.message ? error.message : String(error)));
        }
      }

      const presetCards = runtime.themes.map((theme) => h(PresetCard, { key: theme.id, theme }));
      const colorRows = ROLES.map((role) => h(ColorRow, { key: role.id, role: role.id }));
      const averageOpacity = COMPONENT_GROUPS.reduce((sum, group) => sum + (state.components[group.id] ? state.components[group.id].opacity : 1), 0) / COMPONENT_GROUPS.length;
      const componentRows = COMPONENT_GROUPS.map((group) => {
        const component = state.components[group.id] || { opacity: 1, blur: 0 };
        return h(Row, { key: group.id, label: t(group.label) },
          h(Slider, {
            label: t(group.label),
            value: component.opacity,
            min: 0,
            max: 1,
            step: 0.01,
            onChange: (value) => runtime.setComponent(group.id, 'opacity', value)
          }),
          group.blur ? h(Slider, {
            label: t('components.blur'),
            value: component.blur,
            min: 0,
            max: 20,
            step: 1,
            format: (value) => String(Math.round(value)) + 'px',
            onChange: (value) => runtime.setComponent(group.id, 'blur', value)
          }) : null
        );
      });

      const builtinWallpapers = runtime.wallpapers.filter((item) => item.source === 'builtin');
      const userWallpapers = runtime.wallpapers.filter((item) => item.source === 'user');
      const wallpaperCards = (items) => items.map((item) => h(WallpaperCard, { key: item.id, item }));
      const hasWallpaper = runtime.currentBgUrl !== '';
      const hasWallpaperState = state.background.kind !== 'none';

      const tokenMatches = TOKEN_CATALOGUE.filter((token) => {
        const query = search.trim().toLowerCase();
        if (query === '') return true;
        return token.name.toLowerCase().indexOf(query) >= 0 || token.label.toLowerCase().indexOf(query) >= 0;
      });

      let content = null;
      if (tab === 'theme') {
        content = h('div', { className: 'ub-panel' },
          h('section', { className: 'ub-section' },
            h('h3', { className: 'ub-section-title' }, t('presets')),
            h('p', { className: 'ub-hint' }, t('presets.hint')),
            h('div', { className: 'ub-presets' }, presetCards)
          ),
          h('section', { className: 'ub-section' },
            h('h3', { className: 'ub-section-title' }, t('colors')),
            h('p', { className: 'ub-hint' }, t('colors.hint')),
            h('div', { className: 'ub-color-list' }, colorRows)
          ),
          h('section', { className: 'ub-section' },
            h('div', { className: 'ub-actions' },
              h(Btn, { onClick: saveThemePrompt }, '保存为我的主题'),
              h(Btn, { onClick: runtime.exportTheme }, t('advanced.export')),
              h(Btn, { onClick: () => importRef.current && importRef.current.click() }, t('advanced.import'))
            )
          ),
          h(Preview)
        );
      } else if (tab === 'components') {
        content = h('div', { className: 'ub-panel' },
          h('section', { className: 'ub-section' },
            h('h3', { className: 'ub-section-title' }, t('components.title')),
            h('p', { className: 'ub-hint' }, t('components.hint')),
            h(Row, { label: t('components.master') },
              h(Slider, {
                label: t('components.master'),
                value: averageOpacity,
                min: 0,
                max: 1,
                step: 0.01,
                onChange: runtime.setAllOpacity
              })
            ),
            componentRows,
            h(Row, { label: t('components.sidebarOpaque') },
              h('input', {
                type: 'checkbox',
                checked: state.components.sidebar.opacity >= 0.999,
                onChange: (event) => runtime.setComponent('sidebar', 'opacity', event.target.checked ? 1 : 0.9)
              })
            )
          )
        );
      } else if (tab === 'wallpaper') {
        content = h('div', { className: 'ub-panel' },
          h('section', { className: 'ub-section' },
            h('h3', { className: 'ub-section-title' }, t('background.current')),
            hasWallpaper ? h('img', { className: 'ub-wallpaper-thumb', src: runtime.currentBgUrl, alt: '' }) : h('div', { className: 'ub-empty' }, t('background.empty')),
            h('div', { className: 'ub-actions', style: { marginTop: '10px' } },
              h(Btn, { primary: true, onClick: () => uploadRef.current && uploadRef.current.click() }, t('background.upload')),
              h('input', { type: 'file', accept: 'image/png,image/jpeg,image/webp,image/gif', ref: uploadRef, style: { display: 'none' }, onChange: chooseUploadFile }),
              hasWallpaperState ? h(Btn, { danger: true, onClick: runtime.removeWallpaper }, t('background.remove')) : null
            )
          ),
          h('section', { className: 'ub-section' },
            h('div', { className: 'ub-actions' },
              h('input', { className: 'ub-input', style: { flex: '1 1 220px' }, type: 'text', value: url, placeholder: t('background.url'), onChange: (event) => setUrl(event.target.value) }),
              h(Btn, { onClick: () => runtime.loadUrlWallpaper(url) }, t('background.load'))
            )
          ),
          h('section', { className: 'ub-section' },
            h('h3', { className: 'ub-section-title' }, t('background.builtin')),
            builtinWallpapers.length ? h('div', { className: 'ub-wallpapers' }, wallpaperCards(builtinWallpapers)) : h('div', { className: 'ub-empty' }, t('empty')),
            h('h3', { className: 'ub-section-title', style: { marginTop: '18px' } }, t('background.mine')),
            userWallpapers.length ? h('div', { className: 'ub-wallpapers' }, wallpaperCards(userWallpapers)) : h('div', { className: 'ub-empty' }, t('empty'))
          ),
          h('section', { className: 'ub-section' },
            h(Row, { label: t('background.fit') },
              h('select', {
                className: 'ub-input',
                value: state.background.fit,
                onChange: (event) => runtime.setBackgroundField('fit', event.target.value)
              },
                h('option', { value: 'cover' }, t('background.cover')),
                h('option', { value: 'contain' }, t('background.contain'))
              )
            ),
            h(Row, { label: t('background.position') },
              h('select', {
                className: 'ub-input',
                value: state.background.position,
                onChange: (event) => runtime.setBackgroundField('position', event.target.value)
              },
                h('option', { value: 'center' }, t('background.center')),
                h('option', { value: 'top' }, t('background.top')),
                h('option', { value: 'bottom' }, t('background.bottom'))
              )
            ),
            h(Row, { label: t('background.opacity') },
              h(Slider, { label: t('background.opacity'), value: state.background.opacity, min: 0, max: 1, step: 0.01, onChange: (value) => runtime.setBackgroundField('opacity', value) })
            ),
            h(Row, { label: t('background.blur') },
              h(Slider, { label: t('background.blur'), value: state.background.blur, min: 0, max: 40, step: 1, format: (value) => String(Math.round(value)) + 'px', onChange: (value) => runtime.setBackgroundField('blur', value) })
            ),
            h(Row, { label: t('background.scrim') },
              h(Slider, { label: t('background.scrim'), value: state.background.scrim, min: 0, max: 1, step: 0.01, onChange: (value) => runtime.setBackgroundField('scrim', value) })
            )
          )
        );
      } else {
        content = h('div', { className: 'ub-panel' },
          h('section', { className: 'ub-section' },
            h('h3', { className: 'ub-section-title' }, t('advanced.tokens')),
            h('p', { className: 'ub-hint' }, t('advanced.tokens.hint')),
            h('div', { className: 'ub-token-tools' },
              h('input', { className: 'ub-input', type: 'text', value: search, placeholder: t('advanced.search'), onChange: (event) => setSearch(event.target.value) })
            ),
            h('div', { className: 'ub-token-list' }, tokenMatches.map((token) => h(TokenRow, { key: token.name, name: token.name })))
          ),
          h('section', { className: 'ub-section' },
            h('h3', { className: 'ub-section-title' }, t('advanced.css')),
            h('p', { className: 'ub-hint' }, t('advanced.css.hint')),
            h('textarea', {
              className: 'ub-code',
              value: state.customCss,
              onChange: (event) => runtime.commit((next) => { next.customCss = event.target.value.slice(0, 64 * 1024); next.presetId = 'custom'; }),
              spellCheck: false
            })
          ),
          h('section', { className: 'ub-section' },
            h('h3', { className: 'ub-section-title' }, t('advanced.diagnostics')),
            h('div', { className: 'ub-diagnostics' },
              h('strong', null, t('diagnostics.host')), h('span', null, runtime.hostStatus === 'connected' ? t('status.connected') : t('status.offline')),
              h('strong', null, t('diagnostics.themes')), h('span', null, String(runtime.themes.length)),
              h('strong', null, t('diagnostics.wallpapers')), h('span', null, String(runtime.wallpapers.length)),
              h('strong', null, t('diagnostics.state')), h('span', null, String(Math.round(stateBytes(state) / 1024)) + ' KiB'),
              h('strong', null, t('diagnostics.version')), h('span', null, VERSION),
              h('strong', null, t('diagnostics.warnings')), h('span', null, (runtime.themeWarnings || []).concat(runtime.wallpaperWarnings || []).join('; ') || t('empty')),
              h('strong', null, t('diagnostics.lastError')), h('span', null, runtime.lastError || t('empty'))
            )
          ),
          h('section', { className: 'ub-section' },
            h('div', { className: 'ub-actions' },
              h(Btn, { onClick: runtime.exportTheme }, t('advanced.export')),
              h(Btn, { onClick: () => importRef.current && importRef.current.click() }, t('advanced.import'))
            ),
            h('textarea', { className: 'ub-code', style: { marginTop: '10px' }, value: paste, placeholder: t('advanced.paste.placeholder'), onChange: (event) => setPaste(event.target.value), spellCheck: false }),
            h('div', { className: 'ub-actions', style: { marginTop: '8px' } },
              h(Btn, { onClick: applyPaste, disabled: paste.trim() === '' }, t('advanced.apply'))
            )
          )
        );
      }

      const notices = (runtime.notices || []).map((notice, index) => h('p', { key: index, className: 'ub-notice ' + (notice.kind === 'error' ? 'error' : notice.kind === 'ok' ? 'ok' : '') }, notice.text));
      const contrast = (runtime.contrast || []).length > 0
        ? h('div', { className: 'ub-notice' },
            h('span', null, t('notice.contrast') + ' '),
            h(Btn, { onClick: runtime.fixContrastNow }, t('contrast.fix'))
          )
        : null;

      return h('div', { 'data-ub-studio': '', className: 'ub-studio' },
        h('div', { className: 'ub-head' },
          h('div', null,
            h('h2', { className: 'ub-title' }, t('title')),
            h('p', { className: 'ub-subtitle' }, t('subtitle'))
          ),
          h('div', { className: 'ub-status' },
            h('span', { className: 'ub-dot ' + dotClass }),
            h('span', null, statusText),
            h(Btn, { onClick: runtime.refreshAll, title: '刷新' }, '↻')
          )
        ),
        h('input', { type: 'file', accept: 'application/json,.json', ref: importRef, style: { display: 'none' }, onChange: chooseImportFile }),
        h('div', { className: 'ub-tabs' }, tabs.map((entry) => h('button', {
          key: entry[0],
          type: 'button',
          className: 'ub-tab' + (tab === entry[0] ? ' active' : ''),
          onClick: () => setTab(entry[0])
        }, entry[1]))),
        content,
        notices,
        contrast,
        h('div', { className: 'ub-actions', style: { marginTop: '22px' } },
          h(Btn, { danger: true, onClick: runtime.resetAll }, t('reset'))
        )
      );
    }

    function createTranslator(ctx) {
      const fallback = (key) => I18N.zh[key] || I18N.en[key] || key;
      try {
        if (ctx.locale && typeof ctx.locale.bind === 'function') {
          const bound = ctx.locale.bind(NS);
          if (typeof bound === 'function') {
            return (key) => {
              const value = bound(key);
              return value === key ? fallback(key) : value;
            };
          }
        }
      } catch { /* locale is optional at runtime */ }
      return fallback;
    }

    function createRuntime(ctx, t) {
      const value = {
        ctx,
        t,
        state: clone(DEFAULT_STATE),
        stateRevision: 0,
        userEdited: false,
        bridge: null,
        hostStatus: 'offline',
        saveStatus: 'idle',
        themes: FALLBACK_THEMES.slice(),
        wallpapers: [],
        wallpaperUrls: {},
        currentBgUrl: '',
        tokenDisposer: null,
        lastTokensHash: '',
        saveTimer: null,
        listeners: new Set(),
        notices: [],
        lastError: '',
        contrast: [],
        themeWarnings: [],
        wallpaperWarnings: [],
        dom: null
      };
      value.notify = () => {
        for (const listener of value.listeners) {
          try { listener(); } catch { /* one broken listener must not stop the rest */ }
        }
      };
      value.subscribe = (listener) => {
        value.listeners.add(listener);
        return () => value.listeners.delete(listener);
      };
      value.setNotice = (kind, text) => {
        if (typeof text !== 'string' || text === '') return;
        value.notices = [{ kind, text }].concat(value.notices.filter((notice) => notice.text !== text)).slice(0, 4);
        value.notify();
      };
      value.setError = (error) => {
        const message = error && error.message ? error.message : String(error);
        value.lastError = message;
        value.setNotice('error', message);
      };
      value.saveStatus = 'idle';
      value.apply = safeApply;
      value.scheduleSave = scheduleSave;
      value.commit = commit;
      value.applyPreset = applyPreset;
      value.setColor = setColor;
      value.setComponent = setComponent;
      value.setAllOpacity = setAllOpacity;
      value.setBackgroundField = setBackgroundField;
      value.applyWallpaper = applyWallpaper;
      value.removeWallpaper = removeWallpaper;
      value.uploadWallpaper = uploadWallpaper;
      value.loadUrlWallpaper = loadUrlWallpaper;
      value.saveCustomTheme = saveCustomTheme;
      value.deleteUserTheme = deleteUserTheme;
      value.deleteWallpaper = deleteWallpaper;
      value.importTheme = importTheme;
      value.exportTheme = exportTheme;
      value.resetAll = resetAll;
      value.fixContrastNow = fixContrastNow;
      value.refreshAll = refreshAll;
      value.getWallpaperUrl = getWallpaperUrl;
      return value;
    }

    function apply(ctx) {
      const theme = ctx.theme;
      const slots = ctx.slots;
      if (!theme || !slots || typeof slots.register !== 'function') return;

      if (ctx.locale && typeof ctx.locale.register === 'function') {
        ctx.effect(() => ctx.locale.register(NS, { zh: I18N.zh, en: I18N.en }), 'ui-beautify: locale');
      }
      const t = createTranslator(ctx);
      runtime = createRuntime(ctx, t);
      const owned = runtime;
      ensureDom();

      runtime.state = restoreCache();
      runtime.apply(runtime.state, { persist: false, loadBackground: true });

      ctx.effect(() => () => {
        if (runtime !== owned) return;
        if (owned.saveTimer !== null) {
          window.clearTimeout(owned.saveTimer);
          owned.saveTimer = null;
        }
        if (owned.tokenDisposer) {
          try { owned.tokenDisposer(); } catch { /* already disposed */ }
          owned.tokenDisposer = null;
        }
        owned.listeners.clear();
        disposeDom();
        runtime = null;
      }, 'ui-beautify: dispose');

      ctx.inject(['remote'], (scope) => installRemote(scope));

      ctx.effect(() => slots.inject('settings.section', () => slots.register({
        name: 'settings.section',
        id: 'ui-beautify',
        order: 6,
        label: t('panel'),
        locale: NS
      }, Panel)), 'ui-beautify: settings section');

      ctx.effect(() => {
        try {
          return slots.inject('settings.section.icon', () => slots.register({
            name: 'settings.section.icon',
            id: 'ui-beautify',
            order: 6
          }, SectionIcon));
        } catch {
          return undefined;
        }
      }, 'ui-beautify: settings icon');
    }

    const inject = ['theme', 'slots', 'locale'];


    exports.apply = apply;
    exports.inject = inject;
    exports.__internals = {
      VERSION,
      THEMES: FALLBACK_THEMES,
      DEFAULT_STATE,
      ROLES,
      COMPONENT_GROUPS,
      TOKEN_CATALOGUE,
      sanitizeState,
      sanitizeTheme,
      sanitizeImportedCss,
      normalizeColor,
      parseColor,
      contrastRatio,
      buildTokens,
      exportTheme,
      CONTRIBUTION
    };
    return module.exports;
  }
});
