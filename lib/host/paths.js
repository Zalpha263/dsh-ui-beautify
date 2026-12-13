import os from 'node:os'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

/** Stable plugin id; also the data directory name under <DSH_HOME>/storages. */
export const PLUGIN_ID = 'dsh-ui-beautify'

/** Resolve the DSH home the same way the rest of the plugin family does. */
export function dshHome() {
  const fromEnv = process.env.DSH_HOME
  if (typeof fromEnv === 'string' && fromEnv.trim() !== '') return fromEnv.trim()
  return path.join(os.homedir(), '.dsh')
}

/** <DSH_HOME>/storages — one directory per plugin. */
export function storagesRoot() {
  return path.join(dshHome(), 'storages')
}

/** User-writable data for this plugin. */
export function dataDir() {
  return path.join(storagesRoot(), PLUGIN_ID)
}

/** Current appearance state file. */
export function stateFile() {
  return path.join(dataDir(), 'state.json')
}

/** User-imported theme JSON files. */
export function userThemesDir() {
  return path.join(dataDir(), 'themes')
}

/** User-uploaded wallpaper files. */
export function userWallpapersDir() {
  return path.join(dataDir(), 'wallpapers')
}

/** Package root (the directory containing package.json, themes/, wallpapers/). */
export function pluginRoot() {
  return path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', '..')
}

/** Read-only themes shipped with the plugin. */
export function bundledThemesDir() {
  return path.join(pluginRoot(), 'themes')
}

/** Read-only wallpapers shipped with the plugin. */
export function bundledWallpapersDir() {
  return path.join(pluginRoot(), 'wallpapers')
}
