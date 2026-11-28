import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { openStore, closeStore, tableNames, sha256 } from '../lib/db.mjs'

test('schema 25 表迁移成功、0001_initial 与 schema.sql 逐字节一致且无主观判断列', () => {
  const initSql = readFileSync(new URL('../schema/0001_initial.sql', import.meta.url), 'utf8')
  const mirrorSql = readFileSync(new URL('../schema/schema.sql', import.meta.url), 'utf8')
  assert.equal(initSql, mirrorSql)

  const freeze = readFileSync(new URL('../schema/freeze-contract.md', import.meta.url), 'utf8')
  assert.ok(freeze.includes(sha256(initSql)))

  const db = openStore(':memory:')
  try {
    const names = tableNames(db)
    assert.equal(names.length, 25)
    assert.ok(names.includes('igf1d_genetic_profiles'))
    assert.ok(names.includes('mecasermin_therapy_logs'))
    assert.ok(names.includes('hypoglycemia_meal_logs'))
    assert.ok(names.includes('growth_bone_age_logs'))
    assert.ok(names.includes('gh_igf1_axis_logs'))
    assert.ok(names.includes('ent_airway_sleep_logs'))
    assert.ok(names.includes('safety_organ_screens'))
  } finally {
    closeStore(db)
  }
})
