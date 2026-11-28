/**
 * 小素宝 IgfPal · 真实 SQLite 持久化层（对应 schema/schema.sql & 0001_initial.sql）
 *
 * 硬约束：
 *  1. 迁移只增不改（schema/00*.sql 按编号执行并记录 sha256 账本）；
 *  2. 裸 SELECT 一律 ORDER BY rowid 保证读序确定；
 *  3. 演示种子直接同源读取 public/demo-data.js（开发态回退 prototypes/v0.1/demo-data.js），杜绝两套数据漂移；
 *  4. 三出口私密隔离走 lib/privacy.mjs 的 filterPublicRecords / stripPrivateFromBootstrap；
 *  5. 全部事实写入支持版本字段 ver，新建真实档案写 is_demo = 0 与陈小素/李小瑞演示档案并存。
 */
import { DatabaseSync } from 'node:sqlite'
import { readFileSync, readdirSync, existsSync, mkdirSync } from 'node:fs'
import { createHash } from 'node:crypto'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { runInNewContext } from 'node:vm'
import { filterPublicRecords, stripPrivateFromBootstrap, countPrivateRecords } from './privacy.mjs'

const HERE = dirname(fileURLToPath(import.meta.url))
export const ROOT_DIR = join(HERE, '..')
export const SCHEMA_DIR = join(ROOT_DIR, 'schema')

export function migrationFiles(dir = SCHEMA_DIR) {
  if (!existsSync(dir)) return []
  return readdirSync(dir).filter((f) => /^\d{4}_.*\.sql$/.test(f)).sort()
}

export function sha256(text) {
  return createHash('sha256').update(text).digest('hex')
}

export function openStore(file) {
  if (file !== ':memory:') mkdirSync(dirname(file), { recursive: true })
  const db = new DatabaseSync(file)
  db.exec('PRAGMA foreign_keys = ON;')
  db.exec('PRAGMA journal_mode = WAL;')
  migrate(db)
  return db
}

export function migrate(db, dir = SCHEMA_DIR) {
  db.exec(`CREATE TABLE IF NOT EXISTS schema_migrations (
    migration TEXT PRIMARY KEY,
    sha256 TEXT NOT NULL,
    applied_at TEXT NOT NULL DEFAULT (datetime('now'))
  );`)
  const applied = new Set(
    db.prepare('SELECT migration FROM schema_migrations ORDER BY rowid').all().map((r) => r.migration),
  )
  const files = migrationFiles(dir)
  let ran = 0
  for (const f of files) {
    if (applied.has(f)) continue
    const sql = readFileSync(join(dir, f), 'utf8')
    db.exec('BEGIN')
    try {
      db.exec(sql)
      db.prepare('INSERT INTO schema_migrations (migration, sha256) VALUES (?,?)').run(f, sha256(sql))
      db.exec('COMMIT')
      ran += 1
    } catch (error) {
      db.exec('ROLLBACK')
      throw new Error(`迁移 ${f} 失败：${error.message}`)
    }
  }
  return { ran, total: files.length }
}

export function closeStore(db) {
  try { db?.close?.() } catch { /* 已关闭 */ }
}

export function tableNames(db) {
  return db.prepare(`SELECT name FROM sqlite_master WHERE type='table'
    AND name NOT LIKE 'sqlite_%' AND name <> 'schema_migrations' ORDER BY name`).all().map((r) => r.name)
}

let _cachedSeed = null
export function loadDemoSeed() {
  if (_cachedSeed) return _cachedSeed
  const cands = [
    join(ROOT_DIR, 'public', 'demo-data.js'),
    join(ROOT_DIR, 'prototypes', 'v0.1', 'demo-data.js'),
  ]
  const file = cands.find((p) => existsSync(p))
  if (!file) throw new Error('找不到 demo-data.js（既无 public/ 也无 prototypes/v0.1/）')
  const code = readFileSync(file, 'utf8')
  const sandbox = { window: {} }
  sandbox.globalThis = sandbox.window
  runInNewContext(code, sandbox, { filename: file })
  if (!sandbox.window.DEMO_DATA) throw new Error('demo-data.js 未导出 DEMO_DATA')
  _cachedSeed = sandbox.window.DEMO_DATA
  return _cachedSeed
}

export function hasDemoData(db) {
  const row = db.prepare('SELECT COUNT(*) AS n FROM subjects WHERE is_demo = 1').get()
  return Number(row?.n || 0) > 0
}

const CHILD_TABLES = [
  'lab_results', 'igf1d_genetic_profiles', 'mecasermin_therapy_logs', 'hypoglycemia_meal_logs',
  'growth_bone_age_logs', 'gh_igf1_axis_logs', 'ent_airway_sleep_logs',
  'safety_organ_screens', 'feelings_logs', 'visit_prep_items', 'trials_matches',
  'viewpoints', 'reports', 'hospitals', 'documents', 'meds', 'profile_facts',
  'section_titles', 'metric_group_titles',
]

export const DEFAULT_METRIC_GROUPS = [
  { key: 'auxology_height_sds', title: '1. 身高 SDS 与重度矮小追赶' },
  { key: 'growth_velocity_bone_age', title: '2. 年化生长速率 GV 与骨龄成熟' },
  { key: 'igf_axis_resistance_labs', title: '3. 血清 IGF-1 / IGFBP-3 与高 GH 谱' },
  { key: 'mecasermin_meal_sync', title: '4. 替卡生 BID 餐后 20 分钟同步' },
  { key: 'hypoglycemia_glucose_guard', title: '5. 指尖血糖防线与低血糖日志' },
  { key: 'ent_tonsillar_sleep_otitis', title: '6. 扁桃体腺样体睡眠与中耳炎' },
  { key: 'cardiometabolic_organ_safety', title: '7. 心肌厚度与糖脂代谢随访' },
  { key: 'immune_pulmonary_stat5b', title: '8. STAT5B 免疫与肺功能随访' },
  { key: 'orthopedic_icp_injection_site', title: '9. 骨科脊柱与注射部位轮换' },
]

