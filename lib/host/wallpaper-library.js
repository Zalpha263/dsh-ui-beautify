import crypto from 'node:crypto'
import fs from 'node:fs/promises'
import path from 'node:path'
import { bundledWallpapersDir, userWallpapersDir } from './paths.js'

/** Uploaded wallpapers are capped well above a 4K WebP/JPEG but below accidental video files. */
export const MAX_WALLPAPER_BYTES = 16 * 1024 * 1024
const IMAGE_EXTENSIONS = new Set(['.png', '.jpg', '.jpeg', '.webp', '.gif'])
const MIME_BY_EXT = {
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.webp': 'image/webp',
  '.gif': 'image/gif',
}
const EXT_BY_MIME = {
  'image/png': '.png',
  'image/jpeg': '.jpg',
  'image/webp': '.webp',
  'image/gif': '.gif',
}
const ALLOWED_MIME = new Set(Object.keys(EXT_BY_MIME))
const SAFE_FILE = /^[A-Za-z0-9][A-Za-z0-9._-]*$/

/**
 * List built-in and user wallpapers. Only metadata is returned; image bytes are loaded
 * on demand by readWallpaper so a large library does not cross the wire at once.
 * @returns {Promise<{wallpapers: object[], warnings: string[]}>}
 */
export async function listWallpapers() {
  const warnings = []
  const wallpapers = []
  const builtinDir = bundledWallpapersDir()
  const index = await readIndex(builtinDir)
  if (index !== null) {
    for (const entry of index) {
      try {
        const meta = await describeFile(builtinDir, entry.file, entry.name || entry.file)
        if (meta !== null) wallpapers.push({ ...meta, source: 'builtin', id: 'builtin:' + entry.file })
      } catch (error) {
        warnings.push('builtin/' + entry.file + ': ' + describe(error))
      }
    }
  } else {
    for (const file of await listImageFiles(builtinDir)) {
      try {
        const meta = await describeFile(builtinDir, file, file)
        if (meta !== null) wallpapers.push({ ...meta, source: 'builtin', id: 'builtin:' + file })
      } catch (error) {
        warnings.push('builtin/' + file + ': ' + describe(error))
      }
    }
  }
  for (const file of await listImageFiles(userWallpapersDir())) {
    try {
      const meta = await describeFile(userWallpapersDir(), file, await readSidecarName(file))
      if (meta !== null) wallpapers.push({ ...meta, source: 'user', id: 'user:' + file })
    } catch (error) {
      warnings.push('user/' + file + ': ' + describe(error))
    }
  }
  return { wallpapers, warnings }
}

/**
 * Read one wallpaper as base64. The id must be builtin:<file> or user:<file>.
 * @param {string} id
 * @returns {Promise<{base64:string, mime:string, name:string, bytes:number}>}
 */
export async function readWallpaper(id) {
  const parsed = splitId(id)
  if (parsed === null) throw new Error('ui-beautify: invalid wallpaper id')
  const dir = parsed.source === 'builtin' ? bundledWallpapersDir() : userWallpapersDir()
  const file = path.join(dir, parsed.file)
  const meta = await describeFile(dir, parsed.file, await readSidecarName(parsed.file))
  if (meta === null) throw new Error('ui-beautify: wallpaper not found')
  const buffer = await fs.readFile(file)
  if (buffer.length > MAX_WALLPAPER_BYTES) throw new Error('ui-beautify: wallpaper is too large')
  const detected = detectMime(buffer)
  if (detected === null) throw new Error('ui-beautify: wallpaper is not a supported image')
  return {
    base64: buffer.toString('base64'),
    mime: detected,
    name: meta.name,
    bytes: buffer.length,
  }
}

/**
 * Store an uploaded wallpaper. The file is content-addressed so repeated uploads are
 * idempotent; the original display name is kept in a sidecar JSON.
 * @param {string} base64
 * @param {string} mime
 * @returns {Promise<{id:string, source:'user', name:string, mime:string, bytes:number}>}
 */
export async function saveWallpaper(base64, mime) {
  if (typeof base64 !== 'string' || base64 === '') throw new Error('ui-beautify: wallpaper data is empty')
  if (typeof mime !== 'string' || !ALLOWED_MIME.has(mime)) throw new Error('ui-beautify: unsupported wallpaper mime ' + String(mime))
  if (base64.length > Math.ceil((MAX_WALLPAPER_BYTES * 4) / 3) + 32) throw new Error('ui-beautify: wallpaper is too large')
  let buffer
  try {
    buffer = Buffer.from(base64, 'base64')
  } catch {
    throw new Error('ui-beautify: wallpaper is not valid base64')
  }
  if (buffer.length === 0) throw new Error('ui-beautify: wallpaper is empty')
  if (buffer.length > MAX_WALLPAPER_BYTES) throw new Error('ui-beautify: wallpaper is too large')
  const detected = detectMime(buffer)
  if (detected === null || !ALLOWED_MIME.has(detected)) throw new Error('ui-beautify: wallpaper is not a supported image')
  const ext = EXT_BY_MIME[detected]
  const hash = crypto.createHash('sha256').update(buffer).digest('hex')
  const file = hash + ext
  const dir = userWallpapersDir()
  await fs.mkdir(dir, { recursive: true })
  const target = path.join(dir, file)
  try {
    await fs.access(target)
  } catch {
    const tmp = target + '.tmp'
    try {
      await fs.writeFile(tmp, buffer)
      await fs.rename(tmp, target)
    } catch (error) {
      await fs.rm(tmp, { force: true }).catch(() => {})
      throw error
    }
  }
  const sidecar = path.join(dir, hash + '.json')
  let name = '我的壁纸 ' + hash.slice(0, 6)
  try {
    const existing = JSON.parse(await fs.readFile(sidecar, 'utf8'))
    if (existing && typeof existing.name === 'string' && existing.name !== '') name = existing.name
  } catch {
    await fs.writeFile(sidecar, JSON.stringify({ name, mime: detected, bytes: buffer.length, createdAt: new Date().toISOString() }, null, 2) + '\n', 'utf8').catch(() => {})
  }
  return { id: 'user:' + file, source: 'user', name, mime: detected, bytes: buffer.length }
}

