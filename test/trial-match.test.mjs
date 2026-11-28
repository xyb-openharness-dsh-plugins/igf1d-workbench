import test from 'node:test'
import assert from 'node:assert/strict'
import '../prototypes/v0.1/trial-match.js'

const TM = globalThis.TRIAL_MATCH

test('临床试验粗筛纯函数（globalThis.TRIAL_MATCH）：PIGFD 正常匹配 + 健康人群/预防性疫苗硬性排除（pct: 0）', () => {
  assert.ok(TM && typeof TM.score === 'function' && typeof TM.items === 'function')

  const igf1dTrial = {
    title: 'Real-World Observational Study of Mecasermin (rhIGF-1) Meal-Sync Hypoglycemia Prevention in Pediatric Primary IGF-1 Deficiency',
    conditions: ['Severe Primary IGF-1 Deficiency (SPIGFD)', 'Laron Syndrome'],
    rawStudyType: 'OBSERVATIONAL',
    overallStatus: 'RECRUITING',
    hasChinaSite: true,
    healthyVolunteers: false,
    isIgf1dSpecific: true,
  }
  const sc1 = TM.score(igf1dTrial, { type: 'observational', region: 'china', subtype: 'igf1d_hypoglycemia_ent_safety' })
  assert.ok(sc1.pct >= 75)
  assert.equal(sc1.tier, '字段都对得上')

  const sc1b = TM.score(TM.items(igf1dTrial, { type: 'observational', region: 'china', subtype: 'igf1d_hypoglycemia_ent_safety' }))
  assert.equal(sc1b.pct, sc1.pct)
  assert.equal(sc1b.tier, '字段都对得上')

  const healthyTrial = {
    title: 'Phase 1 Safety and Immunogenicity Study of Preventive Vaccine in Healthy Volunteers',
    conditions: ['Healthy Volunteers', 'Primary IGF-1 Deficiency'],
    rawStudyType: 'INTERVENTIONAL',
    overallStatus: 'RECRUITING',
    hasChinaSite: true,
    healthyVolunteers: true,
  }
  const sc2 = TM.score(healthyTrial, { type: 'interventional', region: 'china', subtype: 'all' })
  assert.equal(sc2.pct, 0)
  assert.equal(sc2.tier, '硬性条件不满足')

  const nonIgf1d = {
    title: 'Study of Drug X in Unrelated Skin Dermatitis Patients',
    conditions: ['Dermatitis'],
    rawStudyType: 'INTERVENTIONAL',
    overallStatus: 'RECRUITING',
  }
  const sc3 = TM.score(nonIgf1d, { type: 'all', region: 'all', subtype: 'all' })
  assert.equal(sc3.pct, 0)
  assert.equal(sc3.tier, '硬性条件不满足')
})