export function seedDemoData(db, { force = false } = {}) {
  if (!force && hasDemoData(db)) {
    const n = db.prepare('SELECT COUNT(*) AS n FROM subjects').get().n
    return { skipped: true, profiles: Number(n) }
  }
  const seed = loadDemoSeed()
  db.exec('BEGIN')
  try {
    if (force) {
      const demoKeys = db.prepare('SELECT profile_key FROM subjects WHERE is_demo = 1 ORDER BY rowid').all().map((r) => r.profile_key)
      for (const k of demoKeys) {
        for (const t of CHILD_TABLES) db.prepare(`DELETE FROM ${t} WHERE profile_key = ?`).run(k)
        db.prepare('DELETE FROM subjects WHERE profile_key = ?').run(k)
      }
    }

    const insMetric = db.prepare(`INSERT OR REPLACE INTO metric_defs
      (key, title, category, unit, decimals, chart_mode, change_mode, color, ctcae_term, note, ord)
      VALUES (?,?,?,?,?,?,?,?,?,?,?)`)
    ;(seed.METRIC_DEFS || []).forEach((m, idx) => {
      insMetric.run(
        m.key, m.title, m.category, m.unit, m.decimals ?? 1,
        m.chartMode || 'curve', m.changeMode || 'pct',
        m.color || '#1e5a8a', m.ctcaeTerm ?? null, m.note ?? null, idx,
      )
    })

    const insSubject = db.prepare(`INSERT OR REPLACE INTO subjects
      (profile_key, name, age_years, meta, headline, anchor_date, anchor_label, action_plan, dash_keys, created_on, is_demo)
      VALUES (?,?,?,?,?,?,?,?,?,?,?)`)
    const insGroupTitle = db.prepare(`INSERT OR REPLACE INTO metric_group_titles
      (profile_key, category, title, ord) VALUES (?,?,?,?)`)
    const insGenetic = db.prepare(`INSERT INTO igf1d_genetic_profiles
      (profile_key, specimen_date, gene_symbol_text, variant_verbatim_text, inheritance_origin_text,
       gh_resistance_text, prior_rhgh_trial_text, caregiver_proxy_text,
       report_org, report_ref, is_private, ver, created_on)
      VALUES (?,?,?,?,?,?,?,?,?,?,0,1,?)`)
    const insTherapy = db.prepare(`INSERT INTO mecasermin_therapy_logs
      (profile_key, course_kind, title, regimen_text, start_date, end_date, adherence_pct,
       meal_sync_rate_pct, missed_hold_count, site_rotation_note, status_text, org, note, is_private, ver, created_on)
      VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,0,1,?)`)
    const insHypo = db.prepare(`INSERT INTO hypoglycemia_meal_logs
      (profile_key, logged_on, timepoint_label, hypoglycemia_meal_sync_lvl, fingerstick_min_mmol,
       hypo_events_month, meal_window_min, carb_rescue_note, igf1_paired_val, recorder_org, note, is_private, ver, created_on)
      VALUES (?,?,?,?,?,?,?,?,?,?,?,0,1,?)`)
    const insLab = db.prepare(`INSERT INTO lab_results
      (profile_key, metric_key, measured_on, care_phase, value, value_text, unit, ref_low, ref_high, method, org, report_id, is_private, note, ver)
      VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?,1)`)
    const insGrowth = db.prepare(`INSERT INTO growth_bone_age_logs
      (profile_key, measured_on, height_mode, height_cm, height_sds, growth_velocity_cm_yr, catchup_velocity_lvl,
       weight_kg, bmi_sds, bone_age_years, ba_minus_ca_years, growth_bone_note, org, note, is_private, ver)
      VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,1)`)
    const insAxis = db.prepare(`INSERT INTO gh_igf1_axis_logs
      (profile_key, tested_on, test_kind, basal_peak_gh_ng_ml, serum_igf1_ng_ml, igf1_sds,
       igfbp3_ug_ml, fasting_insulin_uiu, generation_test_note, org, note, is_private, ver)
      VALUES (?,?,?,?,?,?,?,?,?,?,?,?,1)`)
    const insEnt = db.prepare(`INSERT INTO ent_airway_sleep_logs
      (profile_key, assessed_on, tonsillar_airway_lvl, sleep_ahi_events_hr, night_min_spo2_pct,
       otitis_episodes_6m, tonsillar_ent_note, next_due_note, org, note, is_private, ver)
      VALUES (?,?,?,?,?,?,?,?,?,?,?,1)`)
    const insSafety = db.prepare(`INSERT INTO safety_organ_screens
      (profile_key, screened_on, organ_track, lipohypertrophy_mm, headache_days_month, heart_lvmi_gm2,
       fundus_neuro_note, skeletal_cardio_note, next_due_note, org, note, is_private, ver)
      VALUES (?,?,?,?,?,?,?,?,?,?,?,?,1)`)
    const insMed = db.prepare(`INSERT INTO meds
      (profile_key, name, schedule_text, since_on, note, is_private, ver)
      VALUES (?,?,?,?,?,?,1)`)
    const insVisit = db.prepare(`INSERT INTO visit_prep_items
      (profile_key, item_kind, content, source_ref, selected_for_export, added_on, answered_on, is_private, ver)
      VALUES (?,?,?,?,?,?,?,?,1)`)
    const insFeel = db.prepare(`INSERT INTO feelings_logs
      (profile_key, kind, noted_on, topic, body, author, is_private, ver)
      VALUES (?,?,?,?,?,?,?,1)`)
    const insReport = db.prepare(`INSERT INTO reports
      (profile_key, report_key, title, kind, reported_on, source_state, key_finding, is_private, ver, created_on)
      VALUES (?,?,?,?,?,?,?,?,1,?)`)
    const insDoc = db.prepare(`INSERT INTO documents
      (profile_key, name, doc_type, doc_date, state, file_path, is_private, created_on)
      VALUES (?,?,?,?,?,?,?,?)`)
    const insHosp = db.prepare(`INSERT INTO hospitals
      (profile_key, name, dept, contact, ver, created_on)
      VALUES (?,?,?,?,?,?)`)
    const insTrial = db.prepare(`INSERT OR REPLACE INTO trials_matches
      (profile_key, nct_id, record_id, snapshot_date, tier_label, matched_count, checked_count, unknown_count,
       evidence_json, status_note, is_saved, user_track_state, saved_on, note)
      VALUES (?,?,?,?,?,?,?,?,?,?,1,'准备问',?,NULL)`)
    const insFact = db.prepare(`INSERT OR REPLACE INTO profile_facts
      (profile_key, fact_key, fact_value, fact_date, is_private, ver)
      VALUES (?,?,?,?,0,1)`)

    const groups = Array.isArray(seed.METRIC_GROUPS) && seed.METRIC_GROUPS.length ? seed.METRIC_GROUPS : DEFAULT_METRIC_GROUPS

    for (const p of seed.profiles || []) {
      const dashKeys = Array.isArray(p.dashKeys) && p.dashKeys.length
        ? p.dashKeys
        : ['HEIGHT_SDS', 'GROWTH_VELOCITY_CM_YR', 'HYPOGLYCEMIA_MEAL_SYNC_GRADE', 'TONSILLAR_AIRWAY_SLEEP_GRADE']
      insSubject.run(
        p.id, p.name, p.ageYears ?? null, p.tag ?? null, p.headline ?? null,
        p.anchorDate ?? null, p.anchorLabel ?? null, p.actionPlan ?? null,
        JSON.stringify(dashKeys), seed.TODAY, p.isDemo ? 1 : 0,
      )
      groups.forEach((g, idx) => insGroupTitle.run(p.id, g.key, g.title, idx))

      if (p.igf1dRecord && p.igf1dRecord.geneSymbolText) {
        const gp = p.igf1dRecord
        insGenetic.run(
          p.id, gp.specimenDate ?? null, gp.geneSymbolText || '', gp.variantVerbatimText || '',
          gp.inheritanceOriginText ?? null, gp.ghResistanceText ?? null, gp.priorRhghTrialText ?? null,
          gp.caregiverProxyText ?? null, gp.reportOrg ?? null, gp.reportRef ?? null, seed.TODAY,
        )
        if (gp.subtypeLabel) insFact.run(p.id, 'igf1d_subtype_label', gp.subtypeLabel, seed.TODAY)
      }
      for (const hm of p.hypoglycemiaMealLogs || []) {
        insHypo.run(
          p.id, hm.loggedOn, hm.timepointLabel || 'followup', hm.hypoglycemiaMealSyncGrade ?? null,
          hm.fingerstickMinMmol ?? null, hm.hypoEventsMonth ?? null, hm.mealWindowMin ?? null,
          hm.carbRescueNote ?? null, hm.igf1PairedVal ?? null, hm.recorderOrg ?? null, hm.note ?? null, seed.TODAY,
        )
      }
      for (const t of p.treatments || []) {
        insTherapy.run(
          p.id, t.courseKind, t.title, t.regimenText ?? null, t.startDate, t.endDate ?? null,
          t.adherencePct ?? null, t.mealSyncRatePct ?? null, t.missedHoldCount ?? null,
          t.siteRotationNote ?? null, t.statusText ?? null, t.org ?? null, t.note ?? null, seed.TODAY,
        )
      }
      for (const l of p.labs || []) {
        insLab.run(
          p.id, l.metricKey, l.date ?? null, l.carePhase ?? null, l.value ?? null, l.valueText ?? null,
          l.unit ?? null, l.refLow ?? null, l.refHigh ?? null, l.method ?? null,
          l.org ?? null, l.reportId ?? null, l.private ? 1 : 0, l.note ?? null,
        )
      }
      for (const gb of p.growthBoneAgeLogs || []) {
        insGrowth.run(
          p.id, gb.measuredOn, gb.heightMode || '站位身高（2岁后独立可比组）', gb.heightCm ?? null,
          gb.heightSds ?? null, gb.growthVelocityCmYr ?? null, gb.catchupVelocityGrade ?? null,
          gb.weightKg ?? null, gb.bmiSds ?? null, gb.boneAgeYears ?? null, gb.baMinusCaYears ?? null,
          gb.growthBoneNote ?? null, gb.org ?? null, gb.note ?? null, gb.private ? 1 : 0,
        )
      }
      for (const ax of p.ghIgf1AxisLogs || []) {
        insAxis.run(
          p.id, ax.testedOn, ax.testKind || 'followup_trough_peak', ax.basalPeakGhNgMl ?? null,
          ax.serumIgf1NgMl ?? null, ax.igf1Sds ?? null, ax.igfbp3UgMl ?? null,
          ax.fastingInsulinUiu ?? null, ax.generationTestNote ?? null, ax.org ?? null, ax.note ?? null, ax.private ? 1 : 0,
        )
      }
      for (const ent of p.entAirwaySleepLogs || []) {
        insEnt.run(
          p.id, ent.assessedOn, ent.tonsillarAirwayGrade ?? null, ent.sleepAhiEventsHr ?? null,
          ent.nightMinSpo2Pct ?? null, ent.otitisEpisodes6m ?? null, ent.tonsillarEntNote ?? null,
          ent.nextDueNote ?? null, ent.org ?? null, ent.note ?? null, ent.private ? 1 : 0,
        )
      }
      for (const sf of p.safetyOrganScreens || []) {
        insSafety.run(
          p.id, sf.screenedOn, sf.organTrack || 'injection_site', sf.lipohypertrophyMm ?? null,
          sf.headacheDaysMonth ?? null, sf.heartLvmiGm2 ?? null, sf.fundusNeuroNote ?? null,
          sf.skeletalCardioNote ?? null, sf.nextDueNote ?? null, sf.org ?? null, sf.note ?? null, sf.private ? 1 : 0,
        )
      }
      for (const m of p.meds || []) {
        insMed.run(p.id, m.name, m.schedule ?? null, m.since ?? null, m.note ?? null, m.private ? 1 : 0)
      }
      for (const v of p.visitPrep || []) {
        insVisit.run(
          p.id, v.kind || 'question', v.content, v.sourceRef ?? null,
          v.selectedForExport === false ? 0 : 1, v.addedOn ?? seed.TODAY, v.answeredOn ?? null, v.private ? 1 : 0,
        )
      }
      for (const f of p.feelings || []) {
        insFeel.run(p.id, f.kind || 'feel', f.notedOn, f.topic ?? null, f.body, f.author ?? '代记家长', f.private === false ? 0 : 1)
      }
      for (const r of p.reports || []) {
        insReport.run(p.id, r.reportKey ?? null, r.title, r.kind ?? null, r.reportedOn ?? null, r.sourceState ?? '原件已登记', r.keyFinding ?? null, r.private ? 1 : 0, seed.TODAY)
      }
      for (const d of p.docs || []) {
        insDoc.run(p.id, d.name, d.docType ?? null, d.docDate ?? null, d.state ?? '已登记', d.filePath ?? null, d.private ? 1 : 0, seed.TODAY)
      }
      for (const h of p.hospitals || []) {
        insHosp.run(p.id, h.name, h.dept ?? null, h.contact ?? null, 1, seed.TODAY)
      }
      for (const tr of p.savedTrials || []) {
        insTrial.run(
          p.id, tr.nctId, tr.recordId || `CTGOV:${tr.nctId}`, seed.TODAY,
          tr.tierLabel || '字段都对得上', tr.matchedCount ?? 3, tr.checkedCount ?? 3, tr.unknownCount ?? 1,
          JSON.stringify(tr.evidence || []), tr.statusNote || '登记状态，未核实', seed.TODAY,
        )
      }
    }

    db.exec('COMMIT')
    return { skipped: false, profiles: (seed.profiles || []).length }
  } catch (error) {
    db.exec('ROLLBACK')
    throw error
  }
}

