// dsh-ui-beautify v5 — theme and wallpaper library tests.
import test, { after, before } from 'node:test'
import assert from 'node:assert/strict'
import fs from 'node:fs/promises'
import os from 'node:os'
import path from 'node:path'

import { deleteTheme, listThemes, readTheme, saveTheme } from '../lib/host/theme-library.js'
import { deleteWallpaper, listWallpapers, readWallpaper, saveWallpaper } from '../lib/host/wallpaper-library.js'
import { userThemesDir, userWallpapersDir } from '../lib/host/paths.js'

const PNG_1X1 = 'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+/p9sAAAAASUVORK5CYII='

function sampleTheme(id) {
  return {
    schemaVersion: 1,
    id,
    name: '测试主题 ' + id,
    author: 'test',
    testedHost: '0.3.0-rc.1',
    colors: { accent: '#2563eb', background: '#f4f7fc', panel: '#ffffff', input: '#ffffff', text: '#1e3a8a', border: '#dce3f0' },
    components: { sidebar: { opacity: 0.9, blur: 0 }, menu: { opacity: 0.92, blur: 8 } },
    background: { url: '', fit: 'cover', position: 'center', scrim: 0.2 },
    tokens: { '--dsw-alias-brand-primary': { light: '#2563eb', dark: '#3b82f6' } },
    css: ''
  }
}

let home
let previous

before(async () => {
  previous = process.env.DSH_HOME
  home = await fs.mkdtemp(path.join(os.tmpdir(), 'dsh-ui-beautify-asset-'))
  process.env.DSH_HOME = home
})

after(async () => {
  if (previous === undefined) delete process.env.DSH_HOME
  else process.env.DSH_HOME = previous
  await fs.rm(home, { recursive: true, force: true })
})

test('user themes save, list, read and delete', async () => {
  const saved = await saveTheme(sampleTheme('test-theme'))
  assert.equal(saved.id, 'user:test-theme')
  const listed = await listThemes()
  const found = listed.themes.find((theme) => theme.id === 'user:test-theme')
  assert.ok(found)
  assert.equal(found.name, '测试主题 test-theme')
  assert.deepEqual(found.colors.accent, '#2563eb')
  const read = await readTheme('user:test-theme')
  assert.equal(read.id, 'user:test-theme')
  assert.equal(read.tokens['--dsw-alias-brand-primary'].dark, '#3b82f6')
  const deleted = await deleteTheme('user:test-theme')
  assert.equal(deleted.deleted, true)
  assert.equal((await listThemes()).themes.some((theme) => theme.id === 'user:test-theme'), false)
})

test('theme save rejects invalid ids and bad schema versions', async () => {
  await assert.rejects(() => saveTheme({ ...sampleTheme('../bad'), id: '../bad' }), /id|invalid/i)
  await assert.rejects(() => saveTheme({ ...sampleTheme('bad-version'), schemaVersion: 99 }), /schemaVersion/i)
})

test('wallpapers save, list, read and delete with content addressing', async () => {
  const saved = await saveWallpaper(PNG_1X1, 'image/png')
  assert.equal(saved.source, 'user')
  assert.match(saved.id, /^user:[a-f0-9]{64}\.png$/)
  assert.equal(saved.mime, 'image/png')
  const listed = await listWallpapers()
  assert.ok(listed.wallpapers.some((item) => item.id === saved.id))
  const read = await readWallpaper(saved.id)
  assert.equal(read.base64, PNG_1X1)
  assert.equal(read.mime, 'image/png')
  const deleted = await deleteWallpaper(saved.id)
  assert.equal(deleted.deleted, true)
  assert.equal((await listWallpapers()).wallpapers.some((item) => item.id === saved.id), false)
})

test('wallpaper save rejects SVG, wrong magic and oversized data', async () => {
  await assert.rejects(() => saveWallpaper(PNG_1X1, 'image/svg+xml'), /unsupported/i)
  await assert.rejects(() => saveWallpaper(Buffer.from('<svg/>').toString('base64'), 'image/png'), /not a supported image/i)
  const huge = 'A'.repeat(Math.ceil((16 * 1024 * 1024 * 4) / 3) + 100)
  await assert.rejects(() => saveWallpaper(huge, 'image/png'), /too large/i)
})

test('bundled themes and wallpapers are readable', async () => {
  const themes = await listThemes()
  const builtins = themes.themes.filter((theme) => theme.source === 'builtin')
  assert.ok(builtins.length >= 8)
  assert.ok(builtins.some((theme) => theme.id === 'builtin:ocean'))
  const ocean = await readTheme('builtin:ocean')
  assert.equal(ocean.name, '深海蓝')
  const wallpapers = await listWallpapers()
  const boot = wallpapers.wallpapers.filter((item) => item.source === 'builtin')
  assert.ok(boot.length >= 3)
  assert.ok(boot.some((item) => item.id === 'builtin:aurora.jpg'))
  const read = await readWallpaper('builtin:aurora.jpg')
  assert.equal(read.mime, 'image/jpeg')
  assert.ok(read.base64.length > 1000)
})

test('wallpaper ids cannot escape the user directory', async () => {
  await assert.rejects(() => readWallpaper('user:../state.json'), /invalid/i)
  const files = await fs.readdir(userWallpapersDir()).catch(() => [])
  assert.equal(files.includes('state.json'), false)
})
