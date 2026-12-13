// dsh-ui-beautify v5 — host state-store tests.
import test, { after, before } from 'node:test'
import assert from 'node:assert/strict'
import fs from 'node:fs/promises'
import os from 'node:os'
import path from 'node:path'

import { backupLegacyState, MAX_STATE_BYTES, readState, writeState } from '../lib/host/state-store.js'
import { dataDir, stateFile } from '../lib/host/paths.js'

let home
let previous

before(async () => {
  previous = process.env.DSH_HOME
  home = await fs.mkdtemp(path.join(os.tmpdir(), 'dsh-ui-beautify-state-'))
  process.env.DSH_HOME = home
})

after(async () => {
  if (previous === undefined) delete process.env.DSH_HOME
  else process.env.DSH_HOME = previous
  await fs.rm(home, { recursive: true, force: true })
})

test('state file lives under <DSH_HOME>/storages/dsh-ui-beautify', () => {
  assert.equal(dataDir(), path.join(home, 'storages', 'dsh-ui-beautify'))
  assert.equal(stateFile(), path.join(dataDir(), 'state.json'))
})

test('state round-trips atomically and keeps the revision', async () => {
  await writeState({ schemaVersion: 2, revision: 3, colors: { accent: '#123456' } })
  assert.deepEqual(await readState(), { schemaVersion: 2, revision: 3, colors: { accent: '#123456' } })
  const files = await fs.readdir(dataDir())
  assert.equal(files.includes('state.json.tmp'), false)
})

test('missing, corrupt, non-object and oversized state read as null', async () => {
  await fs.rm(stateFile(), { force: true })
  assert.equal(await readState(), null)
  await fs.mkdir(dataDir(), { recursive: true })
  await fs.writeFile(stateFile(), '{not json', 'utf8')
  assert.equal(await readState(), null)
  await fs.writeFile(stateFile(), '[]', 'utf8')
  assert.equal(await readState(), null)
  await fs.writeFile(stateFile(), 'x'.repeat(MAX_STATE_BYTES + 10), 'utf8')
  assert.equal(await readState(), null)
})

test('a v4-sized state is readable for migration even above the v5 write cap', async () => {
  await fs.mkdir(dataDir(), { recursive: true })
  const legacy = { preset: 'ocean', bg: 'x'.repeat(2 * 1024 * 1024) }
  await fs.writeFile(stateFile(), JSON.stringify(legacy), 'utf8')
  const read = await readState()
  assert.equal(read.preset, 'ocean')
  assert.equal(read.bg.length, 2 * 1024 * 1024)
})

test('writeState rejects non-object, non-lossless and oversized values', async () => {
  await assert.rejects(() => writeState(null), /must be a JSON object|state must be a JSON object/i)
  await assert.rejects(() => writeState({ value: undefined }), /lossless JSON/i)
  await assert.rejects(() => writeState({ value: 'x'.repeat(MAX_STATE_BYTES + 10) }), /over the/i)
})

test('v5 state is not mistaken for a legacy backup source', async () => {
  const backup = path.join(dataDir(), 'state.v4-backup.json')
  await fs.rm(backup, { force: true })
  await writeState({ schemaVersion: 2, revision: 5, colors: { accent: '#000000' } })
  assert.equal(await backupLegacyState(), false)
  await assert.rejects(() => fs.access(backup))
})

test('backupLegacyState copies a v4 file once and never overwrites it', async () => {
  await fs.rm(stateFile(), { force: true })
  await fs.mkdir(dataDir(), { recursive: true })
  await fs.writeFile(stateFile(), JSON.stringify({ preset: 'ocean', bg: 'data:image/png;base64,abc' }), 'utf8')
  assert.equal(await backupLegacyState(), true)
  const backup = path.join(dataDir(), 'state.v4-backup.json')
  assert.equal(await fs.readFile(backup, 'utf8'), JSON.stringify({ preset: 'ocean', bg: 'data:image/png;base64,abc' }))
  assert.equal(await backupLegacyState(), false)
})
