import fs from 'node:fs/promises'
import path from 'node:path'
import { bundledThemesDir, userThemesDir } from './paths.js'

/** A single theme file is tiny; this also blocks accidentally reading a binary file. */
export const MAX_THEME_BYTES = 256 * 1024
const MAX_CSS_BYTES = 64 * 1024
const ID_RE = /^[a-z0-9][a-z0-9_-]{0,63}$/i
const COMPONENT_IDS = ['sidebar', 'conversation', 'composer', 'message', 'settings', 'menu', 'code', 'buttons']

/**
 * List every built-in and user theme. The returned object is the full theme so the
 * browser can render preset cards without a second round-trip.
 * @returns {Promise<{themes: object[], warnings: string[]}>}
 */
export async function listThemes() {
  const warnings = []
  const themes = []
  for (const [source, dir] of [['builtin', bundledThemesDir()], ['user', userThemesDir()]]) {
    for (const file of await listJsonFiles(dir)) {
      try {
        const theme = await readThemeFile(path.join(dir, file))
        themes.push(withSource(theme, source))
      } catch (error) {
        warnings.push(source + '/' + file + ': ' + describe(error))
      }
    }
  }
  const builtinOrder = ['default', 'ocean', 'sand', 'teal', 'midnight', 'forest', 'rose', 'mono']
  themes.sort((left, right) => {
    if (left.source !== right.source) return left.source === 'builtin' ? -1 : 1
    if (left.source === 'builtin') {
      const leftIndex = builtinOrder.indexOf(left.slug)
      const rightIndex = builtinOrder.indexOf(right.slug)
      if (leftIndex >= 0 && rightIndex >= 0 && leftIndex !== rightIndex) return leftIndex - rightIndex
    }
    return left.name.localeCompare(right.name)
  })
  return { themes, warnings }
}

/**
 * Read one theme by full id. A bare slug is looked up in user themes first, then built-ins.
 * @param {string} id
 * @returns {Promise<object>}
 */
export async function readTheme(id) {
  const parsed = splitId(id)
  if (parsed === null) throw new Error('ui-beautify: invalid theme id')
  if (parsed.source === 'user' || parsed.source === null) {
    const file = path.join(userThemesDir(), parsed.slug + '.json')
    try {
      return withSource(await readThemeFile(file), 'user')
    } catch (error) {
      if (parsed.source === 'user') throw error
    }
  }
  const file = path.join(bundledThemesDir(), parsed.slug + '.json')
  return withSource(await readThemeFile(file), 'builtin')
}

/**
 * Store one user theme. Built-in themes are read-only; an imported theme always lands
 * under <DSH_HOME>/storages/dsh-ui-beautify/themes/.
 * @param {object} theme
 * @returns {Promise<{id:string, source:'user', theme:object}>}
 */
export async function saveTheme(theme) {
  const source = isPlainObject(theme) ? { ...theme } : theme
  if (isPlainObject(source) && typeof source.id === 'string' && source.id.includes(':')) {
    source.id = source.id.slice(source.id.indexOf(':') + 1)
  }
  if (isPlainObject(source) && source.slug === undefined && typeof source.id === 'string') {
    source.slug = source.id
  }
  const normalized = validateTheme(source, source && source.slug)
  const dir = userThemesDir()
  const file = path.join(dir, normalized.id + '.json')
  await fs.mkdir(dir, { recursive: true })
  await atomicWrite(file, JSON.stringify(normalized, null, 2) + '\n')
  return { id: 'user:' + normalized.id, source: 'user', theme: withSource(normalized, 'user') }
}

/**
 * Delete one user theme. Built-in themes cannot be deleted.
 * @param {string} id
 * @returns {Promise<{deleted:boolean}>}
 */
export async function deleteTheme(id) {
  const parsed = splitId(id)
  if (parsed === null || parsed.source !== 'user') throw new Error('ui-beautify: only user themes can be deleted')
  try {
    await fs.rm(path.join(userThemesDir(), parsed.slug + '.json'))
    return { deleted: true }
  } catch (error) {
    if (error && error.code === 'ENOENT') return { deleted: false }
    throw error
  }
}

function withSource(theme, source) {
  return {
    ...theme,
    id: source + ':' + theme.id,
    slug: theme.id,
    source,
  }
}

function splitId(value) {
  if (typeof value !== 'string' || value.trim() === '') return null
  const text = value.trim()
  const colon = text.indexOf(':')
  if (colon < 0) return ID_RE.test(text) ? { source: null, slug: text } : null
  const source = text.slice(0, colon)
  const slug = text.slice(colon + 1)
  if (source !== 'builtin' && source !== 'user') return null
  if (!ID_RE.test(slug)) return null
  return { source, slug }
}

