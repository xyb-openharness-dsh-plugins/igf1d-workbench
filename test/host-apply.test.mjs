import { test } from 'node:test'
import assert from 'node:assert/strict'
import { mkdtempSync, rmSync, readFileSync } from 'node:fs'
import { join, dirname } from 'node:path'
import { tmpdir } from 'node:os'
import { fileURLToPath } from 'node:url'
import { Workbench } from '../dsh/workbench.js'
import { createHandler, serveStandalone } from '../dsh/server.js'
import { PLUGIN_ID, API_PREFIX, UI_ENTRY } from '../lib/identity.js'

const ROOT = dirname(dirname(fileURLToPath(import.meta.url)))

test('dsh/index.js 静态契约：导出 name/inject/apply/Config 且含 UI 前缀挂载', () => {
  const src = readFileSync(join(ROOT, 'dsh/index.js'), 'utf8')
  assert.match(src, /export const name = PLUGIN_ID/)
  assert.match(src, /export const inject = \['webServer', 'connection'\]/)
  assert.match(src, /export function apply\(ctx/)
  assert.match(src, /export const Config = Schema\.object/)
  assert.match(src, /config\?\.root/)
  assert.match(src, /path:\s*'\/'\s*\+\s*API_PREFIX/)
})

test('identity 常量与 cordis.patch.yml 保持一致（igf1d-main / igf1d）', () => {
  assert.equal(PLUGIN_ID, 'igf1d-main')
  assert.equal(API_PREFIX, 'igf1d')
  assert.equal(UI_ENTRY, 'index.html')
  const patch = readFileSync(join(ROOT, 'cordis.patch.yml'), 'utf8')
  assert.match(patch, /id:\s*igf1d-main/)
  assert.match(patch, /dshHomePath\('igf1d'\)/)
})

test('托管前缀 /api/igf1d 下 API 与 UI 路由正常响应', async () => {
  const dir = mkdtempSync(join(tmpdir(), 'igf1d-host-'))
  const wb = new Workbench({ root: dir })
  wb.open()
  const handler = createHandler({
    apiBase: `/api/${API_PREFIX}`,
    publicDir: join(ROOT, 'public'),
    services: {
      version: '0.1.0',
      displayVersion: 'v0.1.0',
      buildDate: '2026-11-28',
      capabilities: ['health', 'bootstrap'],
      bootstrap: () => wb.bootstrap(),
    },
  })

  const server = await serveStandalone({ port: 0, handler })
  try {
    const port = server.address().port
    const h = await fetch(`http://127.0.0.1:${port}/api/igf1d/api/health`).then((r) => r.json())
    assert.equal(h.ok, true)

    const b = await fetch(`http://127.0.0.1:${port}/api/igf1d/api/bootstrap`).then((r) => r.json())
    assert.equal(b.profiles.length, 2)
    assert.equal(b.profiles[0].name, '陈小素')

    const html = await fetch(`http://127.0.0.1:${port}/igf1d/`).then((r) => r.text())
    assert.match(html, /小素宝 IgfPal/)
  } finally {
    server.close()
    wb.close()
    rmSync(dir, { recursive: true, force: true })
  }
})