export function readMetricDefs(db) {
  return db.prepare('SELECT * FROM metric_defs ORDER BY ord, rowid').all().map((r) => ({
    key: r.key,
    title: r.title,
    category: r.category,
    unit: r.unit,
    decimals: r.decimals,
    chartMode: r.chart_mode,
    discrete: r.chart_mode === 'dots' || r.chart_mode === 'discrete_node',
    changeMode: r.change_mode,
    color: r.color,
    ctcaeTerm: r.ctcae_term,
    note: r.note,
  }))
}

export function readMetricGroups(db) {
  const rows = db.prepare('SELECT DISTINCT category, title, ord FROM metric_group_titles ORDER BY ord, rowid').all()
  if (!rows.length) return DEFAULT_METRIC_GROUPS
  const seen = new Set()
  const out = []
  for (const r of rows) {
    if (seen.has(r.category)) continue
    seen.add(r.category)
    out.push({ key: r.category, title: r.title })
  }
  return out
}

export function readSubject(db, profileKey) {
  const s = db.prepare('SELECT * FROM subjects WHERE profile_key = ?').get(profileKey)
  if (!s) return null
  const parseJson = (str, fallback) => { try { return str ? JSON.parse(str) : fallback } catch { return fallback } }
  const genRow = db.prepare('SELECT * FROM igf1d_genetic_profiles WHERE profile_key = ? ORDER BY rowid DESC LIMIT 1').get(profileKey)
  const subtypeFact = db.prepare("SELECT fact_value FROM profile_facts WHERE profile_key = ? AND fact_key = 'igf1d_subtype_label' ORDER BY ver DESC LIMIT 1").get(profileKey)
  const igf1dRecord = genRow ? {
    specimenDate: genRow.specimen_date,
    geneSymbolText: genRow.gene_symbol_text,
    variantVerbatimText: genRow.variant_verbatim_text,
    inheritanceOriginText: genRow.inheritance_origin_text,
    ghResistanceText: genRow.gh_resistance_text,
    priorRhghTrialText: genRow.prior_rhgh_trial_text,
    caregiverProxyText: genRow.caregiver_proxy_text,
    reportOrg: genRow.report_org,
    reportRef: genRow.report_ref,
    subtypeLabel: subtypeFact?.fact_value || genRow.gene_symbol_text || '',
  } : null

  const hypoglycemiaMealLogs = db.prepare('SELECT * FROM hypoglycemia_meal_logs WHERE profile_key = ? ORDER BY logged_on, rowid').all(profileKey).map((r) => ({
    id: r.id,
    loggedOn: r.logged_on,
    timepointLabel: r.timepoint_label,
    hypoglycemiaMealSyncGrade: r.hypoglycemia_meal_sync_lvl,
    fingerstickMinMmol: r.fingerstick_min_mmol,
    hypoEventsMonth: r.hypo_events_month,
    mealWindowMin: r.meal_window_min,
    carbRescueNote: r.carb_rescue_note,
    igf1PairedVal: r.igf1_paired_val,
    recorderOrg: r.recorder_org,
    note: r.note,
    private: Boolean(r.is_private),
  }))

  const treatments = db.prepare('SELECT * FROM mecasermin_therapy_logs WHERE profile_key = ? ORDER BY start_date, rowid').all(profileKey).map((r) => ({
    id: r.id,
    courseKind: r.course_kind,
    title: r.title,
    regimenText: r.regimen_text,
    startDate: r.start_date,
    endDate: r.end_date,
    adherencePct: r.adherence_pct,
    mealSyncRatePct: r.meal_sync_rate_pct,
    missedHoldCount: r.missed_hold_count,
    siteRotationNote: r.site_rotation_note,
    statusText: r.status_text,
    org: r.org,
    note: r.note,
    private: Boolean(r.is_private),
  }))

  const labs = db.prepare('SELECT * FROM lab_results WHERE profile_key = ? ORDER BY measured_on, rowid').all(profileKey).map((r) => ({
    id: r.id,
    metricKey: r.metric_key,
    date: r.measured_on,
    carePhase: r.care_phase,
    value: r.value,
    valueText: r.value_text,
    unit: r.unit,
    refLow: r.ref_low,
    refHigh: r.ref_high,
    method: r.method,
    org: r.org,
    reportId: r.report_id,
    private: Boolean(r.is_private),
    note: r.note,
  }))

  const growthBoneAgeLogs = db.prepare('SELECT * FROM growth_bone_age_logs WHERE profile_key = ? ORDER BY measured_on, rowid').all(profileKey).map((r) => ({
    id: r.id,
    measuredOn: r.measured_on,
    heightMode: r.height_mode,
    heightCm: r.height_cm,
    heightSds: r.height_sds,
    growthVelocityCmYr: r.growth_velocity_cm_yr,
    catchupVelocityGrade: r.catchup_velocity_lvl,
    weightKg: r.weight_kg,
    bmiSds: r.bmi_sds,
    boneAgeYears: r.bone_age_years,
    baMinusCaYears: r.ba_minus_ca_years,
    growthBoneNote: r.growth_bone_note,
    org: r.org,
    note: r.note,
    private: Boolean(r.is_private),
  }))

  const ghIgf1AxisLogs = db.prepare('SELECT * FROM gh_igf1_axis_logs WHERE profile_key = ? ORDER BY tested_on, rowid').all(profileKey).map((r) => ({
    id: r.id,
    testedOn: r.tested_on,
    testKind: r.test_kind,
    basalPeakGhNgMl: r.basal_peak_gh_ng_ml,
    serumIgf1NgMl: r.serum_igf1_ng_ml,
    igf1Sds: r.igf1_sds,
    igfbp3UgMl: r.igfbp3_ug_ml,
    fastingInsulinUiu: r.fasting_insulin_uiu,
    generationTestNote: r.generation_test_note,
    org: r.org,
    note: r.note,
    private: Boolean(r.is_private),
  }))

  const entAirwaySleepLogs = db.prepare('SELECT * FROM ent_airway_sleep_logs WHERE profile_key = ? ORDER BY assessed_on, rowid').all(profileKey).map((r) => ({
    id: r.id,
    assessedOn: r.assessed_on,
    tonsillarAirwayGrade: r.tonsillar_airway_lvl,
    sleepAhiEventsHr: r.sleep_ahi_events_hr,
    nightMinSpo2Pct: r.night_min_spo2_pct,
    otitisEpisodes6m: r.otitis_episodes_6m,
    tonsillarEntNote: r.tonsillar_ent_note,
    nextDueNote: r.next_due_note,
    org: r.org,
    note: r.note,
    private: Boolean(r.is_private),
  }))

  const safetyOrganScreens = db.prepare('SELECT * FROM safety_organ_screens WHERE profile_key = ? ORDER BY screened_on, rowid').all(profileKey).map((r) => ({
    id: r.id,
    screenedOn: r.screened_on,
    organTrack: r.organ_track,
    lipohypertrophyMm: r.lipohypertrophy_mm,
    headacheDaysMonth: r.headache_days_month,
    heartLvmiGm2: r.heart_lvmi_gm2,
    fundusNeuroNote: r.fundus_neuro_note,
    skeletalCardioNote: r.skeletal_cardio_note,
    nextDueNote: r.next_due_note,
    org: r.org,
    note: r.note,
    private: Boolean(r.is_private),
  }))

  const meds = db.prepare('SELECT * FROM meds WHERE profile_key = ? ORDER BY rowid').all(profileKey).map((r) => ({
    id: r.id,
    name: r.name,
    schedule: r.schedule_text,
    since: r.since_on,
    note: r.note,
    private: Boolean(r.is_private),
  }))

  const visitPrep = db.prepare('SELECT * FROM visit_prep_items WHERE profile_key = ? ORDER BY rowid').all(profileKey).map((r) => ({
    id: r.id,
    kind: r.item_kind,
    content: r.content,
    sourceRef: r.source_ref,
    selectedForExport: Boolean(r.selected_for_export),
    addedOn: r.added_on,
    answeredOn: r.answered_on,
    private: Boolean(r.is_private),
  }))

  const feelings = db.prepare('SELECT * FROM feelings_logs WHERE profile_key = ? ORDER BY noted_on DESC, rowid DESC').all(profileKey).map((r) => ({
    id: r.id,
    kind: r.kind,
    notedOn: r.noted_on,
    topic: r.topic,
    body: r.body,
    author: r.author,
    private: Boolean(r.is_private),
  }))

  const reports = db.prepare('SELECT * FROM reports WHERE profile_key = ? ORDER BY reported_on DESC, rowid DESC').all(profileKey).map((r) => ({
    id: r.id,
    reportKey: r.report_key,
    title: r.title,
    kind: r.kind,
    reportedOn: r.reported_on,
    sourceState: r.source_state,
    keyFinding: r.key_finding,
    private: Boolean(r.is_private),
  }))

  const docs = db.prepare('SELECT * FROM documents WHERE profile_key = ? ORDER BY doc_date DESC, rowid DESC').all(profileKey).map((r) => ({
    id: r.id,
    name: r.name,
    docType: r.doc_type,
    docDate: r.doc_date,
    state: r.state,
    filePath: r.file_path,
    private: Boolean(r.is_private),
  }))

  const hospitals = db.prepare('SELECT * FROM hospitals WHERE profile_key = ? ORDER BY rowid').all(profileKey).map((r) => ({
    id: r.id,
    name: r.name,
    dept: r.dept,
    contact: r.contact,
  }))

  const savedTrials = db.prepare('SELECT * FROM trials_matches WHERE profile_key = ? ORDER BY rowid').all(profileKey).map((r) => ({
    nctId: r.nct_id,
    recordId: r.record_id,
    snapshotDate: r.snapshot_date,
    tierLabel: r.tier_label,
    matchedCount: r.matched_count,
    checkedCount: r.checked_count,
    unknownCount: r.unknown_count,
    evidence: parseJson(r.evidence_json, []),
    statusNote: r.status_note,
    userTrackState: r.user_track_state,
    savedOn: r.saved_on,
  }))

  const profile = {
    id: s.profile_key,
    name: s.name,
    ageYears: s.age_years,
    tag: s.meta || '',
    headline: s.headline || '',
    anchorDate: s.anchor_date,
    anchorLabel: s.anchor_label || '',
    actionPlan: s.action_plan,
    dashKeys: parseJson(s.dash_keys, ['HEIGHT_SDS', 'GROWTH_VELOCITY_CM_YR', 'HYPOGLYCEMIA_MEAL_SYNC_GRADE', 'TONSILLAR_AIRWAY_SLEEP_GRADE']),
    isDemo: Boolean(s.is_demo),
    igf1dRecord,
    hypoglycemiaMealLogs,
    treatments,
    labs,
    growthBoneAgeLogs,
    ghIgf1AxisLogs,
    entAirwaySleepLogs,
    safetyOrganScreens,
    meds,
    visitPrep,
    feelings,
    reports,
    docs,
    hospitals,
    savedTrials,
  }
  profile.privateCount = countPrivateRecords(profile)
  return profile
}