async function listJsonFiles(dir) {
  try {
    const entries = await fs.readdir(dir, { withFileTypes: true })
    return entries
      .filter((entry) => entry.isFile() && entry.name.toLowerCase().endsWith('.json'))
      .map((entry) => entry.name)
      .sort()
  } catch {
    return []
  }
}

async function readThemeFile(file) {
  const info = await fs.stat(file)
  if (!info.isFile() || info.size > MAX_THEME_BYTES) throw new Error('theme file is missing or too large')
  const text = await fs.readFile(file, 'utf8')
  const parsed = JSON.parse(text)
  const base = path.basename(file, '.json')
  return validateTheme(parsed, base)
}

function validateTheme(raw, fallbackId) {
  if (!isPlainObject(raw)) throw new Error('theme must be a JSON object')
  if (raw.schemaVersion !== 1) throw new Error('unsupported theme schemaVersion ' + String(raw.schemaVersion))
  const id = normalizeId(raw.id === undefined ? fallbackId : raw.id)
  if (id === '') throw new Error('theme id is missing or invalid')
  if (typeof raw.name !== 'string' || raw.name.trim() === '') throw new Error('theme name is missing')
  const colors = normalizeColors(raw.colors)
  const components = normalizeComponents(raw.components)
  const background = normalizeBackground(raw.background)
  const tokens = normalizeTokens(raw.tokens)
  const css = typeof raw.css === 'string' ? raw.css.slice(0, MAX_CSS_BYTES) : ''
  const theme = {
    schemaVersion: 1,
    id,
    name: raw.name.trim().slice(0, 80),
    author: typeof raw.author === 'string' ? raw.author.slice(0, 120) : '',
    testedHost: typeof raw.testedHost === 'string' ? raw.testedHost.slice(0, 40) : '',
    colors,
    components,
    background,
    tokens,
    css,
  }
  return theme
}

function normalizeId(value) {
  if (typeof value !== 'string') return ''
  const text = value.trim()
  if (!ID_RE.test(text)) return ''
  return text
}

function normalizeColors(value) {
  const empty = { accent: '', background: '', panel: '', input: '', text: '', border: '' }
  if (!isPlainObject(value)) return empty
  const result = { ...empty }
  for (const key of Object.keys(empty)) {
    const item = value[key]
    if (typeof item === 'string' && (item === '' || isColorLike(item))) result[key] = item
  }
  return result
}

function normalizeComponents(value) {
  const result = {}
  const source = isPlainObject(value) ? value : {}
  for (const id of COMPONENT_IDS) {
    const item = isPlainObject(source[id]) ? source[id] : {}
    result[id] = {
      opacity: clampNumber(item.opacity, 0, 1, 1),
      blur: clampNumber(item.blur, 0, 20, 0),
    }
  }
  return result
}

function normalizeBackground(value) {
  const source = isPlainObject(value) ? value : {}
  return {
    url: typeof source.url === 'string' ? source.url.slice(0, 2048) : '',
    fit: source.fit === 'contain' ? 'contain' : 'cover',
    position: typeof source.position === 'string' ? source.position.slice(0, 40) : 'center',
    scrim: clampNumber(source.scrim, 0, 1, 0.2),
  }
}

function normalizeTokens(value) {
  const result = {}
  if (!isPlainObject(value)) return result
  let count = 0
  for (const [name, pair] of Object.entries(value)) {
    if (count >= 200) break
    if (!name.startsWith('--dsw-')) continue
    if (!isPlainObject(pair)) continue
    if (typeof pair.light !== 'string' || typeof pair.dark !== 'string') continue
    result[name] = { light: pair.light, dark: pair.dark }
    count += 1
  }
  return result
}

function clampNumber(value, min, max, fallback) {
  if (typeof value !== 'number' || !Number.isFinite(value)) return fallback
  return Math.min(max, Math.max(min, value))
}

function isColorLike(value) {
  const text = value.trim()
  if (/^#[0-9a-f]{3,8}$/i.test(text)) return true
  if (/^rgba?\(/i.test(text) && text.endsWith(')')) return true
  if (/^hsla?\(/i.test(text) && text.endsWith(')')) return true
  return false
}

function isPlainObject(value) {
  if (typeof value !== 'object' || value === null || Array.isArray(value)) return false
  const proto = Object.getPrototypeOf(value)
  return proto === Object.prototype || proto === null
}

async function atomicWrite(file, text) {
  const tmp = file + '.tmp'
  try {
    await fs.writeFile(tmp, text, 'utf8')
    await fs.rename(tmp, file)
  } catch (error) {
    await fs.rm(tmp, { force: true }).catch(() => {})
    throw error
  }
}

function describe(error) {
  return error instanceof Error ? error.message : String(error)
}
