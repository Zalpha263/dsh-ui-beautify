import { Remote, TypertRemoteService } from '@deepseek-ai/dsh-typert-protocol'

import { backupLegacyState, readState, writeState } from './state-store.js'
import { deleteTheme, listThemes, readTheme, saveTheme } from './theme-library.js'
import { deleteWallpaper, listWallpapers, readWallpaper, saveWallpaper } from './wallpaper-library.js'

const PACKAGE = 'dsh-ui-beautify'
const NAMESPACE = 'uiBeautify'

/**
 * Host owner of the appearance state, theme library and wallpaper library.
 *
 * The browser talks to this service through a hand-written Typert Remote contribution.
 * Every method is deliberately small and JSON-shaped; binary wallpaper data crosses as
 * base64 only when the browser asks for one specific image.
 */
export class UiBeautifyService extends TypertRemoteService {
  constructor(ctx) {
    super(ctx, NAMESPACE)
  }

  /** Read the durable appearance state; null means "never saved". */
  async loadState() {
    await backupLegacyState().catch(() => {})
    const state = await readState()
    return {
      state,
      revision: state && typeof state.revision === 'number' ? state.revision : 0,
    }
  }

  /**
   * Save one appearance state with a simple revision check. expectedRevision < 0 means
   * "no check"; a positive mismatch returns the current state so the browser can reload.
   */
  async saveState(state, expectedRevision) {
    const current = await readState()
    const currentRevision = current && typeof current.revision === 'number' ? current.revision : 0
    if (typeof expectedRevision === 'number' && expectedRevision >= 0 && expectedRevision !== currentRevision) {
      return {
        conflict: true,
        revision: currentRevision,
        state: current,
      }
    }
    const next = {
      ...state,
      schemaVersion: 2,
      revision: currentRevision + 1,
      updatedAt: new Date().toISOString(),
    }
    await backupLegacyState().catch(() => {})
    await writeState(next)
    return { ok: true, revision: next.revision }
  }

  /** Built-in + user themes, with full theme data for the preset cards. */
  async listThemes() {
    return listThemes()
  }

  /** Read one theme by full id (builtin:<slug> / user:<slug>). */
  async readTheme(id) {
    return { theme: await readTheme(id) }
  }

  /** Persist one user-imported theme. */
  async saveTheme(theme) {
    return saveTheme(theme)
  }

  /** Delete one user theme. */
  async deleteTheme(id) {
    return deleteTheme(id)
  }

  /** Built-in + user wallpapers, metadata only. */
  async listWallpapers() {
    return listWallpapers()
  }

  /** Read one wallpaper as base64. */
  async readWallpaper(id) {
    return readWallpaper(id)
  }

  /** Store an uploaded wallpaper; returns the content-addressed id. */
  async saveWallpaper(base64, mime) {
    return saveWallpaper(base64, mime)
  }

  /** Delete one user wallpaper. */
  async deleteWallpaper(id) {
    return deleteWallpaper(id)
  }
}

/**
 * Remote descriptors are written by hand because this package is a single buildless
 * client bundle. Parameter names MUST match the method signatures above verbatim;
 * the Gateway derives the wire shape from those source names.
 */
const REMOTE_METHODS = [
  { method: 'loadState', parameters: [] },
  { method: 'saveState', parameters: ['state', 'expectedRevision'] },
  { method: 'listThemes', parameters: [] },
  { method: 'readTheme', parameters: ['id'] },
  { method: 'saveTheme', parameters: ['theme'] },
  { method: 'deleteTheme', parameters: ['id'] },
  { method: 'listWallpapers', parameters: [] },
  { method: 'readWallpaper', parameters: ['id'] },
  { method: 'saveWallpaper', parameters: ['base64', 'mime'] },
  { method: 'deleteWallpaper', parameters: ['id'] },
]

function strictCodec(typeSymbol) {
  return {
    mode: 'strict',
    typeSymbol,
    create: () => ({
      parse(value) {
        return value
      },
    }),
  }
}

function descriptorOf(method, parameters) {
  const id = PACKAGE + '#uiBeautify/' + method
  return {
    id,
    service: NAMESPACE,
    namespace: NAMESPACE,
    method,
    invocation: { kind: 'direct' },
    parameters: parameters.map((name) => ({
      name,
      wire: name,
      source: 'json',
      codec: strictCodec(id + ':' + name),
    })),
    result: strictCodec(id + ':result'),
    sourceLocation: { file: 'dsh-ui-beautify/lib/host/service.js', line: 1, column: 1 },
  }
}

export const CONTRIBUTION = {
  package: PACKAGE,
  descriptors: REMOTE_METHODS.map((entry) => descriptorOf(entry.method, entry.parameters)),
}

// --- Manual Remote markers (decorator-syntax-free, same shape as v4) ---
const proto = UiBeautifyService.prototype
function markRemote(method) {
  const context = {
    private: false,
    static: false,
    name: method,
    addInitializer(callback) {
      this.cb = callback
    },
  }
  Remote(method)(undefined, context)
  context.cb.call(Object.create(proto))
}
for (const entry of REMOTE_METHODS) {
  markRemote(entry.method)
}

export function apply(ctx) {
  /* The service lives with the plugin fiber; no extra disposer is needed. */
  new UiBeautifyService(ctx)
}
