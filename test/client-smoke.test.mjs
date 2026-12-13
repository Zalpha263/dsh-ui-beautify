// dsh-ui-beautify v5 — client bundle smoke tests (zero dependency, node:test)
//
// The client bundle is a hand-written __ModuleLoader__ factory. These tests load
// it into a tiny DOM/React stub and exercise the pure model plus the apply/dispose
// lifecycle without booting a real DSH host.

import test from 'node:test'
import assert from 'node:assert/strict'
import fs from 'node:fs/promises'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const here = path.dirname(fileURLToPath(import.meta.url))
const source = await fs.readFile(path.join(here, '..', 'lib', 'client.js'), 'utf8')

function makeElement(tag) {
  const element = {
    tagName: tag,
    nodeType: 1,
    children: [],
    attributes: {},
    dataset: {},
    style: {
      values: {},
      setProperty(name, value) { this.values[name] = String(value) },
      removeProperty(name) { delete this.values[name] }
    },
    textContent: '',
    className: '',
    parentNode: null,
    appendChild(child) {
      child.parentNode = this
      this.children.push(child)
      return child
    },
    prepend(child) {
      child.parentNode = this
      this.children.unshift(child)
      return child
    },
    removeChild(child) {
      const index = this.children.indexOf(child)
      if (index >= 0) this.children.splice(index, 1)
      if (child.parentNode === this) child.parentNode = null
    },
    remove() {
      if (this.parentNode) this.parentNode.removeChild(this)
    },
    setAttribute(name, value) { this.attributes[name] = String(value) },
    removeAttribute(name) { delete this.attributes[name] },
    getAttribute(name) { return this.attributes[name] },
    querySelector() { return null }
  }
  return element
}

function makeDocument() {
  const document = {
    head: makeElement('head'),
    body: makeElement('body'),
    _elements: new Map(),
    createElement(tag) { return makeElement(tag) },
    querySelector(selector) {
      for (const element of document.head.children) {
        if (selector.includes('data-plugin-css') && selector.includes(element.attributes['data-plugin-css'] || '__none__')) return element
      }
      return null
    },
    getElementById(id) {
      const element = document._elements.get(id)
      return element && element.parentNode ? element : null
    }
  }
  document.body.prepend = function (child) {
    if (child.id) document._elements.set(child.id, child)
    return elementPrepend(this, child)
  }
  return document
}

function elementPrepend(parent, child) {
  child.parentNode = parent
  parent.children.unshift(child)
  return child
}

function makeWindow() {
  const data = new Map()
  return {
    localStorage: {
      getItem(key) { return data.has(key) ? data.get(key) : null },
      setItem(key, value) { data.set(key, String(value)) },
      removeItem(key) { data.delete(key) }
    },
    setTimeout: globalThis.setTimeout.bind(globalThis),
    clearTimeout: globalThis.clearTimeout.bind(globalThis),
    confirm: () => true,
    prompt: () => '测试主题'
  }
}

const React = {
  createElement(type, props) { return { type, props, children: Array.prototype.slice.call(arguments, 2) } },
  useState(value) { return [value, () => {}] },
  useEffect() { return undefined },
  useRef(value) { return { current: value } }
}

function loadBundle() {
  const document = makeDocument()
  const window = makeWindow()
  let entry = null
  window.__ModuleLoader__ = { load(value) { entry = value } }
  const run = new Function('window', 'document', source)
  run(window, document)
  assert.ok(entry, 'bundle must register an entry')
  const exports = entry.factory((name) => {
    if (name === 'react') return React
    throw new Error('unexpected require: ' + name)
  })
  return { entry, exports, document, window }
}

function makeCtx(record) {
  const effects = []
  return {
    effects,
    theme: {
      overrideTokens(sourceName, tokens) {
        record.tokens.push({ sourceName, tokens })
        return () => { record.tokenDisposed += 1 }
      }
    },
    slots: {
      register(definition, component) {
        record.sections.push({ definition, component })
        return () => {}
      },
      inject(name, callback) {
        const disposal = callback()
        return typeof disposal === 'function' ? disposal : () => {}
      }
    },
    locale: {
      register() { return () => {} },
      bind() { return (key) => key }
    },
    effect(callback) {
      const disposal = callback()
      effects.push(disposal)
      return disposal
    },
    inject() { return () => {} },
    get() { return undefined }
  }
}