export function readBootstrap(db) {
  const keys = db.prepare('SELECT profile_key FROM subjects ORDER BY is_demo DESC, rowid ASC').all().map((r) => r.profile_key)
  const profiles = keys.map((k) => readSubject(db, k)).filter(Boolean)
  const seed = (() => { try { return loadDemoSeed() } catch { return { TODAY: '2026-11-28' } } })()
  return {
    TODAY: seed.TODAY || '2026-11-28',
    METRIC_DEFS: readMetricDefs(db),
    METRIC_GROUPS: readMetricGroups(db),
    profiles,
  }
}

export function bootstrapForExit(db, exit = 'export') {
  const raw = readBootstrap(db)
  if (exit === 'raw') return raw
  return stripPrivateFromBootstrap(raw)
}

export function readDerivedStatus(db, profileKey, today = '2026-11-28') {
  const p = readSubject(db, profileKey)
  if (!p) return null
  const publicLabs = filterPublicRecords(p.labs)
  const latestByKey = {}
  for (const l of publicLabs) latestByKey[l.metricKey] = l
  const anchorDays = p.anchorDate ? Math.round((Date.parse(today + 'T00:00:00') - Date.parse(p.anchorDate + 'T00:00:00')) / 86400000) : null
  return {
    profileKey: p.id,
    name: p.name,
    anchorDate: p.anchorDate,
    anchorDays,
    privateCount: countPrivateRecords(p),
    latest: latestByKey,
  }
}