/**
 * Delete one user wallpaper. Built-in wallpapers are read-only.
 * @param {string} id
 * @returns {Promise<{deleted:boolean}>}
 */
export async function deleteWallpaper(id) {
  const parsed = splitId(id)
  if (parsed === null || parsed.source !== 'user') throw new Error('ui-beautify: only user wallpapers can be deleted')
  const dir = userWallpapersDir()
  const base = path.basename(parsed.file, path.extname(parsed.file))
  try {
    await fs.rm(path.join(dir, parsed.file))
    await fs.rm(path.join(dir, base + '.json'), { force: true }).catch(() => {})
    return { deleted: true }
  } catch (error) {
    if (error && error.code === 'ENOENT') return { deleted: false }
    throw error
  }
}

function splitId(value) {
  if (typeof value !== 'string') return null
  const text = value.trim()
  const colon = text.indexOf(':')
  if (colon < 0) return null
  const source = text.slice(0, colon)
  const file = text.slice(colon + 1)
  if ((source !== 'builtin' && source !== 'user') || !SAFE_FILE.test(file)) return null
  if (!IMAGE_EXTENSIONS.has(path.extname(file).toLowerCase())) return null
  if (path.basename(file) !== file || file.includes('..')) return null
  return { source, file }
}

async function readIndex(dir) {
  try {
    const text = await fs.readFile(path.join(dir, 'index.json'), 'utf8')
    const parsed = JSON.parse(text)
    if (!parsed || !Array.isArray(parsed.wallpapers)) return null
    return parsed.wallpapers
      .filter((entry) => entry && typeof entry.file === 'string' && SAFE_FILE.test(entry.file))
      .map((entry) => ({ file: entry.file, name: typeof entry.name === 'string' ? entry.name : entry.file }))
  } catch {
    return null
  }
}

async function listImageFiles(dir) {
  try {
    const entries = await fs.readdir(dir, { withFileTypes: true })
    return entries
      .filter((entry) => entry.isFile() && IMAGE_EXTENSIONS.has(path.extname(entry.name).toLowerCase()))
      .map((entry) => entry.name)
      .sort()
  } catch {
    return []
  }
}

async function describeFile(dir, file, name) {
  if (!SAFE_FILE.test(file)) throw new Error('invalid file name')
  if (path.basename(file) !== file || file.includes('..')) throw new Error('invalid file name')
  const ext = path.extname(file).toLowerCase()
  const mime = MIME_BY_EXT[ext]
  if (mime === undefined) throw new Error('unsupported image extension')
  const target = path.join(dir, file)
  const info = await fs.stat(target)
  if (!info.isFile() || info.size > MAX_WALLPAPER_BYTES) throw new Error('image is missing or too large')
  const magic = await readMagic(target)
  const detected = detectMime(magic)
  if (detected === null || detected !== mime) throw new Error('image content does not match its extension')
  return { name: typeof name === 'string' && name !== '' ? name : file, mime, bytes: info.size }
}

async function readMagic(file) {
  const handle = await fs.open(file, 'r')
  try {
    const buffer = Buffer.alloc(16)
    const read = await handle.read(buffer, 0, 16, 0)
    return buffer.subarray(0, read.bytesRead)
  } finally {
    await handle.close()
  }
}

function detectMime(buffer) {
  if (buffer.length >= 8 && buffer[0] === 0x89 && buffer[1] === 0x50 && buffer[2] === 0x4e && buffer[3] === 0x47 && buffer[4] === 0x0d && buffer[5] === 0x0a && buffer[6] === 0x1a && buffer[7] === 0x0a) return 'image/png'
  if (buffer.length >= 3 && buffer[0] === 0xff && buffer[1] === 0xd8 && buffer[2] === 0xff) return 'image/jpeg'
  if (buffer.length >= 6) {
    const head = buffer.subarray(0, 6).toString('ascii')
    if (head === 'GIF87a' || head === 'GIF89a') return 'image/gif'
  }
  if (buffer.length >= 12) {
    const riff = buffer.subarray(0, 4).toString('ascii')
    const webp = buffer.subarray(8, 12).toString('ascii')
    if (riff === 'RIFF' && webp === 'WEBP') return 'image/webp'
  }
  return null
}

async function readSidecarName(file) {
  const dir = userWallpapersDir()
  const base = path.basename(file, path.extname(file))
  try {
    const parsed = JSON.parse(await fs.readFile(path.join(dir, base + '.json'), 'utf8'))
    if (parsed && typeof parsed.name === 'string') return parsed.name
  } catch {
    /* no sidecar */
  }
  return file
}

function describe(error) {
  return error instanceof Error ? error.message : String(error)
}