test('bundle registers id, inject and internals', () => {
  const { entry, exports } = loadBundle()
  assert.equal(entry.id, 'dsh-ui-beautify')
  assert.deepEqual(exports.inject, ['theme', 'slots', 'locale'])
  assert.equal(typeof exports.apply, 'function')
  assert.equal(exports.__internals.THEMES.length, 8)
  assert.equal(exports.__internals.CONTRIBUTION.descriptors.length, 10)
})

test('CONTRIBUTION parameter names match the Host contract', () => {
  const { exports } = loadBundle()
  const byMethod = Object.fromEntries(exports.__internals.CONTRIBUTION.descriptors.map((item) => [item.method, item]))
  assert.deepEqual(byMethod.loadState.parameters.map((p) => p.name), [])
  assert.deepEqual(byMethod.saveState.parameters.map((p) => p.name), ['state', 'expectedRevision'])
  assert.deepEqual(byMethod.listThemes.parameters.map((p) => p.name), [])
  assert.deepEqual(byMethod.readTheme.parameters.map((p) => p.name), ['id'])
  assert.deepEqual(byMethod.saveTheme.parameters.map((p) => p.name), ['theme'])
  assert.deepEqual(byMethod.deleteTheme.parameters.map((p) => p.name), ['id'])
  assert.deepEqual(byMethod.listWallpapers.parameters.map((p) => p.name), [])
  assert.deepEqual(byMethod.readWallpaper.parameters.map((p) => p.name), ['id'])
  assert.deepEqual(byMethod.saveWallpaper.parameters.map((p) => p.name), ['base64', 'mime'])
  assert.deepEqual(byMethod.deleteWallpaper.parameters.map((p) => p.name), ['id'])
})

test('color parsing and contrast are stable', () => {
  const { exports } = loadBundle()
  const { normalizeColor, parseColor, contrastRatio } = exports.__internals
  assert.equal(normalizeColor('#abc'), '#aabbcc')
  assert.deepEqual(parseColor('#000'), { r: 0, g: 0, b: 0, a: 1 })
  assert.equal(contrastRatio('#000000', '#ffffff'), 21)
  assert.equal(normalizeColor('not-a-color'), '')
})

test('sanitizeState clamps and drops invalid values', () => {
  const { exports } = loadBundle()
  const state = exports.__internals.sanitizeState({
    presetId: 'builtin:ocean',
    colors: { accent: '#123456', background: 'nope', text: '#000' },
    components: { sidebar: { opacity: 4, blur: -2 }, message: { opacity: 0.5, blur: 30 } },
    background: { kind: 'image', wallpaperId: 'x', fit: 'contain', position: 'top', opacity: 2, blur: -1, scrim: 4 },
    tokens: { '--dsw-alias-bg-base': { light: '#fff', dark: '#000' }, 'bad': { light: '#fff', dark: '#000' } },
    customCss: 'x'.repeat(70000)
  })
  assert.equal(state.colors.accent, '#123456')
  assert.equal(state.colors.background, '')
  assert.equal(state.components.sidebar.opacity, 1)
  assert.equal(state.components.sidebar.blur, 0)
  assert.equal(state.components.message.opacity, 0.5)
  assert.equal(state.components.message.blur, 20)
  assert.equal(state.background.fit, 'contain')
  assert.equal(state.background.position, 'top')
  assert.equal(state.background.opacity, 1)
  assert.equal(state.background.blur, 0)
  assert.equal(state.background.scrim, 1)
  assert.ok(state.tokens['--dsw-alias-bg-base'])
  assert.equal(state.tokens['bad'], undefined)
  assert.equal(state.customCss.length, 64 * 1024)
})