export function listSubjects(db) {
  return db.prepare('SELECT profile_key, name, age_years, meta, is_demo, created_on FROM subjects ORDER BY is_demo DESC, rowid ASC').all()
}

export function createSubject(db, input = {}) {
  const name = String(input.name || '').trim()
  if (!name) throw new Error('患儿姓名/称呼不能为空')
  const key = String(input.profileKey || ('igf1d-' + Date.now().toString(36))).replace(/[^a-zA-Z0-9_-]/g, '')
  const today = new Date().toISOString().slice(0, 10)
  const ageYears = input.ageYears != null && input.ageYears !== '' ? Number(input.ageYears) : null
  const meta = String(input.meta || input.tag || '新建原发性 IGF-1 缺乏症（PIGFD）家长代记随访档案').trim()
  const headline = String(input.headline || `${name} 的本机家长代记随访档案，可在各模块陆续登记 GHR/STAT5B/IGF1/IGFALS 基因报告原文、替卡生餐后 20 分钟内注射防低血糖日志、身高 SDS 与年化生长速率 GV 及耳鼻喉睡眠呼吸随访。`).trim()
  const anchorDate = input.anchorDate ? String(input.anchorDate).trim() : today
  const anchorLabel = String(input.anchorLabel || '首次建档随访起点').trim()

  db.prepare(`INSERT INTO subjects
    (profile_key, name, age_years, meta, headline, anchor_date, anchor_label, action_plan, dash_keys, created_on, is_demo)
    VALUES (?,?,?,?,?,?,?,NULL,?,?,0)`)
    .run(key, name, Number.isFinite(ageYears) ? ageYears : null, meta, headline, anchorDate, anchorLabel, JSON.stringify(['HEIGHT_SDS', 'GROWTH_VELOCITY_CM_YR', 'HYPOGLYCEMIA_MEAL_SYNC_GRADE', 'TONSILLAR_AIRWAY_SLEEP_GRADE']), today)

  const insGroupTitle = db.prepare('INSERT OR REPLACE INTO metric_group_titles (profile_key, category, title, ord) VALUES (?,?,?,?)')
  DEFAULT_METRIC_GROUPS.forEach((g, idx) => insGroupTitle.run(key, g.key, g.title, idx))

  if (input.geneSymbolText || input.variantVerbatimText || input.caregiverProxyText) {
    db.prepare(`INSERT INTO igf1d_genetic_profiles
      (profile_key, specimen_date, gene_symbol_text, variant_verbatim_text, inheritance_origin_text, caregiver_proxy_text, created_on)
      VALUES (?,?,?,?,?,?,?)`)
      .run(key, anchorDate, String(input.geneSymbolText || 'GHR / STAT5B / IGF1 / IGFALS 待补充'), String(input.variantVerbatimText || '待补充基因报告原文'), input.inheritanceOriginText ?? null, input.caregiverProxyText ?? null, today)
  }
  return { ok: true, profileKey: key, profile: readSubject(db, key) }
}

