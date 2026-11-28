/**
 * MinerU 六部件（原发性胰岛素样生长因子-1 缺乏症 · 小素宝 IgfPal 版）：
 * 导入 → 队列 → 解析 → 候选（in_use=0）→ 家长核对入库 → 重复冲突分流。
 * Token 解析严格遵守「密钥文件先于环境变量」优先级；不落数据库、不进日志。
 */
import { readFileSync as readFileSyncFn, writeFileSync as writeFileSyncFn, mkdirSync, chmodSync } from 'node:fs'
import { homedir } from 'node:os'
import { join } from 'node:path'
import { readZip } from '../lib/zip.js'

export const MINERU_TOKEN_URL = 'https://mineru.net/apiManage/token'
export const SECRETS_FILE = '.secrets/mineru-token'

export function defaultTokenFile() {
  return join(homedir(), '.igf1d-workbench', 'mineru-token')
}

export function resolveToken({ readFileFn, env, tokenFile } = {}) {
  return resolveMineruToken({ readFileFn, env, tokenFile })
}

export function resolveMineruToken({ readFileFn, env, tokenFile } = {}) {
  const read = readFileFn || ((p) => { try { return readFileSyncFn(p, 'utf8') } catch { return null } })
  const secretFile = tokenFile || defaultTokenFile()
  const fromFile = read(secretFile)
  if (fromFile && typeof fromFile === 'string' && fromFile.trim()) return { source: 'file', token: fromFile.trim() }
  const fromEnv = env?.MINERU_TOKEN ?? process.env.MINERU_TOKEN
  if (fromEnv && String(fromEnv).trim()) return { source: 'env', token: String(fromEnv).trim() }
  return null
}

export function saveMineruToken(token, { writeFileFn, tokenFile } = {}) {
  const t = String(token || '').trim()
  if (!t) return { saved: false, reason: 'empty-token' }
  if (t.length > 4096) return { saved: false, reason: 'token-too-long' }
  const file = tokenFile || defaultTokenFile()
  const write = writeFileFn || ((p, s) => {
    mkdirSync(join(file, '..'), { recursive: true })
    writeFileSyncFn(p, s, 'utf8')
    try { chmodSync(p, 0o600) } catch { /* 权限收紧失败不阻塞 */ }
    return true
  })
  write(file, t)
  return { saved: true, path: file }
}

export function importFiles(files, { maxBytes = 50 * 1024 * 1024 } = {}) {
  const supported = ['.txt', '.md', '.csv', '.pdf', '.png', '.jpg', '.jpeg', '.webp', '.docx', '.xlsx']
  const accepted = []
  const rejected = []
  for (const f of files || []) {
    const name = String(f?.name || '')
    const ext = name.slice(name.lastIndexOf('.')).toLowerCase()
    if (!supported.includes(ext)) rejected.push({ name, reason: 'unsupported-type' })
    else if ((f?.size ?? 0) > maxBytes) rejected.push({ name, reason: 'too-large' })
    else accepted.push({ name, ext, size: f?.size ?? null, localOnly: ['.txt', '.md', '.csv'].includes(ext) })
  }
  return { batchId: 'batch-' + Date.now().toString(36), accepted, rejected }
}

export function enqueue(batch) {
  const jobs = (batch?.accepted || []).map((f, i) => ({
    jobId: `${batch.batchId}-${i}`,
    file: f.name,
    channel: f.localOnly ? 'local' : 'mineru-cloud',
    status: f.localOnly ? 'ready' : 'queued',
  }))
  return { batchId: batch?.batchId ?? null, jobs }
}

export function parseJob(job, { token } = {}) {
  if (job.channel === 'mineru-cloud' && !token) {
    return { ...job, status: 'needsSetup', reason: 'MINERU_TOKEN 未配置（设置页填 Token 后启用云解析）', tokenUrl: MINERU_TOKEN_URL }
  }
  return { ...job, status: job.status === 'ready' || token ? 'parsing' : job.status }
}

const NUM = /^[<>≥≤+-]?\s*\d+(?:\.\d+)?$/