test('buildTokens writes light/dark pairs for the six roles', () => {
  const { exports } = loadBundle()
  const { sanitizeState, buildTokens } = exports.__internals
  const state = sanitizeState({
    colors: { accent: '#2563eb', background: '#f4f7fc', panel: '#ffffff', input: '#ffffff', text: '#1e3a8a', border: '#dce3f0' },
    components: { sidebar: { opacity: 0.9 }, conversation: { opacity: 0.88 }, menu: { opacity: 0.92, blur: 8 } }
  })
  const tokens = buildTokens(state)
  assert.ok(tokens['--dsw-alias-brand-primary'])
  assert.equal(tokens['--dsw-alias-brand-primary'].light, '#2563eb')
  assert.equal(tokens['--dsw-alias-brand-primary'].dark, '#2563eb')
  assert.ok(tokens['--dsw-alias-bg-base'])
  assert.ok(tokens['--dsw-specific-sidebar-fill'])
  assert.match(tokens['--dsw-specific-sidebar-fill'].light, /^rgba\(/)
  for (const pair of Object.values(tokens)) {
    assert.equal(typeof pair.light, 'string')
    assert.equal(typeof pair.dark, 'string')
  }
})

test('apply mounts the settings section, token layer, style and background layer', () => {
  const { exports, document, window } = loadBundle()
  window.localStorage.setItem('dsh-ui-beautify:cache:v5', JSON.stringify({
    state: {
      schemaVersion: 2,
      presetId: 'builtin:ocean',
      colors: { accent: '#2563eb', background: '#f4f7fc', panel: '#ffffff', input: '#ffffff', text: '#1e3a8a', border: '#dce3f0' },
      components: { sidebar: { opacity: 0.9 } },
      background: { kind: 'none' },
      tokens: {},
      customCss: ''
    }
  }))
  const record = { tokens: [], sections: [], tokenDisposed: 0 }
  const ctx = makeCtx(record)
  assert.doesNotThrow(() => exports.apply(ctx))
  assert.equal(record.tokens.length, 1)
  assert.equal(record.tokens[0].sourceName, 'ui-beautify')
  assert.ok(record.sections.some((entry) => entry.definition.name === 'settings.section' && entry.definition.id === 'ui-beautify'))
  assert.ok(record.sections.some((entry) => entry.definition.name === 'settings.section.icon' && entry.definition.id === 'ui-beautify'))
  assert.ok(document.querySelector('style[data-plugin-css="dsh-ui-beautify"]'))
  assert.ok(document.getElementById('dsh-ui-beautify-bg'))
  for (const disposal of ctx.effects) if (typeof disposal === 'function') disposal()
  assert.equal(record.tokenDisposed, 1)
  assert.equal(document.querySelector('style[data-plugin-css="dsh-ui-beautify"]'), null)
  assert.equal(document.getElementById('dsh-ui-beautify-bg'), null)
})

test('the settings panel renders without throwing', () => {
  const { exports, window } = loadBundle()
  window.localStorage.setItem('dsh-ui-beautify:cache:v5', JSON.stringify({
    state: {
      schemaVersion: 2,
      presetId: 'builtin:ocean',
      colors: { accent: '#2563eb', background: '#f4f7fc', panel: '#ffffff', input: '#ffffff', text: '#1e3a8a', border: '#dce3f0' },
      components: { sidebar: { opacity: 0.9 } },
      background: { kind: 'none' },
      tokens: {},
      customCss: ''
    }
  }))
  const record = { tokens: [], sections: [], tokenDisposed: 0 }
  const ctx = makeCtx(record)
  exports.apply(ctx)
  const section = record.sections.find((entry) => entry.definition.name === 'settings.section')
  assert.ok(section)
  const tree = section.component()
  assert.ok(tree)
  assert.equal(tree.props['data-ub-studio'], '')
  for (const disposal of ctx.effects) if (typeof disposal === 'function') disposal()
})

test('a remote namespace is mounted, state is loaded and the bridge is used', async () => {
  const { exports, window, document } = loadBundle()
  const calls = []
  const namespace = {
    loadState() { calls.push('loadState'); return { state: { schemaVersion: 2, colors: { accent: '#e11d48' }, components: { sidebar: { opacity: 0.9 } }, background: { kind: 'image', wallpaperId: 'builtin:aurora.jpg', fit: 'cover', position: 'center', opacity: 1, blur: 0, scrim: 0.2 } }, revision: 4 } },
    listThemes() { calls.push('listThemes'); return { themes: [{ id: 'builtin:ocean', name: 'Ocean', colors: { accent: '#2563eb' }, components: {}, tokens: {} }], warnings: [] } },
    listWallpapers() { calls.push('listWallpapers'); return { wallpapers: [{ id: 'builtin:aurora.jpg', source: 'builtin', name: 'Aurora', mime: 'image/png', bytes: 68 }], warnings: [] } },
    readWallpaper(id) { calls.push('readWallpaper:' + id); return { base64: 'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+/p9sAAAAASUVORK5CYII=', mime: 'image/png', name: 'Aurora', bytes: 68 } }
  }
  const record = { tokens: [], sections: [], tokenDisposed: 0 }
  const ctx = makeCtx(record)
  ctx.get = (key) => key === 'remote.uiBeautify' ? namespace : undefined
  ctx.inject = (names, callback) => {
    const scope = {
      remote: { $mount() { calls.push('mount'); return Promise.resolve(() => { calls.push('unmount') }) } },
      effect(fn) { const disposal = fn(); ctx.effects.push(disposal); return disposal }
    }
    callback(scope)
    return () => {}
  }
  exports.apply(ctx)
  await new Promise((resolve) => setTimeout(resolve, 10))
  assert.ok(calls.includes('mount'))
  assert.ok(calls.includes('loadState'))
  assert.ok(calls.includes('listThemes'))
  assert.ok(calls.includes('listWallpapers'))
  assert.ok(calls.includes('readWallpaper:builtin:aurora.jpg'))
  assert.equal(record.tokens.length, 1)
  assert.equal(record.tokens[0].tokens['--dsw-alias-brand-primary'].light, '#e11d48')
  const bg = document.getElementById('dsh-ui-beautify-bg')
  assert.ok(bg)
  assert.match(bg.style.values['--ub-bg-image'], /^url\("blob:/)
  for (const disposal of ctx.effects) if (typeof disposal === 'function') disposal()
})

test('bundled theme JSON matches the client fallback theme data', async () => {
  const { exports } = loadBundle()
  const fallback = Object.fromEntries(exports.__internals.THEMES.map((theme) => [theme.slug, theme]))
  const files = await fs.readdir(path.join(here, '..', 'themes'))
  for (const file of files.filter((name) => name.endsWith('.json'))) {
    const raw = JSON.parse(await fs.readFile(path.join(here, '..', 'themes', file), 'utf8'))
    const theme = fallback[raw.id]
    assert.ok(theme, 'fallback missing ' + raw.id)
    assert.deepEqual(theme.colors, raw.colors, raw.id + ' colors drift')
    for (const id of Object.keys(raw.components)) {
      assert.deepEqual(theme.components[id], raw.components[id], raw.id + ' component ' + id + ' drift')
    }
  }
})

test('v4 state is migrated and saved back as v5', async () => {
  const { exports } = loadBundle()
  const calls = []
  let saved = null
  const namespace = {
    loadState() { calls.push('loadState'); return { state: { preset: 'ocean', bg: null }, revision: 3 } },
    saveState(state, revision) { calls.push('saveState'); saved = { state, revision }; return { ok: true, revision: revision + 1 } },
    listThemes() { calls.push('listThemes'); return { themes: exports.__internals.THEMES, warnings: [] } },
    listWallpapers() { calls.push('listWallpapers'); return { wallpapers: [], warnings: [] } }
  }
  const record = { tokens: [], sections: [], tokenDisposed: 0 }
  const ctx = makeCtx(record)
  ctx.get = (key) => key === 'remote.uiBeautify' ? namespace : undefined
  ctx.inject = (names, callback) => {
    const scope = {
      remote: { $mount() { return Promise.resolve(() => {}) } },
      effect(fn) { const disposal = fn(); ctx.effects.push(disposal); return disposal }
    }
    callback(scope)
    return () => {}
  }
  exports.apply(ctx)
  await new Promise((resolve) => setTimeout(resolve, 700))
  assert.ok(saved, 'v4 migration must save a v5 state')
  assert.equal(saved.state.schemaVersion, 2)
  assert.equal(saved.state.presetId, 'builtin:ocean')
  assert.equal(saved.state.colors.accent, '#2563eb')
  assert.equal(saved.state.background.kind, 'none')
  assert.equal(saved.revision, 3)
  for (const disposal of ctx.effects) if (typeof disposal === 'function') disposal()
})

test('v4 data-URL background migrates to a host wallpaper', async () => {
  const { exports } = loadBundle()
  let saved = null
  let wallpaperSaved = null
  const png = 'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+/p9sAAAAASUVORK5CYII='
  const namespace = {
    loadState() { return { state: { preset: 'teal', bg: 'data:image/png;base64,' + png }, revision: 1 } },
    saveState(state, revision) { saved = state; return { ok: true, revision: revision + 1 } },
    saveWallpaper(base64, mime) { wallpaperSaved = { base64, mime }; return { id: 'user:deadbeef.png', source: 'user', name: '旧背景', mime, bytes: 68 } },
    listThemes() { return { themes: exports.__internals.THEMES, warnings: [] } },
    listWallpapers() { return { wallpapers: [], warnings: [] } }
  }
  const record = { tokens: [], sections: [], tokenDisposed: 0 }
  const ctx = makeCtx(record)
  ctx.get = (key) => key === 'remote.uiBeautify' ? namespace : undefined
  ctx.inject = (names, callback) => {
    callback({ remote: { $mount() { return Promise.resolve(() => {}) } }, effect(fn) { const disposal = fn(); ctx.effects.push(disposal); return disposal } })
    return () => {}
  }
  exports.apply(ctx)
  await new Promise((resolve) => setTimeout(resolve, 700))
  assert.ok(wallpaperSaved, 'legacy data URL must be uploaded')
  assert.equal(wallpaperSaved.mime, 'image/png')
  assert.equal(wallpaperSaved.base64, png)
  assert.ok(saved, 'migrated state must be saved')
  assert.equal(saved.background.kind, 'image')
  assert.equal(saved.background.wallpaperId, 'user:deadbeef.png')
  assert.equal(saved.presetId, 'builtin:teal')
  for (const disposal of ctx.effects) if (typeof disposal === 'function') disposal()
})

test('imported theme CSS strips imports and external URLs', () => {
  const { exports } = loadBundle()
  const theme = exports.__internals.sanitizeTheme({
    schemaVersion: 1,
    id: 'import-test',
    name: 'Import Test',
    colors: { accent: '#2563eb' },
    components: {},
    tokens: {},
    css: '@import url(https://evil.example/x.css); .x { background: url(https://evil.example/a.png); color: red }'
  })
  assert.equal(theme.id, 'import-test')
  assert.equal(theme.css.includes('@import'), false)
  assert.equal(theme.css.includes('https://'), false)
  assert.ok(theme.css.includes('color: red'))
})

test('themes are data-shaped and component ids are complete', () => {
  const { exports } = loadBundle()
  for (const theme of exports.__internals.THEMES) {
    assert.equal(theme.schemaVersion, 1)
    assert.ok(theme.id.startsWith('builtin:'))
    assert.ok(theme.colors)
    for (const id of ['sidebar', 'conversation', 'composer', 'message', 'settings', 'menu', 'code', 'buttons']) {
      assert.ok(theme.components[id], theme.id + ' missing ' + id)
      assert.equal(typeof theme.components[id].opacity, 'number')
      assert.equal(typeof theme.components[id].blur, 'number')
    }
  }
})