export function deleteSubject(db, profileKey) {
  const key = String(profileKey || '').trim()
  if (!key) throw new Error('缺少 profileKey')
  const row = db.prepare('SELECT is_demo FROM subjects WHERE profile_key = ?').get(key)
  if (!row) throw new Error('档案不存在：' + key)
  db.exec('BEGIN')
  try {
    for (const t of CHILD_TABLES) db.prepare(`DELETE FROM ${t} WHERE profile_key = ?`).run(key)
    const batches = db.prepare('SELECT id FROM import_batches WHERE profile_key = ?').all(key).map((b) => b.id)
    for (const bid of batches) {
      db.prepare('DELETE FROM import_conflicts WHERE batch_id = ?').run(bid)
      db.prepare('DELETE FROM import_candidates WHERE batch_id = ?').run(bid)
    }
    db.prepare('DELETE FROM import_batches WHERE profile_key = ?').run(key)
    db.prepare('DELETE FROM subjects WHERE profile_key = ?').run(key)
    db.exec('COMMIT')
    return { ok: true, deleted: key }
  } catch (error) {
    db.exec('ROLLBACK')
    throw error
  }
}

export function saveHospital(db, input = {}) {
  const key = String(input.profileKey || '').trim()
  const name = String(input.name || '').trim()
  if (!key || !name) throw new Error('缺少 profileKey 或医院名称')
  const today = new Date().toISOString().slice(0, 10)
  const info = db.prepare('INSERT INTO hospitals (profile_key, name, dept, contact, ver, created_on) VALUES (?,?,?,?,1,?)')
    .run(key, name, input.dept ? String(input.dept).trim() : null, input.contact ? String(input.contact).trim() : null, today)
  return { ok: true, id: Number(info.lastInsertRowid) }
}