export const METRIC_DICT = [
  { code: 'HEIGHT_CM', names: ['站位身高', '卧位身长', '身高', '身长', 'HEIGHT_CM'] },
  { code: 'HEIGHT_SDS', names: ['身高SDS', '身高标准差评分', 'Height SDS', 'HEIGHT_SDS'] },
  { code: 'WEIGHT_KG', names: ['体重', 'WEIGHT_KG'] },
  { code: 'BMI_SDS', names: ['BMI SDS', 'BMI_SDS'] },
  { code: 'GROWTH_VELOCITY_CM_YR', names: ['年化生长速率', '生长速率', 'GV', 'GROWTH_VELOCITY_CM_YR'] },
  { code: 'GROWTH_CATCHUP_VELOCITY_GRADE', names: ['生长追赶速率分级', '追赶速率分级', 'GROWTH_CATCHUP_VELOCITY_GRADE'] },
  { code: 'BONE_AGE_DELTA_YR', names: ['骨龄差值', 'BA-CA', '骨龄差', 'BONE_AGE_DELTA_YR'] },
  { code: 'SERUM_IGF1_NG_ML', names: ['血清IGF-1', '血清 IGF-1', 'IGF-1', 'SERUM_IGF1_NG_ML'] },
  { code: 'SERUM_IGF1_SDS', names: ['血清IGF-1 SDS', 'IGF-1 SDS', 'SERUM_IGF1_SDS'] },
  { code: 'SERUM_IGFBP3_UG_ML', names: ['血清IGFBP-3', '血清 IGFBP-3', 'IGFBP-3', 'SERUM_IGFBP3_UG_ML'] },
  { code: 'BASAL_GH_NG_ML', names: ['基础GH', '空腹基础GH', '血清生长激素', '血清GH', 'BASAL_GH_NG_ML'] },
  { code: 'POST_MEAL_INJECT_MINUTES', names: ['餐后注射间隔', '餐注间隔', 'POST_MEAL_INJECT_MINUTES'] },
  { code: 'MECASERMIN_BID_ADHERENCE_PCT', names: ['替卡生BID依从率', '替卡生依从率', 'MECASERMIN_BID_ADHERENCE_PCT'] },
  { code: 'MEAL_CARB_COMPLETION_PCT', names: ['餐食碳水完成率', '正餐碳水完成率', 'MEAL_CARB_COMPLETION_PCT'] },
  { code: 'PRE_MEAL_CAPILLARY_BG', names: ['餐前指尖血糖', '餐前血糖', 'PRE_MEAL_CAPILLARY_BG'] },
  { code: 'POST_INJECT_2H_BG', names: ['注射后2h血糖', '注后2小时血糖', '2h指尖血糖', '指尖血糖', 'POST_INJECT_2H_BG'] },
  { code: 'HYPOGLYCEMIA_MEAL_SYNC_GRADE', names: ['餐注同步与低血糖分级', '低血糖餐注同步分级', 'HYPOGLYCEMIA_MEAL_SYNC_GRADE'] },
  { code: 'SLEEP_AHI_EVENTS_HR', names: ['睡眠呼吸暂停低通气指数', '睡眠AHI', 'AHI', 'SLEEP_AHI_EVENTS_HR'] },
  { code: 'NOCTURNAL_SPO2_NADIR_PCT', names: ['夜间最低脉氧饱和度', '夜间最低SpO2', '最低SpO2', 'NOCTURNAL_SPO2_NADIR_PCT'] },
  { code: 'TONSILLAR_AIRWAY_SLEEP_GRADE', names: ['扁桃体气道睡眠分级', '扁桃体与睡眠呼吸分级', 'TONSILLAR_AIRWAY_SLEEP_GRADE'] },
  { code: 'ECHO_IVSD_MM', names: ['室间隔舒张末厚度', 'IVSd', 'ECHO_IVSD_MM'] },
  { code: 'FASTING_INSULIN_U_ML', names: ['空腹胰岛素', '胰岛素', 'FASTING_INSULIN_U_ML'] },
  { code: 'TOTAL_CHOLESTEROL_MMOL', names: ['血清总胆固醇', '总胆固醇', 'TC', 'TOTAL_CHOLESTEROL_MMOL'] },
  { code: 'SERUM_IGG_G_L', names: ['血清IgG', '免疫球蛋白G', 'IgG', 'SERUM_IGG_G_L'] },
  { code: 'PULMONARY_FVC_PCT_PRED', names: ['用力肺活量预计值', 'FVC%pred', '肺功能FVC', 'PULMONARY_FVC_PCT_PRED'] },
  { code: 'SPINE_COBB_ANGLE_DEG', names: ['脊柱Cobb角', 'Cobb角', 'SPINE_COBB_ANGLE_DEG'] },
  { code: 'INJECTION_ROTATION_SCORE_PCT', names: ['注射部位6区轮换率', '注射轮换率', 'INJECTION_ROTATION_SCORE_PCT'] },
]

