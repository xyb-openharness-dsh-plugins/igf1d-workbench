import test from 'node:test'
import assert from 'node:assert/strict'
import { openStore, closeStore, seedDemoData, readBootstrap, createSubject, deleteSubject, addRecord, saveHospital } from '../lib/db.mjs'

test('SQLite 演示播种（陈小素/李小瑞）、建档、新增 IGF1D 记录与删档闭环', () => {
  const db = openStore(':memory:')
  try {
    const seeded = seedDemoData(db)
    assert.equal(seeded.skipped, false)
    assert.equal(seeded.profiles, 2)

    const boot = readBootstrap(db)
    assert.equal(boot.METRIC_GROUPS.length, 9)
    assert.ok(boot.METRIC_DEFS.length >= 22)
    assert.equal(boot.profiles[0].id, 'profile-a')
    assert.equal(boot.profiles[0].name, '陈小素')
    assert.equal(boot.profiles[1].name, '李小瑞')
    assert.ok(boot.profiles[0].igf1dRecord.geneSymbolText.includes('GHR'))
    assert.ok(boot.profiles[1].igf1dRecord.geneSymbolText.includes('STAT5B'))

    const dotsKeys = boot.METRIC_DEFS.filter((d) => d.chartMode === 'dots').map((d) => d.key)
    assert.ok(dotsKeys.includes('HYPOGLYCEMIA_MEAL_SYNC_GRADE'))
    assert.ok(dotsKeys.includes('TONSILLAR_AIRWAY_SLEEP_GRADE'))
    assert.ok(dotsKeys.includes('GROWTH_CATCHUP_VELOCITY_GRADE'))

    const created = createSubject(db, { name: '周小安', ageYears: 5, tag: '5岁 · GHR 变异 · 妈妈代记', geneSymbolText: 'GHR', variantVerbatimText: 'c.589C>T' })
    assert.equal(created.ok, true)

    const r1 = addRecord(db, { kind: 'lab', profileKey: created.profileKey, payload: { metricKey: 'SERUM_IGF1_NG_ML', value: 118.5, unit: 'ng/mL' } })
    assert.equal(r1.ok, true)
    const r2 = addRecord(db, { kind: 'treatment', profileKey: created.profileKey, payload: { courseKind: 'mecasermin_bid', title: '替卡生 BID 随餐注射', startDate: '2026-11-20' } })
    assert.equal(r2.ok, true)
    const r3 = addRecord(db, { kind: 'hypoglycemia_meal', profileKey: created.profileKey, payload: { hypoglycemiaMealSyncGrade: 0, mealWindowMin: 12, fingerstickMinMmol: 4.8, hypoEventsMonth: 0, igf1PairedVal: 118.5 } })
    assert.equal(r3.ok, true)
    const r4 = saveHospital(db, { profileKey: created.profileKey, name: '国家儿童医学中心', dept: '小儿内分泌遗传代谢科' })
    assert.equal(r4.ok, true)

    const del = deleteSubject(db, created.profileKey)
    assert.equal(del.ok, true)
  } finally {
    closeStore(db)
  }
})
