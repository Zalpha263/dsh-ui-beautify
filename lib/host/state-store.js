import fs from 'node:fs/promises'
import path from 'node:path'
import { dataDir, stateFile } from './paths.js'

/** state.json is deliberately small: colours, component numbers, a wallpaper id. */
export const MAX_STATE_BYTES = 1 * 1024 * 1024

/** A v4 file could carry a data-URL wallpaper up to 8 MiB; read it so migration can rescue it. */
export const MAX_LEGACY_STATE_BYTES = 8 * 1024 * 1024

/** Read the current state; missing, corrupt, non-object and oversized files all mean "no state". */
export async function readState() {
  const file = stateFile()
  try {
    const info = await fs.stat(file)
    if (!info.isFile() || info.size > MAX_LEGACY_STATE_BYTES) return null
    const text = await fs.readFile(file, 'utf8')
    const value = JSON.parse(text)
    return isPlainObject(value) ? value : null
  } catch {
    return null
  }
}

/**
 * Persist one state object atomically. The Host validates only the JSON shape and size;
 * the browser sanitizes the appearance fields before it ever sends them.
 * @param {object} state
 * @returns {Promise<{revision:number}>}
 */
export async function writeState(state) {
  if (!isPlainObject(state)) throw new Error('ui-beautify: state must be a JSON object')
  const text = serialize(state)
  const dir = dataDir()
  const file = stateFile()
  const tmp = file + '.tmp'
  await fs.mkdir(dir, { recursive: true })
  try {
    await fs.writeFile(tmp, text, 'utf8')
    await fs.rename(tmp, file)
  } catch (error) {
    await fs.rm(tmp, { force: true }).catch(() => {})
    throw error
  }
  return { revision: typeof state.revision === 'number' ? state.revision : 0 }
}

/** Copy a v4 state file once before the first v5 write; never overwrite an existing backup. */
export async function backupLegacyState() {
  const file = stateFile()
  const backup = path.join(dataDir(), 'state.v4-backup.json')
  let text
  try {
    const info = await fs.stat(file)
    if (!info.isFile() || info.size > MAX_LEGACY_STATE_BYTES) return false
    text = await fs.readFile(file, 'utf8')
  } catch {
    return false
  }
  let parsed
  try {
    parsed = JSON.parse(text)
  } catch {
    return false
  }
  if (!isPlainObject(parsed) || parsed.schemaVersion !== undefined) return false
  if (!Object.prototype.hasOwnProperty.call(parsed, 'preset') && !Object.prototype.hasOwnProperty.call(parsed, 'bg')) return false
  try {
    await fs.access(backup)
    return false
  } catch {
    /* no backup yet */
  }
  try {
    await fs.mkdir(dataDir(), { recursive: true })
    await fs.copyFile(file, backup)
    return true
  } catch {
    return false
  }
}

function serialize(value) {
  let text
  try {
    text = JSON.stringify(value)
  } catch (error) {
    throw new Error('ui-beautify: state is not JSON-serializable (' + describe(error) + ')')
  }
  if (typeof text !== 'string') throw new Error('ui-beautify: state is not JSON-serializable')
  let revived
  try {
    revived = JSON.parse(text)
  } catch (error) {
    throw new Error('ui-beautify: serialized state is not valid JSON (' + describe(error) + ')')
  }
  if (!jsonEqual(value, revived)) throw new Error('ui-beautify: state is not lossless JSON')
  const bytes = Buffer.byteLength(text, 'utf8')
  if (bytes > MAX_STATE_BYTES) {
    throw new Error('ui-beautify: state is ' + bytes + ' bytes, over the ' + MAX_STATE_BYTES + '-byte limit')
  }
  return text
}

function isPlainObject(value) {
  if (typeof value !== 'object' || value === null || Array.isArray(value)) return false
  const proto = Object.getPrototypeOf(value)
  return proto === Object.prototype || proto === null
}

function jsonEqual(left, right) {
  if (left === right) return true
  if (typeof left !== typeof right) return false
  if (left === null || right === null) return false
  if (Array.isArray(left) || Array.isArray(right)) {
    if (!Array.isArray(left) || !Array.isArray(right) || left.length !== right.length) return false
    return left.every((item, index) => jsonEqual(item, right[index]))
  }
  if (typeof left !== 'object') return false
  const leftKeys = Object.keys(left)
  const rightKeys = Object.keys(right)
  if (leftKeys.length !== rightKeys.length) return false
  return leftKeys.every((key) => Object.prototype.hasOwnProperty.call(right, key) && jsonEqual(left[key], right[key]))
}

function describe(error) {
  return error instanceof Error ? error.message : String(error)
}