export function parseLocalText(text, { dateHint } = {}) {
  const out = []
  let currentDate = dateHint ?? null
  const lines = String(text || '').split(/\r?\n/)
  for (const raw of lines) {
    const line = raw.trim()
    if (!line) continue
    const dm = line.match(/(\d{4}[-/年]\d{1,2}[-/月]\d{1,2})/)
    if (dm) {
      const parts = dm[1].replace(/年|月|\//g, '-').replace(/日/g, '').split('-')
      currentDate = `${parts[0]}-${parts[1].padStart(2, '0')}-${parts[2].padStart(2, '0')}`
    }
    for (const entry of METRIC_DICT) {
      let matchedLine = false
      for (const name of entry.names) {
        const re = new RegExp('(?:^|\\s|｜|\\|)' + name.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '\\s*[:：\\s]\\s*([<>≥≤+-]?\\s*\\d+(?:\\.\\d+)?)\\s*([a-zA-Z/\\u4e00-\\u9fa5%·°⁹²μ]+)?', 'i')
        const m = line.match(re)
        if (m && NUM.test(m[1])) {
          out.push({
            code: entry.code,
            matchedName: name,
            date: currentDate,
            valueText: m[1].trim(),
            unit: (m[2] || '').trim() || null,
            kind: 'metric',
          })
          matchedLine = true
          break
        }
      }
      if (matchedLine) break
    }
  }
  return out
}

export function extractObservationCandidates(text, dateHint = null) {
  return parseLocalText(text, { dateHint }).map((c) => {
    const num = Number(c.valueText.replace(/[<>≥≤\s]/g, ''))
    return {
      sourceLocator: `line:${c.matchedName}`,
      confidence: 0.9,
      payload: {
        metricCode: c.code,
        valueNum: num,
        valueRaw: c.valueText,
        comparator: /[<>≥≤]/.test(c.valueText) ? (c.valueText.includes('<') ? '<' : '>') : '=',
        unitRaw: c.unit,
        occurredAt: c.date ?? dateHint ?? null,
        sourceText: `${c.matchedName} ${c.valueText}${c.unit ? ' ' + c.unit : ''}`,
      },
    }
  }).filter((c) => Number.isFinite(c.payload.valueNum))
}

export function toCandidates(parsed) {
  return (parsed || []).map((c) => ({ ...c, inUse: 0 }))
}

export function describeMineruFailure(error) {
  const status = error?.status ?? error?.httpStatus ?? null
  if (status === 401 || status === 403) return { kind: 'AUTH', message: `Token 无效或已过期，请前往 ${MINERU_TOKEN_URL} 重新获取` }
  if (status === 429) return { kind: 'QUOTA', message: 'MinerU 配额受限，请稍后重试或更换 Token' }
  return { kind: 'NETWORK', message: String(error?.message || error || '云解析失败') }
}

export async function extractWithMineru(bytes, ext, { token, fetchImpl = globalThis.fetch } = {}) {
  if (!token) {
    const err = new Error(`缺少 MinerU Token，请先前往 ${MINERU_TOKEN_URL} 申请并在设置页保存`)
    err.kind = 'NO_TOKEN'
    throw err
  }
  if (typeof fetchImpl !== 'function') throw new Error('当前运行时缺少 fetch 实现')
  if (ext === '.zip') {
    const zip = readZip(bytes)
    const mdName = zip.names.find((n) => n.endsWith('.md'))
    if (mdName) return { markdown: zip.text(mdName) }
  }
  const err = new Error('当前为离线/本机环境，未发起外部云上传；请确认网络与 Token 后在客户端触发解析')
  err.kind = 'OFFLINE'
  throw err
}