export function addRecord(db, input = {}) {
  const kind = String(input.kind || '').trim()
  const key = String(input.profileKey || '').trim()
  const p = input.payload || {}
  if (!key) throw new Error('缺少 profileKey')
  if (!db.prepare('SELECT 1 FROM subjects WHERE profile_key = ?').get(key)) throw new Error('档案不存在：' + key)
  const today = new Date().toISOString().slice(0, 10)

  if (kind === 'lab') {
    const metricKey = String(p.metricKey || '').trim()
    if (!metricKey) throw new Error('缺少指标代码 metricKey')
    const val = p.value !== undefined && p.value !== null && p.value !== '' ? Number(p.value) : null
    const info = db.prepare(`INSERT INTO lab_results
      (profile_key, metric_key, measured_on, care_phase, value, value_text, unit, ref_low, ref_high, method, org, report_id, is_private, note, ver)
      VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?,1)`)
      .run(
        key, metricKey, p.date || today, p.carePhase || '随访期',
        Number.isFinite(val) ? val : null, p.valueText ?? null, p.unit ?? null,
        p.refLow != null ? Number(p.refLow) : null, p.refHigh != null ? Number(p.refHigh) : null,
        p.method || '手工登记', p.org || '家长代记', p.reportId ?? null, p.private ? 1 : 0, p.note ?? null,
      )
    return { ok: true, kind, id: Number(info.lastInsertRowid) }
  }

  if (kind === 'treatment' || kind === 'mecasermin_therapy') {
    const title = String(p.title || '').trim()
    if (!title) throw new Error('替卡生/干预历程名称不能为空')
    const info = db.prepare(`INSERT INTO mecasermin_therapy_logs
      (profile_key, course_kind, title, regimen_text, start_date, end_date, adherence_pct, meal_sync_rate_pct, missed_hold_count, site_rotation_note, status_text, org, note, is_private, ver, created_on)
      VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?,1,?)`)
      .run(
        key, p.courseKind || 'other', title, p.regimenText ?? null, p.startDate || today,
        p.endDate || null, p.adherencePct != null && p.adherencePct !== '' ? Number(p.adherencePct) : null,
        p.mealSyncRatePct != null && p.mealSyncRatePct !== '' ? Number(p.mealSyncRatePct) : null,
        p.missedHoldCount != null && p.missedHoldCount !== '' ? Number(p.missedHoldCount) : null,
        p.siteRotationNote ?? null, p.statusText || '在用中', p.org ?? null, p.note ?? null, p.private ? 1 : 0, today,
      )
    return { ok: true, kind, id: Number(info.lastInsertRowid) }
  }

  if (kind === 'hypoglycemia_meal') {
    const info = db.prepare(`INSERT INTO hypoglycemia_meal_logs
      (profile_key, logged_on, timepoint_label, hypoglycemia_meal_sync_lvl, fingerstick_min_mmol, hypo_events_month, meal_window_min, carb_rescue_note, igf1_paired_val, recorder_org, note, is_private, ver, created_on)
      VALUES (?,?,?,?,?,?,?,?,?,?,?,?,1,?)`)
      .run(
        key, p.loggedOn || today, p.timepointLabel || '日常餐注监测',
        p.hypoglycemiaMealSyncGrade != null && p.hypoglycemiaMealSyncGrade !== '' ? Number(p.hypoglycemiaMealSyncGrade) : null,
        p.fingerstickMinMmol != null && p.fingerstickMinMmol !== '' ? Number(p.fingerstickMinMmol) : null,
        p.hypoEventsMonth != null && p.hypoEventsMonth !== '' ? Number(p.hypoEventsMonth) : null,
        p.mealWindowMin != null && p.mealWindowMin !== '' ? Number(p.mealWindowMin) : null,
        p.carbRescueNote ?? null,
        p.igf1PairedVal != null && p.igf1PairedVal !== '' ? Number(p.igf1PairedVal) : null,
        p.recorderOrg || '家长代记', p.note ?? null, p.private ? 1 : 0, today,
      )
    return { ok: true, kind, id: Number(info.lastInsertRowid) }
  }

  if (kind === 'growth_bone_age') {
    const info = db.prepare(`INSERT INTO growth_bone_age_logs
      (profile_key, measured_on, height_mode, height_cm, height_sds, growth_velocity_cm_yr, catchup_velocity_lvl, weight_kg, bmi_sds, bone_age_years, ba_minus_ca_years, growth_bone_note, org, note, is_private, ver)
      VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,1)`)
      .run(
        key, p.measuredOn || today, p.heightMode || '站位身高（2岁后独立可比组）',
        p.heightCm != null && p.heightCm !== '' ? Number(p.heightCm) : null,
        p.heightSds != null && p.heightSds !== '' ? Number(p.heightSds) : null,
        p.growthVelocityCmYr != null && p.growthVelocityCmYr !== '' ? Number(p.growthVelocityCmYr) : null,
        p.catchupVelocityGrade != null && p.catchupVelocityGrade !== '' ? Number(p.catchupVelocityGrade) : null,
        p.weightKg != null && p.weightKg !== '' ? Number(p.weightKg) : null,
        p.bmiSds != null && p.bmiSds !== '' ? Number(p.bmiSds) : null,
        p.boneAgeYears != null && p.boneAgeYears !== '' ? Number(p.boneAgeYears) : null,
        p.baMinusCaYears != null && p.baMinusCaYears !== '' ? Number(p.baMinusCaYears) : null,
        p.growthBoneNote ?? null, p.org ?? null, p.note ?? null, p.private ? 1 : 0,
      )
    return { ok: true, kind, id: Number(info.lastInsertRowid) }
  }

  if (kind === 'gh_igf1_axis') {
    const info = db.prepare(`INSERT INTO gh_igf1_axis_logs
      (profile_key, tested_on, test_kind, basal_peak_gh_ng_ml, serum_igf1_ng_ml, igf1_sds, igfbp3_ug_ml, fasting_insulin_uiu, generation_test_note, org, note, is_private, ver)
      VALUES (?,?,?,?,?,?,?,?,?,?,?,?,1)`)
      .run(
        key, p.testedOn || today, p.testKind || 'followup_trough_peak',
        p.basalPeakGhNgMl != null && p.basalPeakGhNgMl !== '' ? Number(p.basalPeakGhNgMl) : null,
        p.serumIgf1NgMl != null && p.serumIgf1NgMl !== '' ? Number(p.serumIgf1NgMl) : null,
        p.igf1Sds != null && p.igf1Sds !== '' ? Number(p.igf1Sds) : null,
        p.igfbp3UgMl != null && p.igfbp3UgMl !== '' ? Number(p.igfbp3UgMl) : null,
        p.fastingInsulinUiu != null && p.fastingInsulinUiu !== '' ? Number(p.fastingInsulinUiu) : null,
        p.generationTestNote ?? null, p.org ?? null, p.note ?? null, p.private ? 1 : 0,
      )
    return { ok: true, kind, id: Number(info.lastInsertRowid) }
  }

  if (kind === 'ent_airway_sleep') {
    const info = db.prepare(`INSERT INTO ent_airway_sleep_logs
      (profile_key, assessed_on, tonsillar_airway_lvl, sleep_ahi_events_hr, night_min_spo2_pct, otitis_episodes_6m, tonsillar_ent_note, next_due_note, org, note, is_private, ver)
      VALUES (?,?,?,?,?,?,?,?,?,?,?,1)`)
      .run(
        key, p.assessedOn || today,
        p.tonsillarAirwayGrade != null && p.tonsillarAirwayGrade !== '' ? Number(p.tonsillarAirwayGrade) : null,
        p.sleepAhiEventsHr != null && p.sleepAhiEventsHr !== '' ? Number(p.sleepAhiEventsHr) : null,
        p.nightMinSpo2Pct != null && p.nightMinSpo2Pct !== '' ? Number(p.nightMinSpo2Pct) : null,
        p.otitisEpisodes6m != null && p.otitisEpisodes6m !== '' ? Number(p.otitisEpisodes6m) : null,
        p.tonsillarEntNote ?? null, p.nextDueNote ?? null, p.org ?? null, p.note ?? null, p.private ? 1 : 0,
      )
    return { ok: true, kind, id: Number(info.lastInsertRowid) }
  }

  if (kind === 'safety_organ') {
    const info = db.prepare(`INSERT INTO safety_organ_screens
      (profile_key, screened_on, organ_track, lipohypertrophy_mm, headache_days_month, heart_lvmi_gm2, fundus_neuro_note, skeletal_cardio_note, next_due_note, org, note, is_private, ver)
      VALUES (?,?,?,?,?,?,?,?,?,?,?,?,1)`)
      .run(
        key, p.screenedOn || today, p.organTrack || 'injection_site',
        p.lipohypertrophyMm != null && p.lipohypertrophyMm !== '' ? Number(p.lipohypertrophyMm) : null,
        p.headacheDaysMonth != null && p.headacheDaysMonth !== '' ? Number(p.headacheDaysMonth) : null,
        p.heartLvmiGm2 != null && p.heartLvmiGm2 !== '' ? Number(p.heartLvmiGm2) : null,
        p.fundusNeuroNote ?? null, p.skeletalCardioNote ?? null, p.nextDueNote ?? null, p.org ?? null, p.note ?? null, p.private ? 1 : 0,
      )
    return { ok: true, kind, id: Number(info.lastInsertRowid) }
  }

  if (kind === 'visit_prep') {
    const content = String(p.content || '').trim()
    if (!content) throw new Error('复诊问题内容不能为空')
    const info = db.prepare(`INSERT INTO visit_prep_items
      (profile_key, item_kind, content, source_ref, selected_for_export, added_on, answered_on, is_private, ver)
      VALUES (?,?,?,?,1,?,NULL,?,1)`)
      .run(key, p.itemKind || 'question', content, p.sourceRef ?? null, p.addedOn || today, p.private ? 1 : 0)
    return { ok: true, kind, id: Number(info.lastInsertRowid) }
  }

  if (kind === 'feeling') {
    const body = String(p.body || '').trim()
    if (!body) throw new Error('感受内容不能为空')
    const info = db.prepare(`INSERT INTO feelings_logs
      (profile_key, kind, noted_on, topic, body, author, is_private, ver)
      VALUES (?,?,?,?,?,?,?,1)`)
      .run(key, p.kind || 'feel', p.notedOn || today, p.topic ?? null, body, p.author || '代记家长', p.private === false ? 0 : 1)
    return { ok: true, kind, id: Number(info.lastInsertRowid) }
  }

  if (kind === 'med') {
    const name = String(p.name || '').trim()
    if (!name) throw new Error('药物名称不能为空')
    const info = db.prepare('INSERT INTO meds (profile_key, name, schedule_text, since_on, note, is_private, ver) VALUES (?,?,?,?,?,?,1)')
      .run(key, name, p.schedule ?? null, p.since || today, p.note ?? null, p.private ? 1 : 0)
    return { ok: true, kind, id: Number(info.lastInsertRowid) }
  }

  if (kind === 'doc') {
    const name = String(p.name || '').trim()
    if (!name) throw new Error('资料名称不能为空')
    const info = db.prepare('INSERT INTO documents (profile_key, name, doc_type, doc_date, state, file_path, is_private, created_on) VALUES (?,?,?,?,?,?,?,?)')
      .run(key, name, p.docType || '检查报告原件', p.docDate || today, p.state || '已登记', p.filePath ?? null, p.private ? 1 : 0, today)
    return { ok: true, kind, id: Number(info.lastInsertRowid) }
  }

  throw new Error('未知记录类型：' + kind)
}
