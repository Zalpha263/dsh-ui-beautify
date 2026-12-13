// dsh-ui-beautify v5 — Host Remote service tests (Typert transport stubbed).
import test, { after, before } from 'node:test'
import assert from 'node:assert/strict'
import fs from 'node:fs/promises'
import os from 'node:os'
import path from 'node:path'
import { registerHooks } from 'node:module'
import { fileURLToPath, pathToFileURL } from 'node:url'

const PNG_1X1 = 'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+/p9sAAAAASUVORK5CYII='

let home
let previous
let UiBeautifyService
let CONTRIBUTION

before(async () => {
  previous = process.env.DSH_HOME
  home = await fs.mkdtemp(path.join(os.tmpdir(), 'dsh-ui-beautify-host-'))
  process.env.DSH_HOME = home
  const here = path.dirname(fileURLToPath(import.meta.url))
  const stub = pathToFileURL(path.join(here, 'fixtures', 'typert-stub.mjs')).href
  registerHooks({
    resolve(specifier, context, nextResolve) {
      if (specifier === '@deepseek-ai/dsh-typert-protocol') return { url: stub, shortCircuit: true }
      return nextResolve(specifier, context)
    }
  })
  const module = await import('../lib/host/service.js')
  UiBeautifyService = module.UiBeautifyService
  CONTRIBUTION = module.CONTRIBUTION
})

after(async () => {
  if (previous === undefined) delete process.env.DSH_HOME
  else process.env.DSH_HOME = previous
  await fs.rm(home, { recursive: true, force: true })
})

function service() {
  return new UiBeautifyService({})
}

test('descriptor parameter names mirror the Host signatures', () => {
  const byMethod = Object.fromEntries(CONTRIBUTION.descriptors.map((item) => [item.method, item]))
  assert.deepEqual(byMethod.saveState.parameters.map((p) => p.name), ['state', 'expectedRevision'])
  assert.deepEqual(byMethod.saveWallpaper.parameters.map((p) => p.name), ['base64', 'mime'])
  assert.deepEqual(byMethod.deleteWallpaper.parameters.map((p) => p.name), ['id'])
  for (const descriptor of CONTRIBUTION.descriptors) {
    assert.equal(descriptor.namespace, 'uiBeautify')
    assert.equal(descriptor.invocation.kind, 'direct')
    assert.equal(descriptor.result.mode, 'strict')
  }
})

test('state save/load uses a monotonic revision and reports conflicts', async () => {
  const host = service()
  assert.deepEqual(await host.loadState(), { state: null, revision: 0 })
  const first = await host.saveState({ schemaVersion: 2, colors: { accent: '#2563eb' } }, -1)
  assert.equal(first.ok, true)
  assert.equal(first.revision, 1)
  const loaded = await host.loadState()
  assert.equal(loaded.revision, 1)
  assert.equal(loaded.state.colors.accent, '#2563eb')
  const conflict = await host.saveState({ colors: { accent: '#000000' } }, 0)
  assert.equal(conflict.conflict, true)
  assert.equal(conflict.revision, 1)
  assert.equal(conflict.state.colors.accent, '#2563eb')
  const second = await host.saveState({ colors: { accent: '#000000' } }, 1)
  assert.equal(second.ok, true)
  assert.equal(second.revision, 2)
})

test('theme methods save, list, read and delete', async () => {
  const host = service()
  const theme = {
    schemaVersion: 1,
    id: 'host-test',
    name: 'Host Test',
    colors: { accent: '#2563eb' },
    components: { sidebar: { opacity: 0.9 } },
    tokens: { '--dsw-alias-brand-primary': { light: '#2563eb', dark: '#3b82f6' } }
  }
  const saved = await host.saveTheme(theme)
  assert.equal(saved.id, 'user:host-test')
  const listed = await host.listThemes()
  assert.ok(listed.themes.some((item) => item.id === 'user:host-test'))
  const read = await host.readTheme('user:host-test')
  assert.equal(read.theme.name, 'Host Test')
  const deleted = await host.deleteTheme('user:host-test')
  assert.equal(deleted.deleted, true)
})

test('wallpaper methods save, list, read and delete', async () => {
  const host = service()
  const saved = await host.saveWallpaper(PNG_1X1, 'image/png')
  assert.equal(saved.source, 'user')
  const listed = await host.listWallpapers()
  assert.ok(listed.wallpapers.some((item) => item.id === saved.id))
  const read = await host.readWallpaper(saved.id)
  assert.equal(read.base64, PNG_1X1)
  const deleted = await host.deleteWallpaper(saved.id)
  assert.equal(deleted.deleted, true)
})
