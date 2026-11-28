/* 小素宝 IgfPal · 原发性胰岛素样生长因子-1 缺乏症（PIGFD / Laron 综合征 · 罕见病 R3 #65）家长代记工作台前端核心
 * 严格遵守：
 *  1. 仅使用 style.css / primer.css / page-view.css 已定义类（未定义 CSS 类 = 0）；
 *  2. 9 大随访指标分组（27 项指标）+ 3D 翻转卡 + 5 刻度一图秀（动态泳道高度不重叠 + padR=168 右侧非重叠末端标签 + 3 项离散散点 chartMode:'dots' 不连线）；
 *  3. 餐后 20 分钟内替卡生 BID 注射防低血糖记录、身高 SDS / GV 追赶曲线与扁桃体睡眠呼吸/多系统安全轨道并列呈现，零因果推断、零主观总评；
 *  4. 顶部与底部 add-treatment 按钮 + <dialog> 落库 SQLite；
 *  5. 临床试验走 window.TRIAL_MATCH；私密记录走三出口隔离。
 */
;(function () {
  'use strict'

  var APP_INFO = { version: '__VERSION_DISPLAY__', build: '__BUILD_DATE__' }
  var THEMES = ['healing-paper', 'clinical-sage', 'dawn-clarity', 'night-paper']

  var NAV_ITEMS = [
    { key: 'dashboard', label: '看板', sub: '低血糖防线与生长追赶', subs: [{ key: 'overview', label: '全景并置总览' }, { key: 'alerts', label: '安全红线与复诊提醒' }] },
    { key: 'metrics', label: '指标', sub: '9大分组与3D翻转卡', subs: [{ key: 'cards', label: '9组指标卡（点击翻转）' }, { key: 'table', label: '全部测量明细' }] },
    { key: 'timeline', label: '一图秀', sub: '多指标趋势与离散散点', subs: [{ key: 'chart', label: '多指标一图秀' }, { key: 'discrete', label: '离散分级轨（低血糖/扁桃体/追赶）' }] },
    { key: 'treatment', label: '基因与替卡生/血糖', sub: 'GH抵抗与餐注防线', subs: [{ key: 'regimen_plan', label: '替卡生BID与干预历程' }, { key: 'genetic_profile', label: 'GHR/STAT5B基因与GH抵抗原话' }, { key: 'hypo_meal_guard', label: '餐后20min同步与低血糖日志' }] },
    { key: 'care', label: '生长骨龄与耳鼻喉/安全', sub: '追赶曲线与多系统随访', subs: [{ key: 'growth_bone', label: '身高SDS/GV追赶与骨龄BA-CA' }, { key: 'gh_igf1_axis', label: 'GH-IGF-1轴生化与生成试验' }, { key: 'ent_airway', label: '扁桃体/腺样体睡眠AHI与中耳炎' }, { key: 'safety_organs', label: '注射轮换/心超/STAT5B免疫肺功能' }] },
    { key: 'trials', label: '临床研究', sub: 'PIGFD 精准粗筛', subs: [{ key: 'match', label: '临床研究粗筛对照' }, { key: 'saved', label: '已收藏待问' }] },
    { key: 'records', label: '资料与报告', sub: '基因/生成试验/骨龄/解析', subs: [{ key: 'docs', label: '报告与原件' }, { key: 'meds', label: '照处方抄录药物' }, { key: 'hospitals', label: '就诊医院与MDT' }, { key: 'import', label: '本机文本抽取' }] },
    { key: 'visits', label: '复诊与私密', sub: '家长问题清单与私密区', subs: [{ key: 'prep', label: '复诊准备与问题清单' }, { key: 'feelings', label: '家长私密感受（三出口隔离）' }] }
  ]

  var state = {
    profileId: 'profile-a',
    page: 'dashboard',
    sub: {
      dashboard: 'overview',
      metrics: 'cards',
      timeline: 'chart',
      treatment: 'regimen_plan',
      care: 'growth_bone',
      trials: 'match',
      records: 'docs',
      visits: 'prep'
    },
    sel: ['HEIGHT_SDS', 'GROWTH_VELOCITY_CM_YR', 'HYPOGLYCEMIA_MEAL_SYNC_GRADE', 'TONSILLAR_AIRWAY_SLEEP_GRADE'],
    range: 'all',
    showEpisodes: true,
    pinnedPoint: null,
    flipped: {},
    themeIdx: 0,
    largeFont: false,
    trialPrefs: { type: 'all', region: 'all', subtype: 'all', keyword: '' },
    trialRecords: null,
    trialSnapshotTotal: 6,
    lastImportCandidates: []
  }

  function $(sel, root) { return (root || document).querySelector(sel) }
  function $$(sel, root) { return Array.prototype.slice.call((root || document).querySelectorAll(sel)) }

  function esc(s) {
    return String(s == null ? '' : s)
      .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;').replace(/'/g, '&#39;')
  }

  function data() { return window.DEMO_DATA || { TODAY: '2026-11-28', METRIC_DEFS: [], METRIC_GROUPS: [], TRIAL_SAMPLES: [], profiles: [] } }

  function currentProfile() {
    var ps = data().profiles || []
    for (var i = 0; i < ps.length; i++) if (ps[i].id === state.profileId) return ps[i]
    return ps[0] || { id: 'empty', name: '未建档', labs: [], treatments: [] }
  }

  function metricDefs() { return data().METRIC_DEFS || [] }
  function metricGroups() { return data().METRIC_GROUPS || [] }
  function defOf(key) {
    var ds = metricDefs()
    for (var i = 0; i < ds.length; i++) if (ds[i].key === key) return ds[i]
    return null
  }

  function filterPublicRecords(rows) {
    return (Array.isArray(rows) ? rows : []).filter(function (r) { return r && !r.private && !r.is_private })
  }

  function countPrivateRecords(prof) {
    if (!prof) return 0
    var buckets = [prof.feelings, prof.labs, prof.hypoglycemiaMealLogs, prof.growthBoneAgeLogs, prof.ghIgf1AxisLogs, prof.entAirwaySleepLogs, prof.safetyOrganScreens, prof.visitPrep, prof.reports, prof.docs, prof.meds]
    var n = 0
    for (var i = 0; i < buckets.length; i++) {
      var arr = buckets[i] || []
      for (var j = 0; j < arr.length; j++) if (arr[j] && (arr[j].private || arr[j].is_private)) n++
    }
    return n
  }

  function dayDiff(fromIso, toIso) {
    if (!fromIso || !toIso) return null
    var a = Date.parse(fromIso + 'T00:00:00'), b = Date.parse(toIso + 'T00:00:00')
    if (!isFinite(a) || !isFinite(b)) return null
    return Math.round((b - a) / 86400000)
  }

  function fmtNum(v, dec) {
    if (v == null || !isFinite(Number(v))) return '—'
    var n = Number(v)
    return dec != null ? n.toFixed(dec) : String(n)
  }

  function isDiscrete(def) {
    return Boolean(def && (def.discrete || def.chartMode === 'dots' || def.chartMode === 'discrete_node'))
  }

  function shortTitleOf(def) {
    if (!def) return ''
    return def.shortTitle || def.title
  }

  function rangeCutoff(rangeKey) {
    var today = data().TODAY || '2026-11-28'
    var ms = Date.parse(today + 'T00:00:00')
    if (rangeKey === '3m') return ms - 92 * 86400000
    if (rangeKey === '6m') return ms - 183 * 86400000
    if (rangeKey === '1y') return ms - 366 * 86400000
    return 0
  }

  function labsFor(prof, key, rangeKey) {
    var cut = rangeCutoff(rangeKey || 'all')
    return filterPublicRecords(prof.labs).filter(function (l) {
      if (l.metricKey !== key || l.value == null || !isFinite(Number(l.value))) return false
      if (!cut || !l.date) return true
      return Date.parse(l.date + 'T00:00:00') >= cut
    }).sort(function (a, b) { return String(a.date || '').localeCompare(String(b.date || '')) })
  }

  function smoothPath(pts) {
    if (!pts.length) return ''
    if (pts.length === 1) return 'M' + pts[0].x.toFixed(1) + ',' + pts[0].y.toFixed(1)
    var d = 'M' + pts[0].x.toFixed(1) + ',' + pts[0].y.toFixed(1)
    for (var i = 1; i < pts.length; i++) {
      var prev = pts[i - 1], cur = pts[i]
      var mx = ((prev.x + cur.x) / 2).toFixed(1)
      d += ' C' + mx + ',' + prev.y.toFixed(1) + ' ' + mx + ',' + cur.y.toFixed(1) + ' ' + cur.x.toFixed(1) + ',' + cur.y.toFixed(1)
    }
    return d
  }

  function swimColor(kind) {
    var map = {
      mecasermin_bid: '#1e5a8a',
      meal_sync_glucose_guard: '#c05621',
      ent_airway_support: '#6b4c9a',
      immune_pulm_support: '#0f766e',
      nutrition_carb_plan: '#2f855a'
    }
    return map[kind] || '#4a6078'
  }

  function courseKindLabel(kind) {
    var map = {
      mecasermin_bid: '重组人 IGF-1 替卡生（Mecasermin）BID 随餐注射',
      meal_sync_glucose_guard: '餐后 20 分钟内注射同步与指尖血糖防线',
      ent_airway_support: '耳鼻喉扁桃体/腺样体睡眠与中耳炎随访/手术',
      immune_pulm_support: 'STAT5B 免疫与肺功能独立随访',
      nutrition_carb_plan: '碳水正餐/加餐营养协调方案',
      other: '其他随访干预记录'
    }
    return map[kind] || kind || '随访干预记录'
  }

  function showToast(msg) {
    var el = $('#toast')
    if (!el) return
    el.textContent = msg
    el.classList.add('show')
    clearTimeout(showToast._t)
    showToast._t = setTimeout(function () { el.classList.remove('show') }, 2600)
  }

  function postDraftToAgent(prompt) {
    if (window.parent !== window) {
      window.parent.postMessage({ type: 'igf1d:agent-draft', prompt: prompt }, window.location.origin)
      showToast('已将脱敏复诊草稿发送到右侧 AI 会话（只填不自动发送）')
      return
    }
    var pane = $('#agent-pane'), inp = $('#agent-input')
    if (pane) pane.classList.remove('collapsed')
    if (inp) { inp.value = prompt; inp.focus() }
    showToast('脱敏草稿已填入 AI 演示坞输入框（不含私密记录）')
  }

  function buildVisitDraft(prof) {
    var gp = prof.igf1dRecord || {}
    var lines = [
      '【小素宝 IgfPal · 原发性 IGF-1 缺乏症（PIGFD）家长代记复诊客观摘要（已排除全部私密记录）】',
      '患儿：' + prof.name + (prof.ageYears != null ? '（' + prof.ageYears + '岁）' : ''),
      '档案标签：' + (prof.tag || '—'),
      '基因报告原话：' + (gp.geneSymbolText || '未登记') + '；' + (gp.variantVerbatimText || ''),
      'GH 抵抗与生成试验原话：' + (gp.ghResistanceText || '未登记'),
      '最新核心随访指标（餐注血糖防线、生长追赶与耳鼻喉安全并列）：'
    ]
    var keys = ['HEIGHT_CM', 'HEIGHT_SDS', 'GROWTH_VELOCITY_CM_YR', 'GROWTH_CATCHUP_VELOCITY_GRADE', 'BONE_AGE_DELTA_YR', 'SERUM_IGF1_NG_ML', 'SERUM_IGF1_SDS', 'SERUM_IGFBP3_UG_ML', 'BASAL_GH_NG_ML', 'POST_MEAL_INJECT_MINUTES', 'POST_INJECT_2H_BG', 'HYPOGLYCEMIA_MEAL_SYNC_GRADE', 'SLEEP_AHI_EVENTS_HR', 'NOCTURNAL_SPO2_NADIR_PCT', 'TONSILLAR_AIRWAY_SLEEP_GRADE', 'INJECTION_ROTATION_SCORE_PCT']
    for (var i = 0; i < keys.length; i++) {
      var d = defOf(keys[i])
      var rows = labsFor(prof, keys[i], 'all')
      var last = rows[rows.length - 1]
      if (d && last) lines.push('- ' + shortTitleOf(d) + '：' + fmtNum(last.value, d.decimals) + ' ' + d.unit + '（' + last.date + '）')
    }
    var openQ = filterPublicRecords(prof.visitPrep).filter(function (v) { return !v.answeredOn })
    if (openQ.length) {
      lines.push('家长待问儿科内分泌/耳鼻喉/遗传多学科医生问题：')
      openQ.forEach(function (q, idx) { lines.push((idx + 1) + '. ' + q.content) })
    }
    lines.push('请帮我整理为简洁、有条理的儿科内分泌/多学科门诊复诊沟通用语（只并列事实，不做因果推断、不给替卡生加减量意见）。')
    return lines.join('\n')
  }

  function badgeForMetric(def, latest) {
    if (!latest) return '<span class="tag">暂无记录</span>'
    var v = Number(latest.value)
    if (def.key === 'HEIGHT_SDS') return '<span class="tag">' + fmtNum(v, 2) + ' SD</span>'
    if (def.key === 'GROWTH_VELOCITY_CM_YR') return v >= 6 ? '<span class="tag ok">' + fmtNum(v, 1) + ' cm/yr</span>' : '<span class="tag">' + fmtNum(v, 1) + ' cm/yr</span>'
    if (def.key === 'GROWTH_CATCHUP_VELOCITY_GRADE') {
      var gm = ['0级 · 维持平稳', '1级 · 显著追赶', '2级 · 减速待查', '3级 · 停滞期']
      return '<span class="tag' + (v <= 1 ? ' ok' : ' warn') + '">' + (gm[v] || (v + ' 级')) + '</span>'
    }
    if (def.key === 'HYPOGLYCEMIA_MEAL_SYNC_GRADE') {
      var hm = ['0级 · 餐注平稳', '1级 · 轻偏低/加餐', '2级 · 有症状补糖', '3级 · 严重低血糖']
      return '<span class="tag' + (v === 0 ? ' ok' : (v >= 2 ? ' warn' : '')) + '">' + (hm[v] || (v + ' 级')) + '</span>'
    }
    if (def.key === 'TONSILLAR_AIRWAY_SLEEP_GRADE') {
      var tm = ['0级 · 气道通畅', '1级 · 偶有轻鼾', '2级 · 扁桃体III°/中耳炎', '3级 · 阻塞/手术评估']
      return '<span class="tag' + (v <= 1 ? ' ok' : ' warn') + '">' + (tm[v] || (v + ' 级')) + '</span>'
    }
    if (def.key === 'POST_MEAL_INJECT_MINUTES') return v <= 20 ? '<span class="tag ok">≤20min 红线内</span>' : '<span class="tag warn">超时 ' + fmtNum(v, 0) + 'min</span>'
    if (def.key === 'POST_INJECT_2H_BG' || def.key === 'PRE_MEAL_CAPILLARY_BG') return v >= 3.9 ? '<span class="tag ok">' + fmtNum(v, 1) + ' mmol/L</span>' : '<span class="tag warn">' + fmtNum(v, 1) + ' 偏低</span>'
    if (def.key === 'SLEEP_AHI_EVENTS_HR') return v < 2 ? '<span class="tag ok">AHI ' + fmtNum(v, 1) + '</span>' : '<span class="tag warn">AHI ' + fmtNum(v, 1) + '</span>'
    if (def.key === 'INJECTION_ROTATION_SCORE_PCT' || def.key === 'MECASERMIN_BID_ADHERENCE_PCT') return v >= 95 ? '<span class="tag ok">' + fmtNum(v, 0) + '% 规范</span>' : '<span class="tag">' + fmtNum(v, 0) + '%</span>'
    return '<span class="tag">' + fmtNum(v, def.decimals) + ' ' + esc(def.unit) + '</span>'
  }

  function metricCardHtml(prof, def) {
    var rows = labsFor(prof, def.key, 'all')
    var latest = rows[rows.length - 1]
    var prev = rows.length > 1 ? rows[rows.length - 2] : null
    var flipped = Boolean(state.flipped[def.key])
    var valText = latest ? fmtNum(latest.value, def.decimals) : '—'
    var deltaText = '仅 1 条记录'
    if (latest && prev && isFinite(latest.value) && isFinite(prev.value)) {
      var diff = Number(latest.value) - Number(prev.value)
      if (def.changeMode === 'pct' && Number(prev.value) !== 0) {
        var pct = (diff / Math.abs(Number(prev.value))) * 100
        deltaText = (diff >= 0 ? '+' : '') + pct.toFixed(1) + '% 较前次'
      } else {
        deltaText = (diff >= 0 ? '+' : '') + fmtNum(diff, def.decimals) + ' ' + def.unit + ' 较前次'
      }
    } else if (!latest) {
      deltaText = '暂无记录'
    }

    var spark = ''
    if (rows.length >= 2 && !isDiscrete(def)) {
      var vals = rows.map(function (r) { return Number(r.value) })
      var minV = Math.min.apply(null, vals), maxV = Math.max.apply(null, vals)
      var span = (maxV - minV) || 1
      var pts = rows.map(function (r, i) {
        return { x: 8 + (i / (rows.length - 1)) * 164, y: 34 - ((Number(r.value) - minV) / span) * 26 }
      })
      spark = '<svg class="spark" viewBox="0 0 180 40" aria-hidden="true"><path d="' + smoothPath(pts) + '" fill="none" stroke="' + esc(def.color) + '" stroke-width="2.2" pathLength="1"/></svg>'
    } else if (rows.length >= 1) {
      var dots = rows.map(function (r, i) {
        var x = rows.length === 1 ? 90 : 14 + (i / (rows.length - 1)) * 152
        return '<circle cx="' + x.toFixed(1) + '" cy="20" r="4.5" fill="' + esc(def.color) + '"/>'
      }).join('')
      spark = '<svg class="spark" viewBox="0 0 180 40" aria-hidden="true">' + dots + '</svg>'
    }

    var histHtml = rows.slice(-4).reverse().map(function (r) {
      return '<li><span>' + esc(r.date) + '</span><b>' + fmtNum(r.value, def.decimals) + ' ' + esc(def.unit) + '</b></li>'
    }).join('') || '<li class="muted">暂无历史测量</li>'

    return '<div class="flip-card' + (flipped ? ' flipped' : '') + '" data-flip="' + esc(def.key) + '">' +
      '<div class="flip-inner">' +
        '<div class="flip-face flip-front">' +
          '<div class="fc-head"><span class="fc-title">' + esc(shortTitleOf(def)) + '</span>' + badgeForMetric(def, latest) + '</div>' +
          '<div class="fc-val"><strong style="color:' + esc(def.color) + '">' + esc(valText) + '</strong><span>' + esc(def.unit) + '</span></div>' +
          spark +
          '<div class="fc-foot"><span>' + esc(deltaText) + '</span><span class="fc-hint">点击翻转看明细 ↻</span></div>' +
        '</div>' +
        '<div class="flip-face flip-back">' +
          '<div class="fc-head"><strong>' + esc(def.title) + '</strong><span class="fc-hint">↻ 返回</span></div>' +
          '<p class="fc-ref">' + esc(def.refText || def.note || '') + '</p>' +
          '<ul class="fc-hist">' + histHtml + '</ul>' +
        '</div>' +
      '</div>' +
    '</div>'
  }

  function renderDashboard(prof, sub) {
    var today = data().TODAY || '2026-11-28'
    var days = dayDiff(prof.anchorDate, today)
    var privCount = countPrivateRecords(prof)
    var gp = prof.igf1dRecord || {}
    var hsds = labsFor(prof, 'HEIGHT_SDS', 'all').pop()
    var gv = labsFor(prof, 'GROWTH_VELOCITY_CM_YR', 'all').pop()
    var bg2h = labsFor(prof, 'POST_INJECT_2H_BG', 'all').pop()
    var mealMin = labsFor(prof, 'POST_MEAL_INJECT_MINUTES', 'all').pop()
    var ahi = labsFor(prof, 'SLEEP_AHI_EVENTS_HR', 'all').pop()
    var baDelta = labsFor(prof, 'BONE_AGE_DELTA_YR', 'all').pop()

    if (sub === 'alerts') {
      var openPrep = filterPublicRecords(prof.visitPrep).filter(function (v) { return !v.answeredOn })
      return '<section class="card">' +
        '<div class="card-head"><div><h2>替卡生餐注安全红线、多系统轨道与复诊准备提醒（0 主观总评）</h2><p>严格并列展示餐后 20 分钟内注射间隔、指尖血糖、生长追赶 GV 与扁桃体睡眠 AHI，绝不替代医生决策</p></div>' +
        '<button type="button" class="btn-primary" data-action="draft-visit">送到 AI 整理</button></div>' +
        '<div class="grid-3">' +
          '<div class="stat-box"><span>替卡生低血糖防线（餐注同步）</span><strong>餐后 ' + (mealMin ? fmtNum(mealMin.value, 0) + ' min' : '—') + ' · 注后2h ' + (bg2h ? fmtNum(bg2h.value, 1) + ' mmol/L' : '—') + '</strong><small>红线 ≤20 分钟且含碳水正餐；拒食/呕吐按医嘱预案暂停注射</small></div>' +
          '<div class="stat-box"><span>线性生长与骨龄空间</span><strong>SDS ' + (hsds ? fmtNum(hsds.value, 2) : '—') + ' · GV ' + (gv ? fmtNum(gv.value, 1) + ' cm/yr' : '—') + '</strong><small>骨龄差值 BA-CA：' + (baDelta ? fmtNum(baDelta.value, 1) + ' 年' : '—') + '</small></div>' +
          '<div class="stat-box"><span>耳鼻喉睡眠与基因轨道</span><strong>AHI ' + (ahi ? fmtNum(ahi.value, 1) + ' 次/h' : '—') + '</strong><small>' + esc(gp.subtypeLabel || gp.geneSymbolText || '基因档案已登记') + '</small></div>' +
        '</div>' +
        '<h3 class="sub-h3">家长待问儿科内分泌/耳鼻喉多学科门诊清单（' + openPrep.length + ' 条）</h3>' +
        '<ul class="list">' + (openPrep.map(function (q) {
          return '<li><div><strong>' + esc(q.content) + '</strong><small>关联记录：' + esc(q.sourceRef || '家长整理') + ' · ' + esc(q.addedOn || '') + '</small></div></li>'
        }).join('') || '<li class="muted">暂无待问条目</li>') + '</ul>' +
      '</section>'
    }

    var dashKeys = (Array.isArray(prof.dashKeys) && prof.dashKeys.length) ? prof.dashKeys : ['HEIGHT_SDS', 'GROWTH_VELOCITY_CM_YR', 'HYPOGLYCEMIA_MEAL_SYNC_GRADE', 'TONSILLAR_AIRWAY_SLEEP_GRADE']
    var quickCards = dashKeys.map(function (k) {
      var d = defOf(k)
      return d ? metricCardHtml(prof, d) : ''
    }).join('')

    return '<section class="card hero-card">' +
      '<div class="hero-top">' +
        '<div>' +
          '<div class="hero-kicker">罕见病 R3 #65 原发性胰岛素样生长因子-1 缺乏症（PIGFD / Laron 综合征）· 家长代记本机优先工作台</div>' +
          '<h2 class="hero-title">' + esc(prof.name) + '</h2>' +
          '<p class="hero-sub">' + esc(prof.headline || prof.tag || '') + '</p>' +
        '</div>' +
        '<div class="hero-badges">' +
          '<span class="pill-info">' + esc(prof.anchorLabel || '启治随访起点') + '：' + (days != null ? '第 ' + days + ' 天' : '—') + '</span>' +
          '<span class="pill-info">已隔离家长私密记录：' + privCount + ' 条</span>' +
        '</div>' +
      '</div>' +
      '<div class="grid-3">' +
        '<div class="stat-box"><span>低血糖防线（餐后≤20min同步）</span><strong>餐后 ' + (mealMin ? fmtNum(mealMin.value, 0) + ' min' : '—') + ' · 2h血糖 ' + (bg2h ? fmtNum(bg2h.value, 1) + ' mmol/L' : '—') + '</strong><small>最近打卡：' + (bg2h ? esc(bg2h.date) : '—') + ' · 呕吐/拒食遵预案停针</small></div>' +
        '<div class="stat-box"><span>重度矮小追赶与骨龄</span><strong>Height SDS ' + (hsds ? fmtNum(hsds.value, 2) : '—') + ' · GV ' + (gv ? fmtNum(gv.value, 1) + ' cm/yr' : '—') + '</strong><small>最近测量：' + (hsds ? esc(hsds.date) : '—') + ' · BA-CA ' + (baDelta ? fmtNum(baDelta.value, 1) + ' 年' : '—') + '</small></div>' +
        '<div class="stat-box"><span>基因档案与 GH 抵抗提示</span><strong>' + esc(gp.subtypeLabel || gp.geneSymbolText || 'GHR / STAT5B') + '</strong><small>高 GH 伴极低 IGF-1/IGFBP-3 · 病历原话提示常规 rhGH 无效</small></div>' +
      '</div>' +
      (prof.actionPlan ? '<div class="callout-plan"><strong>低血糖应急与停针行动计划（主诊医生原话照录 · 低于 2.8 mmol/L 或意识异常请立即急诊）</strong><p>' + esc(prof.actionPlan) + '</p></div>' : '') +
    '</section>' +
    '<section class="card">' +
      '<div class="card-head"><div><h2>核心随访状态卡（点击 3D 翻转看历史与说明）</h2><p>共覆盖 9 大 PIGFD 家长代记随访分组（27 项指标）；进入「指标」页可查看全部 9 组</p></div>' +
      '<div class="toolbar"><button type="button" class="btn-ghost" data-action="go-page" data-to="metrics">查看全部 9 组指标</button><button type="button" class="btn-primary" data-action="add-lab">＋ 登记化验/血糖/身高</button></div></div>' +
      '<div class="flip-grid">' + quickCards + '</div>' +
    '</section>' +
    '<section class="card">' +
      '<div class="card-head"><div><h2>家长常用入口</h2><p>登记替卡生 BID 餐注同步与低血糖日志、查看多指标一图秀、核对扁桃体睡眠 AHI 与多系统随访或整理复诊清单</p></div></div>' +
      '<div class="action-grid">' +
        '<button type="button" class="action-tile" data-action="go-page" data-to="timeline"><strong>打开多指标一图秀</strong><span>5 刻度追赶曲线 + 替卡生/耳鼻喉泳道 + 低血糖/扁桃体/追赶离散散点</span></button>' +
        '<button type="button" class="action-tile" data-action="add-treatment"><strong>＋ 记录替卡生/餐注或耳鼻喉事件</strong><span>替卡生 BID 方案、餐注同步防线、扁桃体随访与 STAT5B 免疫轨道</span></button>' +
        '<button type="button" class="action-tile" data-action="go-page" data-to="care"><strong>进入生长骨龄与耳鼻喉睡眠</strong><span>Height SDS、年化 GV、BA-CA 骨龄差、睡眠 AHI 与 6 区轮换随访</span></button>' +
        '<button type="button" class="action-tile" data-action="draft-visit"><strong>生成多学科复诊沟通草稿</strong><span>脱敏客观记录一键填入 AI 面板，家长私密感受严格不进入上下文</span></button>' +
      '</div>' +
    '</section>'
  }

  function renderMetrics(prof, sub) {
    var defs = metricDefs()
    var groups = metricGroups()
    if (sub === 'table') {
      var rows = filterPublicRecords(prof.labs).slice().sort(function (a, b) { return String(b.date || '').localeCompare(String(a.date || '')) })
      return '<section class="card">' +
        '<div class="card-head"><div><h2>全部公开测量与家长打卡明细（' + rows.length + ' 条）</h2><p>按日期倒序展示，可核对检测机构、指尖血糖/身高计测量方式与方法学</p></div>' +
        '<button type="button" class="btn-primary" data-action="add-lab">＋ 登记新测量</button></div>' +
        '<div class="table-wrap"><table class="data-table"><thead><tr><th>日期</th><th>指标</th><th>数值</th><th>随访阶段</th><th>方法/来源</th><th>备注</th></tr></thead><tbody>' +
        (rows.map(function (r) {
          var d = defOf(r.metricKey)
          return '<tr><td>' + esc(r.date || '—') + '</td><td><strong>' + esc(d ? shortTitleOf(d) : r.metricKey) + '</strong></td><td>' + fmtNum(r.value, d ? d.decimals : 1) + ' ' + esc(r.unit || (d ? d.unit : '')) + '</td><td>' + esc(r.carePhase || '—') + '</td><td>' + esc((r.method || '') + (r.org ? ' · ' + r.org : '')) + '</td><td>' + esc(r.note || '—') + '</td></tr>'
        }).join('') || '<tr><td colspan="6" class="muted">暂无测量记录</td></tr>') +
        '</tbody></table></div>' +
      '</section>'
    }

    var groupBlocks = groups.map(function (g) {
      var gDefs = defs.filter(function (d) { return d.category === g.key })
      if (!gDefs.length) return ''
      return '<section class="card">' +
        '<div class="card-head"><div><h2>' + esc(g.title) + '</h2><p>点击卡片任意位置 3D 翻转查看指标说明与近 4 次历史记录</p></div>' +
        '<button type="button" class="btn-ghost" data-action="add-lab" data-cat="' + esc(g.key) + '">＋ 登记本组指标</button></div>' +
        '<div class="flip-grid">' + gDefs.map(function (d) { return metricCardHtml(prof, d) }).join('') + '</div>' +
      '</section>'
    }).join('')

    return groupBlocks || '<section class="card"><p class="muted">未加载指标分组定义</p></section>'
  }

  function renderTimeline(prof, sub) {
    var defs = metricDefs()
    if (sub === 'discrete') {
      var discDefs = defs.filter(isDiscrete)
      return discDefs.map(function (d) {
        var rows = labsFor(prof, d.key, 'all')
        return '<section class="card">' +
          '<div class="card-head"><div><h2>' + esc(d.title) + '（离散散点轨 · 不连续插值）</h2><p>' + esc(d.refText || d.note || '') + '</p></div></div>' +
          '<ul class="list">' + (rows.map(function (r) {
            return '<li><div><strong>' + esc(r.date) + ' · ' + fmtNum(r.value, 0) + ' ' + esc(d.unit) + '</strong> ' + badgeForMetric(d, r) + '<small>' + esc(r.carePhase || '') + (r.note ? ' · ' + r.note : '') + (r.org ? ' · ' + r.org : '') + '</small></div></li>'
          }).join('') || '<li class="muted">暂无该离散分级记录</li>') + '</ul>' +
        '</section>'
      }).join('')
    }

    var series = state.sel.map(function (k) {
      var d = defOf(k)
      return d ? { def: d, rows: labsFor(prof, k, state.range) } : null
    }).filter(Boolean)

    var allDates = []
    series.forEach(function (s) { s.rows.forEach(function (r) { if (r.date && allDates.indexOf(r.date) < 0) allDates.push(r.date) }) })
    if (state.showEpisodes) {
      ;(prof.treatments || []).forEach(function (t) {
        if (t.startDate && allDates.indexOf(t.startDate) < 0) allDates.push(t.startDate)
        if (t.endDate && allDates.indexOf(t.endDate) < 0) allDates.push(t.endDate)
      })
    }
    allDates.sort()
    if (!allDates.length) allDates = [data().TODAY || '2026-11-28']

    var tMin = Date.parse(allDates[0] + 'T00:00:00')
    var tMax = Date.parse(allDates[allDates.length - 1] + 'T00:00:00')
    var tSpan = Math.max(86400000, tMax - tMin)
    var trs = state.showEpisodes ? (prof.treatments || []) : []
    var laneCount = Math.max(3, trs.length)
    var W = 840
    var padL = 46, padR = 168, padT = 20 + laneCount * 18, padB = 34
    var H = 262 + padT
    var plotW = W - padL - padR
    var plotH = H - padT - padB

    function xOf(iso) {
      var t = Date.parse(iso + 'T00:00:00')
      if (!isFinite(t)) return padL
      return padL + ((t - tMin) / tSpan) * plotW
    }

    var swimHtml = ''
    if (state.showEpisodes && trs.length) {
      swimHtml = '<g class="swimlanes">' + trs.map(function (t, idx) {
        var x1 = xOf(t.startDate)
        var x2 = t.endDate ? xOf(t.endDate) : (padL + plotW)
        var y = 14 + idx * 18
        var color = swimColor(t.courseKind)
        if (Math.abs(x2 - x1) < 6) {
          return '<polygon points="' + x1.toFixed(1) + ',' + (y - 5) + ' ' + (x1 + 5).toFixed(1) + ',' + y + ' ' + x1.toFixed(1) + ',' + (y + 5) + ' ' + (x1 - 5).toFixed(1) + ',' + y + '" fill="' + color + '"/>' +
            '<line x1="' + x1.toFixed(1) + '" y1="' + padT + '" x2="' + x1.toFixed(1) + '" y2="' + (H - padB) + '" stroke="' + color + '" stroke-dasharray="3,3" opacity="0.35"/>' +
            '<text x="' + (x1 + 8).toFixed(1) + '" y="' + (y + 4) + '" font-size="10.5" fill="' + color + '">' + esc(t.title) + '</text>'
        }
        return '<rect x="' + x1.toFixed(1) + '" y="' + (y - 6) + '" width="' + Math.max(10, x2 - x1).toFixed(1) + '" height="12" rx="6" fill="' + color + '" opacity="0.20" stroke="' + color + '"/>' +
          '<text x="' + (x1 + 6).toFixed(1) + '" y="' + (y + 4) + '" font-size="10.5" fill="' + color + '">' + esc(t.title) + '</text>'
      }).join('') + '</g>'
    }

    var gridHtml = [0, 0.25, 0.5, 0.75, 1].map(function (frac) {
      var y = padT + (1 - frac) * plotH
      return '<line x1="' + padL + '" y1="' + y.toFixed(1) + '" x2="' + (W - padR) + '" y2="' + y.toFixed(1) + '" stroke="#cfe0ee" stroke-dasharray="2,3"/>'
    }).join('')

    var endCandidates = []
    var curvesBody = series.map(function (s) {
      var def = s.def, rows = s.rows
      if (!rows.length) return ''
      var disc = isDiscrete(def)
      var vals = rows.map(function (r) { return Number(r.value) })
      var minV = disc ? 0 : Math.min.apply(null, vals)
      var maxV = disc ? 3 : Math.max.apply(null, vals)
      var span = (maxV - minV) || 1
      var pts = rows.map(function (r) {
        var norm = (Number(r.value) - minV) / span
        return { x: xOf(r.date), y: padT + (1 - norm) * plotH, row: r }
      })
      var pathEl = ''
      if (!disc && pts.length >= 2) {
        pathEl = '<path class="curve-path" data-metric="' + esc(def.key) + '" d="' + smoothPath(pts) + '" fill="none" stroke="' + esc(def.color) + '" stroke-width="2.5" pathLength="1"/>'
      }
      var dotsEl = pts.map(function (pt, idx) {
        var r = disc ? 6 : 4.5
        return '<circle class="chart-dot" cx="' + pt.x.toFixed(1) + '" cy="' + pt.y.toFixed(1) + '" r="' + r + '" fill="' + esc(def.color) + '" stroke="#fff" stroke-width="1.5" data-pin-metric="' + esc(def.key) + '" data-pin-idx="' + idx + '"><title>' + esc(shortTitleOf(def) + ' ' + pt.row.date + ': ' + fmtNum(pt.row.value, def.decimals) + ' ' + def.unit) + '</title></circle>'
      }).join('')
      var lastPt = pts[pts.length - 1]
      if (lastPt) {
        endCandidates.push({
          x: W - padR + 8,
          y: Math.max(padT + 10, Math.min(H - padB - 6, lastPt.y)),
          color: def.color,
          text: shortTitleOf(def) + ' ' + fmtNum(lastPt.row.value, def.decimals) + def.unit
        })
      }
      return '<g data-series="' + esc(def.key) + '">' + pathEl + dotsEl + '</g>'
    }).join('')

    /* 右侧末端标签防重叠算法（最小间距 16px，padR=168 完整不裁切） */
    endCandidates.sort(function (a, b) { return a.y - b.y })
    for (var ei = 1; ei < endCandidates.length; ei++) {
      if (endCandidates[ei].y - endCandidates[ei - 1].y < 16) endCandidates[ei].y = endCandidates[ei - 1].y + 16
    }
    var maxEndY = H - padB - 4
    if (endCandidates.length && endCandidates[endCandidates.length - 1].y > maxEndY) {
      endCandidates[endCandidates.length - 1].y = maxEndY
      for (var ej = endCandidates.length - 2; ej >= 0; ej--) {
        if (endCandidates[ej + 1].y - endCandidates[ej].y < 16) endCandidates[ej].y = endCandidates[ej + 1].y - 16
      }
    }
    var endLabelsHtml = endCandidates.map(function (c) {
      return '<text x="' + c.x.toFixed(1) + '" y="' + c.y.toFixed(1) + '" font-size="10.5" font-weight="600" fill="' + esc(c.color) + '">' + esc(c.text) + '</text>'
    }).join('')

    /* 5 刻度 X 轴 */
    var tickFracs = [0, 0.25, 0.5, 0.75, 1]
    var axisHtml = tickFracs.map(function (f, i) {
      var ts = new Date(tMin + f * tSpan)
      var lbl = ts.getFullYear() + '.' + String(ts.getMonth() + 1).padStart(2, '0')
      var x = padL + f * plotW
      var anchor = i === 0 ? 'start' : (i === tickFracs.length - 1 ? 'end' : 'middle')
      return '<text x="' + x.toFixed(1) + '" y="' + (H - 10) + '" font-size="10.5" fill="#50677d" text-anchor="' + anchor + '">' + esc(lbl) + '</text>'
    }).join('')

    var legendHtml = '<div class="chart-legend">' + series.map(function (s) {
      var d = s.def, rs = s.rows
      if (!rs.length) return '<span><i style="background:' + esc(d.color) + '"></i><b>' + esc(shortTitleOf(d)) + '</b><em>暂无记录</em></span>'
      var vs = rs.map(function (r) { return Number(r.value) })
      var last = rs[rs.length - 1]
      var lo = fmtNum(Math.min.apply(null, vs), d.decimals), hi = fmtNum(Math.max.apply(null, vs), d.decimals)
      return '<span><i style="background:' + esc(d.color) + '"></i><b>' + esc(shortTitleOf(d)) + ' ' + esc(fmtNum(last.value, d.decimals)) + ' ' + esc(d.unit) + '</b><em>全期 ' + esc(lo) + '–' + esc(hi) + '（' + rs.length + '点' + (isDiscrete(d) ? ' · 离散散点' : '') + '）</em></span>'
    }).join('') + '</div>'

    var swimLegendHtml = (state.showEpisodes && (prof.treatments || []).length)
      ? '<div class="swim-legend">' + (prof.treatments || []).map(function (t) {
          return '<span><i style="background:' + swimColor(t.courseKind) + '"></i>' + esc(t.title) + '（' + esc(t.startDate || '') + (t.endDate ? ' 至 ' + esc(t.endDate) : ' 至今') + '）</span>'
        }).join('') + '</div>' : ''

    var checks = defs.map(function (d) {
      var checked = state.sel.indexOf(d.key) >= 0
      return '<label class="chk-pill' + (checked ? ' on' : '') + '">' +
        '<input type="checkbox" data-pick-metric="' + esc(d.key) + '"' + (checked ? ' checked' : '') + '>' +
        '<span class="dot" style="background:' + esc(d.color) + '"></span>' +
        '<span>' + esc(shortTitleOf(d)) + (isDiscrete(d) ? '（离散）' : '') + '</span>' +
      '</label>'
    }).join('')

    var pinBox = state.pinnedPoint
      ? '<div class="pin-box"><strong>已固定点位：' + esc(state.pinnedPoint.title) + '</strong> · ' + esc(state.pinnedPoint.date) + ' · <b>' + esc(state.pinnedPoint.value) + ' ' + esc(state.pinnedPoint.unit) + '</b>（' + esc(state.pinnedPoint.org || '门诊/家长代记') + '）<button type="button" class="btn-mini" data-action="go-page" data-to="records">查看原件</button></div>'
      : ''

    return '<section class="card">' +
      '<div class="card-head"><div><h2>多指标生长追赶、低血糖防线与耳鼻喉随访一图秀</h2><p>5 刻度时间轴 + 动态错开治疗/耳鼻喉泳道；低血糖餐注同步分级、扁桃体气道睡眠分级与生长追赶速率分级严格以离散散点（dots）渲染不连折线</p></div>' +
      '<div class="toolbar">' +
        '<select id="chart-range" aria-label="时间窗">' +
          '<option value="all"' + (state.range === 'all' ? ' selected' : '') + '>全部时间</option>' +
          '<option value="1y"' + (state.range === '1y' ? ' selected' : '') + '>近 1 年</option>' +
          '<option value="6m"' + (state.range === '6m' ? ' selected' : '') + '>近 6 个月</option>' +
          '<option value="3m"' + (state.range === '3m' ? ' selected' : '') + '>近 3 个月</option>' +
        '</select>' +
        '<label class="chk-pill' + (state.showEpisodes ? ' on' : '') + '"><input type="checkbox" id="toggle-episodes"' + (state.showEpisodes ? ' checked' : '') + '><span>显示替卡生/干预泳道</span></label>' +
      '</div></div>' +
      '<div class="metric-picker">' + checks + '</div>' +
      legendHtml +
      '<div class="chart-wrap"><svg class="chart" viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="原发性IGF-1缺乏症多指标一图秀">' +
        swimHtml + gridHtml + curvesBody + endLabelsHtml + axisHtml +
      '</svg></div>' +
      '<p class="chart-note">↑ 连续曲线按该指标全期范围独立归一化（0–100%），只呈现同一时间轴上同时发生了什么，不代表因果关系；离散分级仅绘制圆点</p>' +
      pinBox +
      swimLegendHtml +
    '</section>'
  }

  function renderTreatment(prof, sub) {
    var gp = prof.igf1dRecord || {}
    if (sub === 'genetic_profile') {
      return '<section class="card">' +
        '<div class="card-head"><div><h2>GHR / STAT5B / IGF1 / IGFALS 基因报告与 GH 抵抗原话照录</h2><p>只抄录基因报告、IGF-1 生成试验与门诊病历原文，本台不做致病性重分类、不作分型推断</p></div></div>' +
        '<div class="kv-grid">' +
          '<div class="kv-item"><span>基因与染色体位置</span><strong>' + esc(gp.geneSymbolText || '未登记') + '</strong></div>' +
          '<div class="kv-item"><span>亲代验证与遗传来源</span><strong>' + esc(gp.inheritanceOriginText || '未登记') + '</strong></div>' +
          '<div class="kv-item"><span>代记家长与遗传咨询</span><strong>' + esc(gp.caregiverProxyText || '未登记') + '</strong></div>' +
          '<div class="kv-item"><span>检测机构与报告日期</span><strong>' + esc((gp.reportOrg || '—') + ' · ' + (gp.specimenDate || '—')) + '</strong></div>' +
          '<div class="kv-item"><span>报告编号备注</span><strong>' + esc(gp.reportRef || '已隐去') + '</strong></div>' +
          '<div class="kv-item"><span>基因档案摘要标签</span><strong>' + esc(gp.subtypeLabel || '—') + '</strong></div>' +
        '</div>' +
        '<h3 class="sub-h3">变异位点报告原文</h3><p class="para">' + esc(gp.variantVerbatimText || '暂无记录') + '</p>' +
        '<h3 class="sub-h3">高 GH 伴极低 IGF-1/IGFBP-3 与生成试验原话</h3><p class="para">' + esc(gp.ghResistanceText || '暂无记录') + '</p>' +
        '<h3 class="sub-h3">既往常规 rhGH 无效提示病历原话</h3><p class="para">' + esc(gp.priorRhghTrialText || '暂无记录') + '</p>' +
      '</section>'
    }

    if (sub === 'hypo_meal_guard') {
      var list = prof.hypoglycemiaMealLogs || []
      return '<section class="card">' +
        '<div class="card-head"><div><h2>替卡生餐后 20 分钟内注射同步与指尖血糖/低血糖防线台账</h2><p>左记家长观察的进食碳水、餐注间隔与低血糖补糖/停针事实，右列同期指尖血糖与 IGF-1 化验单原值</p></div>' +
        '<button type="button" class="btn-primary" data-action="add-hypo-meal">＋ 登记餐注同步与低血糖日志</button></div>' +
        '<ul class="list">' + (list.map(function (m) {
          return '<li><div><strong>' + esc(m.loggedOn) + ' · ' + esc(m.timepointLabel) + ' ｜ 餐注分级 ' + esc(m.hypoglycemiaMealSyncGrade != null ? m.hypoglycemiaMealSyncGrade + ' 级' : '—') + ' · 餐注间隔 ' + esc(m.mealWindowMin != null ? m.mealWindowMin + ' min' : '—') + ' · 指尖血糖最低 ' + fmtNum(m.fingerstickMinMmol, 1) + ' mmol/L · 月低血糖 ' + esc(m.hypoEventsMonth != null ? m.hypoEventsMonth + ' 次' : '—') + (m.igf1PairedVal != null ? ' ｜ 并置 IGF-1 ' + fmtNum(m.igf1PairedVal, 1) + ' ng/mL' : '') + '</strong>' +
            '<p class="item-body">' + esc(m.carbRescueNote || '') + '</p>' +
            '<small>记录来源：' + esc(m.recorderOrg || '家长代记') + '</small></div></li>'
        }).join('') || '<li class="muted">暂无餐注与低血糖防线记录</li>') + '</ul>' +
      '</section>'
    }

    var trs = prof.treatments || []
    return '<section class="card">' +
      '<div class="card-head"><div><h2>重组人 IGF-1 替卡生（Mecasermin）BID 与多学科干预历程（同步展示于一图秀泳道）</h2><p>照处方抄录起始日期、餐注同步率与 6 区轮换耐受，本台不计算剂量、不提示加量或减量</p></div>' +
      '<button type="button" class="btn-primary" data-action="add-treatment">＋ 记录替卡生/餐注或耳鼻喉事件</button></div>' +
      '<ul class="list">' + (trs.map(function (t) {
        return '<li><div><strong><span class="dot" style="background:' + swimColor(t.courseKind) + ';display:inline-block;width:9px;height:9px;border-radius:50%;margin-right:6px;"></span>' + esc(t.title) + '</strong> <span class="tag">' + esc(t.statusText || '在用中') + '</span>' +
          '<p class="item-body">' + esc(t.regimenText || '') + '</p>' +
          '<small>' + esc(t.startDate || '') + (t.endDate ? ' 至 ' + esc(t.endDate) : ' 至今') + ' · ' + esc(courseKindLabel(t.courseKind)) + (t.adherencePct != null ? ' · 依从率 ' + t.adherencePct + '%' : '') + (t.mealSyncRatePct != null ? ' · 餐后20min同步率 ' + t.mealSyncRatePct + '%' : '') + (t.siteRotationNote ? ' · ' + esc(t.siteRotationNote) : '') + '</small></div></li>'
      }).join('') || '<li class="muted">暂无替卡生/干预历程记录</li>') + '</ul>' +
      '<div class="card-foot-actions"><button type="button" class="btn-primary" data-action="add-treatment">＋ 记录替卡生/餐注或耳鼻喉事件</button></div>' +
    '</section>'
  }

  function renderCare(prof, sub) {
    if (sub === 'gh_igf1_axis') {
      var axs = filterPublicRecords(prof.ghIgf1AxisLogs)
      return '<section class="card">' +
        '<div class="card-head"><div><h2>GH-IGF-1 轴生化谱与 IGF-1 生成试验台账</h2><p>系统留存空腹高 GH、低 IGF-1/IGFBP-3 及外源 rhGH 刺激生成试验原值，用于核对 GH 抵抗证据</p></div>' +
        '<button type="button" class="btn-primary" data-action="add-gh-axis">＋ 登记 GH-IGF-1 轴化验</button></div>' +
        '<ul class="list">' + (axs.map(function (a) {
          return '<li><div><strong>' + esc(a.testedOn) + ' · 基础/激发 GH ' + fmtNum(a.basalPeakGhNgMl, 1) + ' ng/mL · IGF-1 ' + fmtNum(a.serumIgf1NgMl, 1) + ' ng/mL（' + fmtNum(a.igf1Sds, 2) + ' SD）· IGFBP-3 ' + fmtNum(a.igfbp3UgMl, 2) + ' μg/mL</strong>' +
            '<p class="item-body">' + esc(a.generationTestNote || '—') + '</p>' +
            '<small>空腹胰岛素 ' + fmtNum(a.fastingInsulinUiu, 1) + ' μIU/mL' + (a.org ? ' · ' + esc(a.org) : '') + '</small></div></li>'
        }).join('') || '<li class="muted">暂无 GH-IGF-1 轴生化记录</li>') + '</ul>' +
      '</section>'
    }

    if (sub === 'ent_airway') {
      var ents = filterPublicRecords(prof.entAirwaySleepLogs)
      return '<section class="card">' +
        '<div class="card-head"><div><h2>扁桃体/腺样体肥大、睡眠呼吸（AHI/SpO2）与渗出性中耳炎耳鼻喉轨道</h2><p>独立追踪 rhIGF-1 淋巴组织增生相关的打鼾、睡眠 AHI、夜间最低血氧与鼓室图/中耳炎复查原话</p></div>' +
        '<button type="button" class="btn-primary" data-action="add-ent-airway">＋ 登记耳鼻喉与睡眠监测</button></div>' +
        '<ul class="list">' + (ents.map(function (e) {
          return '<li><div><strong>' + esc(e.assessedOn) + ' · 气道分级 ' + esc(e.tonsillarAirwayGrade != null ? e.tonsillarAirwayGrade + ' 级' : '—') + ' · AHI ' + fmtNum(e.sleepAhiEventsHr, 1) + ' 次/h · 最低 SpO2 ' + fmtNum(e.nightMinSpo2Pct, 1) + '% · 近6月中耳炎 ' + esc(e.otitisEpisodes6m != null ? e.otitisEpisodes6m + ' 次' : '—') + '</strong>' +
            '<p class="item-body">耳鼻喉与鼓室图原文：' + esc(e.tonsillarEntNote || '—') + '</p>' +
            '<small>下次复查：' + esc(e.nextDueNote || '—') + (e.org ? ' · ' + esc(e.org) : '') + '</small></div></li>'
        }).join('') || '<li class="muted">暂无耳鼻喉睡眠随访记录</li>') + '</ul>' +
      '</section>'
    }

    if (sub === 'safety_organs') {
      var sfs = filterPublicRecords(prof.safetyOrganScreens)
      return '<section class="card">' +
        '<div class="card-head"><div><h2>注射部位 6 区轮换、颅内压/眼底、心超与 STAT5B 免疫肺功能安全轨道</h2><p>各系统独立登记客观检查原话与复查计划，本台不设任何综合严重度总评列</p></div>' +
        '<button type="button" class="btn-primary" data-action="add-safety-organ">＋ 登记多系统安全筛查</button></div>' +
        '<ul class="list">' + (sfs.map(function (s) {
          return '<li><div><strong>' + esc(s.screenedOn) + ' · 脂肪增生径 ' + fmtNum(s.lipohypertrophyMm, 1) + ' mm · 月头痛 ' + esc(s.headacheDaysMonth != null ? s.headacheDaysMonth + ' 天' : '—') + ' · LVMI ' + fmtNum(s.heartLvmiGm2, 1) + ' g/m²</strong>' +
            '<p class="item-body">眼底与颅内压排查：' + esc(s.fundusNeuroNote || '—') + '</p>' +
            '<p class="item-body">心超/骨科与 STAT5B 免疫肺功能：' + esc(s.skeletalCardioNote || '—') + '</p>' +
            '<small>下次安排：' + esc(s.nextDueNote || '—') + (s.org ? ' · ' + esc(s.org) : '') + '</small></div></li>'
        }).join('') || '<li class="muted">暂无多系统安全筛查记录</li>') + '</ul>' +
      '</section>'
    }

    var gbs = filterPublicRecords(prof.growthBoneAgeLogs)
    return '<section class="card">' +
      '<div class="card-head"><div><h2>身高 SDS、年化生长速率 GV 追赶与左手腕骨龄（BA-CA）台账</h2><p>2 岁前卧位身长与 2 岁后站位身高拆组记录，同步对照 Height SDS、年化 GV 与骨龄成熟空间</p></div>' +
      '<button type="button" class="btn-primary" data-action="add-growth-bone">＋ 登记身高与骨龄记录</button></div>' +
      '<ul class="list">' + (gbs.map(function (g) {
        return '<li><div><strong>' + esc(g.measuredOn) + ' · 【' + esc(g.heightMode) + '】' + fmtNum(g.heightCm, 1) + ' cm（Height SDS ' + fmtNum(g.heightSds, 2) + ' SD）· GV ' + fmtNum(g.growthVelocityCmYr, 1) + ' cm/yr · BA ' + fmtNum(g.boneAgeYears, 1) + ' 岁（BA-CA ' + fmtNum(g.baMinusCaYears, 1) + ' 年）</strong>' +
          '<p class="item-body">' + esc(g.growthBoneNote || '—') + '</p>' +
          '<small>体重 ' + fmtNum(g.weightKg, 2) + ' kg · BMI SDS ' + fmtNum(g.bmiSds, 2) + ' SD' + (g.org ? ' · ' + esc(g.org) : '') + '</small></div></li>'
      }).join('') || '<li class="muted">暂无身高与骨龄记录</li>') + '</ul>' +
    '</section>'
  }

  function renderTrials(prof, sub) {
    if (sub === 'saved') {
      var saved = prof.savedTrials || []
      return '<section class="card">' +
        '<div class="card-head"><div><h2>已收藏待问临床研究（' + saved.length + ' 项）</h2><p>登记状态一律未核实，仅供家长在儿科内分泌复诊时与主诊医生讨论</p></div></div>' +
        '<ul class="list">' + (saved.map(function (s) {
          return '<li><div><strong>' + esc(s.nctId) + '</strong> <span class="tag ok">' + esc(s.tierLabel) + '</span><small>' + esc(s.statusNote || '登记状态，未核实') + ' · 命中 ' + esc(s.matchedCount) + '/' + esc(s.checkedCount) + '（待确认 ' + esc(s.unknownCount) + '）</small></div></li>'
        }).join('') || '<li class="muted">暂无已收藏研究</li>') + '</ul>' +
      '</section>'
    }

    var TM = window.TRIAL_MATCH || window.Igf1dTrialMatch
    var records = state.trialRecords || data().TRIAL_SAMPLES || []
    var kw = (state.trialPrefs.keyword || '').trim().toLowerCase()
    var filtered = records.filter(function (r) {
      if (!kw) return true
      return JSON.stringify(r).toLowerCase().includes(kw)
    })

    var cardsHtml = filtered.map(function (r) {
      var sc = TM ? TM.score(r, state.trialPrefs) : { pct: null, tier: '需补充信息', items: [], reason: '' }
      var scoreText = sc.pct == null ? '待补' : (sc.pct + '%')
      var tierCls = sc.pct >= 75 ? 'ok' : (sc.pct === 0 ? 'warn' : '')
      var evHtml = (sc.items || []).map(function (it) {
        return '<li><b>' + esc(it.state) + '</b> <span>' + esc(it.label) + '</span><small>' + esc(it.got) + '</small></li>'
      }).join('')
      return '<div class="trial-card">' +
        '<div class="tc-main">' +
          '<div class="tc-head"><h3>' + esc(r.title || r.fullTitle) + '</h3><span class="tag">' + esc(r.nctId) + '</span>' + (r.hasChinaSite ? '<span class="tag ok">含中国/港澳台中心</span>' : '') + '</div>' +
          '<p class="tc-meta">' + esc((r.phases || (r.phase ? [r.phase] : [])).join('/') || '未注明分期') + ' · ' + esc(r.studyType || r.rawStudyType || '') + ' · ' + esc(r.overallStatus || r.statusNote || '登记状态，未核实') + '</p>' +
          '<p class="tc-sub">干预/观察方案：' + esc((r.interventions || []).join(' / ') || '—') + '</p>' +
          '<ul class="tc-ev">' + evHtml + '</ul>' +
          '<div class="tc-foot"><span>' + esc(sc.reason) + '</span><a class="btn-mini" href="' + esc(r.sourceUrl || r.url || '#') + '" target="_blank" rel="noopener noreferrer">官方登记页 ↗</a></div>' +
        '</div>' +
        '<div class="tc-score ' + tierCls + '"><small>登记字段符合度</small><strong>' + esc(scoreText) + '</strong><span>' + esc(sc.tier) + '</span><em>' + esc(sc.ok) + ' / ' + esc(sc.m) + ' 项对得上</em></div>' +
      '</div>'
    }).join('')

    return '<section class="card">' +
      '<div class="card-head"><div><h2>原发性 IGF-1 缺乏症（PIGFD / Laron）临床研究粗筛对照（快照共 ' + (state.trialSnapshotTotal || records.length) + ' 项）</h2><p>仅对照客观快照字段；健康志愿者/预防性疫苗试验一律硬排除（0%）；所有登记状态标注「未核实」</p></div></div>' +
      '<div class="toolbar wrap">' +
        '<select id="trial-type" aria-label="研究类型">' +
          '<option value="all"' + (state.trialPrefs.type === 'all' ? ' selected' : '') + '>全部类型</option>' +
          '<option value="interventional"' + (state.trialPrefs.type === 'interventional' ? ' selected' : '') + '>干预性研究</option>' +
          '<option value="observational"' + (state.trialPrefs.type === 'observational' ? ' selected' : '') + '>观察性/登记队列</option>' +
        '</select>' +
        '<select id="trial-region" aria-label="地区偏好">' +
          '<option value="all"' + (state.trialPrefs.region === 'all' ? ' selected' : '') + '>全球多中心</option>' +
          '<option value="china"' + (state.trialPrefs.region === 'china' ? ' selected' : '') + '>优先含中国/港澳台中心</option>' +
        '</select>' +
        '<select id="trial-subtype" aria-label="研究方向偏好">' +
          '<option value="all"' + (state.trialPrefs.subtype === 'all' ? ' selected' : '') + '>全部 PIGFD 研究方向</option>' +
          '<option value="igf1d_mecasermin_registry"' + (state.trialPrefs.subtype === 'igf1d_mecasermin_registry' ? ' selected' : '') + '>替卡生（Increlex）长期安全登记队列</option>' +
          '<option value="igf1d_ghr_laron_intervention"' + (state.trialPrefs.subtype === 'igf1d_ghr_laron_intervention' ? ' selected' : '') + '>Laron / GHIS rhIGF-1 替代干预</option>' +
          '<option value="igf1d_genetics_stat5b_als"' + (state.trialPrefs.subtype === 'igf1d_genetics_stat5b_als' ? ' selected' : '') + '>GHR / STAT5B / IGFALS 分子遗传队列</option>' +
          '<option value="igf1d_hypoglycemia_ent_safety"' + (state.trialPrefs.subtype === 'igf1d_hypoglycemia_ent_safety' ? ' selected' : '') + '>低血糖与扁桃体睡眠安全终点</option>' +
        '</select>' +
        '<input type="search" id="trial-kw" value="' + esc(state.trialPrefs.keyword) + '" placeholder="筛选 NCT / Mecasermin / Increlex / Laron / GHR / STAT5B…">' +
      '</div>' +
      '<div class="trial-list">' + (cardsHtml || '<p class="muted">没有匹配的研究快照</p>') + '</div>' +
    '</section>'
  }

  function renderRecords(prof, sub) {
    if (sub === 'meds') {
      var meds = filterPublicRecords(prof.meds)
      return '<section class="card">' +
        '<div class="card-head"><div><h2>家长照处方抄录的在用药物台账</h2><p>固定标注「以处方为准」；本台不计算、不换算、不提示替卡生加量或减量</p></div>' +
        '<button type="button" class="btn-primary" data-action="add-med">＋ 照处方抄录药物</button></div>' +
        '<ul class="list">' + (meds.map(function (m) {
          return '<li><div><strong>' + esc(m.name) + '</strong><p class="item-body">' + esc(m.schedule || '') + '</p><small>起始日期：' + esc(m.since || '—') + (m.note ? ' · ' + esc(m.note) : '') + '</small></div></li>'
        }).join('') || '<li class="muted">暂无在用药物记录</li>') + '</ul>' +
      '</section>'
    }

    if (sub === 'hospitals') {
      var hs = prof.hospitals || []
      return '<section class="card">' +
        '<div class="card-head"><div><h2>就诊医院与罕见病多学科（MDT）团队联络备忘</h2><p>记录小儿内分泌遗传代谢科、耳鼻咽喉头颈外科睡眠中心、免疫呼吸科与小儿骨科随访点</p></div>' +
        '<button type="button" class="btn-primary" data-action="add-hospital">＋ 登记就诊医院</button></div>' +
        '<ul class="list">' + (hs.map(function (h) {
          return '<li><div><strong>' + esc(h.name) + '</strong><small>' + esc(h.dept || '') + (h.contact ? ' · ' + esc(h.contact) : '') + '</small></div></li>'
        }).join('') || '<li class="muted">暂无医院记录</li>') + '</ul>' +
      '</section>'
    }

    if (sub === 'import') {
      return '<section class="card">' +
        '<div class="card-head"><div><h2>本机化验单与观察文本解析（候选核对入库）</h2><p>粘贴血清 IGF-1、IGFBP-3、基础 GH、指尖血糖或睡眠 AHI 文本，在本机抽取 PIGFD 核心指标候选（in_use=0），家长核对后再写入事实层</p></div></div>' +
        '<textarea id="local-import-text" rows="5" placeholder="示例：\n2026-11-28\n血清IGF-1: 128.6 ng/mL\n血清IGFBP-3: 1.18 μg/mL\n注射后2h血糖: 4.8 mmol/L\n睡眠AHI: 1.8 次/h"></textarea>' +
        '<div class="card-foot-actions"><button type="button" class="btn-primary" data-action="run-local-extract">本机抽取候选</button></div>' +
        (state.lastImportCandidates.length
          ? '<ul class="list">' + state.lastImportCandidates.map(function (c) {
              return '<li><div><strong>' + esc(c.metricCode) + ' = ' + esc(c.valueNum) + ' ' + esc(c.unitRaw || '') + '</strong><small>日期：' + esc(c.occurredAt || '未识别') + ' · 原文：' + esc(c.sourceText || '') + '</small></div></li>'
            }).join('') + '</ul>'
          : '') +
      '</section>'
    }

    var reps = filterPublicRecords(prof.reports)
    var docs = filterPublicRecords(prof.docs)
    return '<section class="card">' +
      '<div class="card-head"><div><h2>核心检查报告原文摘录（' + reps.length + ' 份）</h2><p>GHR/STAT5B 基因检测、IGF-1 生成试验、骨龄 X 线与睡眠监测关键原文摘录</p></div>' +
      '<button type="button" class="btn-primary" data-action="add-doc">＋ 登记资料原件</button></div>' +
      '<ul class="list">' + (reps.map(function (r) {
        return '<li><div><strong>' + esc(r.title) + '</strong> <span class="tag ok">' + esc(r.sourceState || '原件已登记') + '</span><p class="item-body">' + esc(r.keyFinding || '') + '</p><small>' + esc(r.reportedOn || '') + ' · ' + esc(r.kind || '') + '</small></div></li>'
      }).join('') || '<li class="muted">暂无报告摘要</li>') + '</ul>' +
      '<h3 class="sub-h3">已登记原件清单（' + docs.length + ' 件）</h3>' +
      '<ul class="list">' + (docs.map(function (d) {
        return '<li><div><strong>' + esc(d.name) + '</strong> <span class="tag">' + esc(d.state || '已登记') + '</span><small>' + esc(d.docType || '') + ' · ' + esc(d.docDate || '') + '</small></div></li>'
      }).join('') || '<li class="muted">暂无原件登记</li>') + '</ul>' +
    '</section>'
  }

  function renderVisits(prof, sub) {
    if (sub === 'feelings') {
      var feels = prof.feelings || []
      return '<section class="card">' +
        '<div class="card-head"><div><h2>代记家长私密感受与照护情绪区（严格三出口隔离）</h2><p>本区记录缺省标记 is_private=1，绝对不会出现在看板摘要、复诊导出或 AI 对话上下文中</p></div>' +
        '<button type="button" class="btn-primary" data-action="add-feeling">＋ 写一条家长私密记录</button></div>' +
        '<ul class="list">' + (feels.map(function (f) {
          return '<li><div><strong>' + esc(f.topic || '家长私密随记') + '</strong> <span class="tag warn">🔒 私密隔离</span><p class="item-body">' + esc(f.body || '') + '</p><small>' + esc(f.notedOn || '') + ' · ' + esc(f.author || '代记家长') + '</small></div></li>'
        }).join('') || '<li class="muted">暂无私密记录</li>') + '</ul>' +
      '</section>'
    }

    var prep = filterPublicRecords(prof.visitPrep)
    return '<section class="card">' +
      '<div class="card-head"><div><h2>儿科内分泌与多学科复诊问题清单（' + prep.length + ' 条）</h2><p>由代记家长提前列好要带去门诊的血糖本、骨龄片与待问问题，一键生成脱敏复诊草稿</p></div>' +
      '<div class="toolbar"><button type="button" class="btn-ghost" data-action="add-visit-prep">＋ 新增待问问题</button><button type="button" class="btn-primary" data-action="draft-visit">送到 AI 整理</button></div></div>' +
      '<ul class="list">' + (prep.map(function (v) {
        return '<li><div><strong>' + esc(v.content) + '</strong> <span class="tag ' + (v.answeredOn ? 'ok' : '') + '">' + (v.answeredOn ? '已答复' : '待问') + '</span><small>来源：' + esc(v.sourceRef || '家长整理') + ' · ' + esc(v.addedOn || '') + '</small></div></li>'
      }).join('') || '<li class="muted">暂无复诊问题</li>') + '</ul>' +
    '</section>'
  }

  function openDialog(title, bodyHtml, onSubmit) {
    var dlg = $('#dialog'), t = $('#dialog-title'), b = $('#dialog-body'), form = $('#dialog-form')
    if (!dlg || !form) return
    t.textContent = title
    b.innerHTML = bodyHtml
    form.onsubmit = function (ev) {
      ev.preventDefault()
      var fd = new FormData(form)
      var obj = {}
      fd.forEach(function (v, k) { obj[k] = v })
      onSubmit(obj)
      dlg.close()
    }
    dlg.showModal()
  }

  function persistRecord(kind, payload, localApply) {
    var prof = currentProfile()
    localApply(prof)
    render()
    if (window.IGF1D_LIVE_API) {
      fetch((window.IGF1D_API_BASE || '') + '/api/records', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ kind: kind, profileKey: prof.id, payload: payload })
      }).then(function (r) {
        if (!r.ok) throw new Error('HTTP ' + r.status)
        showToast('已写入本机 SQLite 数据库')
      }).catch(function () {
        showToast('已在当前页面更新（离线演示态）')
      })
    } else {
      showToast('已保存至当前演示档案')
    }
  }

  function handleAction(act, el) {
    var prof = currentProfile()
    var today = data().TODAY || '2026-11-28'

    if (act === 'go-page') {
      var to = el.getAttribute('data-to')
      if (to) { state.page = to; render() }
      return
    }
    if (act === 'draft-visit') { postDraftToAgent(buildVisitDraft(prof)); return }

    if (act === 'create-subject') {
      openDialog('新建患儿档案（家长代记）',
        '<label class="fld"><span>患儿称呼/化名 *</span><input name="name" required placeholder="如：周小安"></label>' +
        '<label class="fld"><span>年龄（岁）</span><input name="ageYears" type="number" min="0" max="18" placeholder="如：5"></label>' +
        '<label class="fld"><span>基因与代记家长标签</span><input name="tag" placeholder="如：5岁 · GHR 变异 · 妈妈代记"></label>' +
        '<label class="fld"><span>确诊或启治起点日期</span><input name="anchorDate" type="date" value="' + today + '"></label>',
        function (v) {
          var newId = 'igf1d-' + Date.now().toString(36)
          var newProf = {
            id: newId, name: v.name.trim(), ageYears: v.ageYears ? Number(v.ageYears) : null, isDemo: false,
            tag: v.tag || '新建原发性 IGF-1 缺乏症（PIGFD）家长代记随访档案', headline: v.name.trim() + ' 的本机家长代记档案，可陆续录入 GHR/STAT5B/IGF1/IGFALS 基因原文、替卡生餐后 20 分钟内注射防低血糖日志及身高骨龄追赶轨迹。',
            anchorDate: v.anchorDate || today, anchorLabel: '建档起点', dashKeys: ['HEIGHT_SDS', 'GROWTH_VELOCITY_CM_YR', 'HYPOGLYCEMIA_MEAL_SYNC_GRADE', 'TONSILLAR_AIRWAY_SLEEP_GRADE'],
            igf1dRecord: {}, hypoglycemiaMealLogs: [], treatments: [], labs: [], growthBoneAgeLogs: [], ghIgf1AxisLogs: [], entAirwaySleepLogs: [], safetyOrganScreens: [], meds: [], visitPrep: [], feelings: [], reports: [], docs: [], hospitals: [], savedTrials: []
          }
          data().profiles.push(newProf)
          state.profileId = newId
          render()
          if (window.IGF1D_LIVE_API) {
            fetch((window.IGF1D_API_BASE || '') + '/api/subjects', {
              method: 'POST', headers: { 'content-type': 'application/json' },
              body: JSON.stringify({ profileKey: newId, name: newProf.name, ageYears: newProf.ageYears, tag: newProf.tag, anchorDate: newProf.anchorDate })
            }).then(function () { showToast('新患儿档案已持久化至本机 SQLite') }).catch(function () {})
          } else { showToast('已新建患儿档案：' + newProf.name) }
        })
      return
    }

    if (act === 'add-lab') {
      var cat = el.getAttribute('data-cat') || ''
      var opts = metricDefs().filter(function (d) { return !cat || d.category === cat }).map(function (d) {
        return '<option value="' + esc(d.key) + '">' + esc(shortTitleOf(d)) + '（' + esc(d.unit) + '）</option>'
      }).join('')
      openDialog('登记化验、指尖血糖或生长数值',
        '<label class="fld"><span>选择指标 *</span><select name="metricKey">' + opts + '</select></label>' +
        '<label class="fld"><span>日期 *</span><input name="date" type="date" value="' + today + '" required></label>' +
        '<label class="fld"><span>测量/观察数值 *</span><input name="value" type="number" step="any" required placeholder="输入客观数值"></label>' +
        '<label class="fld"><span>随访阶段或测量方式</span><input name="carePhase" placeholder="如：替卡生满10个月 / 注后2h指尖血糖"></label>' +
        '<label class="fld"><span>检验机构/备注</span><input name="note" placeholder="选填"></label>',
        function (v) {
          var d = defOf(v.metricKey)
          var rec = { metricKey: v.metricKey, date: v.date || today, value: Number(v.value), unit: d ? d.unit : '', carePhase: v.carePhase || '随访期', method: '手工登记', org: '家长代记', note: v.note || '' }
          persistRecord('lab', rec, function (p) { p.labs = (p.labs || []).concat([rec]) })
        })
      return
    }

    if (act === 'add-treatment') {
      openDialog('记录替卡生 BID、餐注防线或耳鼻喉干预事件（同步一图秀泳道）',
        '<label class="fld"><span>干预类别 *</span><select name="courseKind">' +
          '<option value="mecasermin_bid">重组人 IGF-1 替卡生（Mecasermin）BID 随餐注射</option>' +
          '<option value="meal_sync_glucose_guard">餐后 20 分钟内注射同步与指尖血糖防线</option>' +
          '<option value="ent_airway_support">耳鼻喉扁桃体/腺样体随访或消融置管</option>' +
          '<option value="immune_pulm_support">STAT5B 免疫与肺功能独立随访</option>' +
          '<option value="nutrition_carb_plan">含碳水正餐/加餐营养协调</option>' +
          '<option value="other">其他随访事件</option>' +
        '</select></label>' +
        '<label class="fld"><span>简短标题（用于泳道展示）*</span><input name="title" required placeholder="如：替卡生 0.08 mg/kg BID / 耳鼻喉随访"></label>' +
        '<label class="fld"><span>处方医嘱原文抄录</span><textarea name="regimenText" rows="2" placeholder="照处方抄录频次与餐后≤20分钟说明（具体剂量以处方为准）"></textarea></label>' +
        '<label class="fld"><span>开始日期 *</span><input name="startDate" type="date" value="' + today + '" required></label>' +
        '<label class="fld"><span>结束日期（在用中可留空）</span><input name="endDate" type="date"></label>' +
        '<label class="fld"><span>6 区轮换与耐受备注</span><input name="siteRotationNote" placeholder="如：腹部/大腿/上臂 6 区轮换，无局部硬结"></label>',
        function (v) {
          var rec = { courseKind: v.courseKind, title: v.title.trim(), regimenText: v.regimenText || '', startDate: v.startDate || today, endDate: v.endDate || null, siteRotationNote: v.siteRotationNote || '', statusText: v.endDate ? '已完成' : '在用中', org: '家长代记' }
          persistRecord('treatment', rec, function (p) { p.treatments = (p.treatments || []).concat([rec]) })
        })
      return
    }

    if (act === 'add-hypo-meal') {
      openDialog('登记替卡生餐注同步与低血糖防线日志',
        '<label class="fld"><span>记录日期 *</span><input name="loggedOn" type="date" value="' + today + '" required></label>' +
        '<label class="fld"><span>时点标签</span><input name="timepointLabel" value="日常餐注监测"></label>' +
        '<label class="fld"><span>餐注同步与低血糖分级（0–3 级）</span><input name="hypoglycemiaMealSyncGrade" type="number" min="0" max="3" value="0"></label>' +
        '<label class="fld"><span>餐后注射间隔（分钟，红线 ≤20）</span><input name="mealWindowMin" type="number" min="0" value="12"></label>' +
        '<label class="fld"><span>注后指尖血糖最低值 (mmol/L)</span><input name="fingerstickMinMmol" type="number" step="0.1" value="4.8"></label>' +
        '<label class="fld"><span>当月低血糖事件次数</span><input name="hypoEventsMonth" type="number" min="0" value="0"></label>' +
        '<label class="fld"><span>进食、补糖或停针执行事实</span><input name="carbRescueNote"></label>',
        function (v) {
          var rec = {
            loggedOn: v.loggedOn || today,
            timepointLabel: v.timepointLabel || '日常餐注监测',
            hypoglycemiaMealSyncGrade: v.hypoglycemiaMealSyncGrade !== '' ? Number(v.hypoglycemiaMealSyncGrade) : 0,
            mealWindowMin: v.mealWindowMin !== '' ? Number(v.mealWindowMin) : null,
            fingerstickMinMmol: v.fingerstickMinMmol !== '' ? Number(v.fingerstickMinMmol) : null,
            hypoEventsMonth: v.hypoEventsMonth !== '' ? Number(v.hypoEventsMonth) : 0,
            carbRescueNote: v.carbRescueNote || '',
            recorderOrg: '家长代记'
          }
          persistRecord('hypoglycemia_meal', rec, function (p) { p.hypoglycemiaMealLogs = [rec].concat(p.hypoglycemiaMealLogs || []) })
        })
      return
    }

    if (act === 'add-growth-bone') {
      openDialog('登记身高 SDS、年化 GV 与左手腕骨龄（BA-CA）',
        '<label class="fld"><span>测量日期 *</span><input name="measuredOn" type="date" value="' + today + '" required></label>' +
        '<label class="fld"><span>测量方式 *</span><select name="heightMode"><option value="站位身高（2岁后独立可比组）">站位身高（2岁后独立可比组）</option><option value="卧位身长（2岁前独立可比组）">卧位身长（2岁前独立可比组）</option></select></label>' +
        '<label class="fld"><span>身高/身长 (cm)</span><input name="heightCm" type="number" step="0.1"></label>' +
        '<label class="fld"><span>Height SDS (SD)</span><input name="heightSds" type="number" step="0.01"></label>' +
        '<label class="fld"><span>年化生长速率 GV (cm/yr)</span><input name="growthVelocityCmYr" type="number" step="0.1"></label>' +
        '<label class="fld"><span>骨龄 BA (岁)</span><input name="boneAgeYears" type="number" step="0.1"></label>' +
        '<label class="fld"><span>BA - CA (年)</span><input name="baMinusCaYears" type="number" step="0.1"></label>' +
        '<label class="fld"><span>门诊生长与骨龄原文备注</span><input name="growthBoneNote"></label>',
        function (v) {
          var rec = { measuredOn: v.measuredOn || today, heightMode: v.heightMode, heightCm: v.heightCm !== '' ? Number(v.heightCm) : null, heightSds: v.heightSds !== '' ? Number(v.heightSds) : null, growthVelocityCmYr: v.growthVelocityCmYr !== '' ? Number(v.growthVelocityCmYr) : null, boneAgeYears: v.boneAgeYears !== '' ? Number(v.boneAgeYears) : null, baMinusCaYears: v.baMinusCaYears !== '' ? Number(v.baMinusCaYears) : null, growthBoneNote: v.growthBoneNote || '', org: '家长代记' }
          persistRecord('growth_bone_age', rec, function (p) { p.growthBoneAgeLogs = [rec].concat(p.growthBoneAgeLogs || []) })
        })
      return
    }

    if (act === 'add-gh-axis') {
      openDialog('登记 GH-IGF-1 轴生化与生成试验',
        '<label class="fld"><span>检测日期 *</span><input name="testedOn" type="date" value="' + today + '" required></label>' +
        '<label class="fld"><span>基础/激发 GH (ng/mL)</span><input name="basalPeakGhNgMl" type="number" step="0.1"></label>' +
        '<label class="fld"><span>血清 IGF-1 (ng/mL)</span><input name="serumIgf1NgMl" type="number" step="0.1"></label>' +
        '<label class="fld"><span>IGF-1 SDS (SD)</span><input name="igf1Sds" type="number" step="0.01"></label>' +
        '<label class="fld"><span>血清 IGFBP-3 (μg/mL)</span><input name="igfbp3UgMl" type="number" step="0.01"></label>' +
        '<label class="fld"><span>生成试验或采样时点说明</span><input name="generationTestNote"></label>',
        function (v) {
          var rec = { testedOn: v.testedOn || today, testKind: 'followup_trough_peak', basalPeakGhNgMl: v.basalPeakGhNgMl !== '' ? Number(v.basalPeakGhNgMl) : null, serumIgf1NgMl: v.serumIgf1NgMl !== '' ? Number(v.serumIgf1NgMl) : null, igf1Sds: v.igf1Sds !== '' ? Number(v.igf1Sds) : null, igfbp3UgMl: v.igfbp3UgMl !== '' ? Number(v.igfbp3UgMl) : null, generationTestNote: v.generationTestNote || '', org: '家长代记' }
          persistRecord('gh_igf1_axis', rec, function (p) { p.ghIgf1AxisLogs = [rec].concat(p.ghIgf1AxisLogs || []) })
        })
      return
    }

    if (act === 'add-ent-airway') {
      openDialog('登记扁桃体/腺样体睡眠呼吸与中耳炎随访',
        '<label class="fld"><span>检查日期 *</span><input name="assessedOn" type="date" value="' + today + '" required></label>' +
        '<label class="fld"><span>扁桃体气道睡眠分级（0–3 级）</span><input name="tonsillarAirwayGrade" type="number" min="0" max="3" value="1"></label>' +
        '<label class="fld"><span>睡眠 AHI (次/h)</span><input name="sleepAhiEventsHr" type="number" step="0.1"></label>' +
        '<label class="fld"><span>夜间最低 SpO2 (%)</span><input name="nightMinSpo2Pct" type="number" step="0.1"></label>' +
        '<label class="fld"><span>近 6 个月中耳炎发作次数</span><input name="otitisEpisodes6m" type="number" min="0" value="0"></label>' +
        '<label class="fld"><span>扁桃体度数与鼓室图原文</span><input name="tonsillarEntNote"></label>',
        function (v) {
          var rec = { assessedOn: v.assessedOn || today, tonsillarAirwayGrade: v.tonsillarAirwayGrade !== '' ? Number(v.tonsillarAirwayGrade) : 1, sleepAhiEventsHr: v.sleepAhiEventsHr !== '' ? Number(v.sleepAhiEventsHr) : null, nightMinSpo2Pct: v.nightMinSpo2Pct !== '' ? Number(v.nightMinSpo2Pct) : null, otitisEpisodes6m: v.otitisEpisodes6m !== '' ? Number(v.otitisEpisodes6m) : 0, tonsillarEntNote: v.tonsillarEntNote || '', org: '家长代记' }
          persistRecord('ent_airway_sleep', rec, function (p) { p.entAirwaySleepLogs = [rec].concat(p.entAirwaySleepLogs || []) })
        })
      return
    }

    if (act === 'add-safety-organ') {
      openDialog('登记多系统安全筛查（注射部位/眼底/心超/STAT5B）',
        '<label class="fld"><span>日期 *</span><input name="screenedOn" type="date" value="' + today + '" required></label>' +
        '<label class="fld"><span>注射部位脂肪增生径 (mm)</span><input name="lipohypertrophyMm" type="number" step="0.1" value="0"></label>' +
        '<label class="fld"><span>月头痛记录天数</span><input name="headacheDaysMonth" type="number" min="0" value="0"></label>' +
        '<label class="fld"><span>心超 LVMI (g/m²)</span><input name="heartLvmiGm2" type="number" step="0.1"></label>' +
        '<label class="fld"><span>眼底与颅内压检查原文</span><input name="fundusNeuroNote"></label>' +
        '<label class="fld"><span>心超/脊柱/STAT5B 免疫肺功能原文</span><input name="skeletalCardioNote"></label>',
        function (v) {
          var rec = { screenedOn: v.screenedOn || today, organTrack: 'injection_site', lipohypertrophyMm: v.lipohypertrophyMm !== '' ? Number(v.lipohypertrophyMm) : 0, headacheDaysMonth: v.headacheDaysMonth !== '' ? Number(v.headacheDaysMonth) : 0, heartLvmiGm2: v.heartLvmiGm2 !== '' ? Number(v.heartLvmiGm2) : null, fundusNeuroNote: v.fundusNeuroNote || '', skeletalCardioNote: v.skeletalCardioNote || '', org: '家长代记' }
          persistRecord('safety_organ', rec, function (p) { p.safetyOrganScreens = [rec].concat(p.safetyOrganScreens || []) })
        })
      return
    }

    if (act === 'add-visit-prep') {
      openDialog('新增家长复诊待问问题',
        '<label class="fld"><span>问题内容 *</span><textarea name="content" rows="3" required placeholder="输入下次复诊想问儿科内分泌/耳鼻喉/遗传医生的问题"></textarea></label>' +
        '<label class="fld"><span>关联记录</span><input name="sourceRef" placeholder="如：餐后低血糖日志 / GV与骨龄 / 扁桃体睡眠AHI"></label>',
        function (v) {
          var rec = { kind: 'question', content: v.content.trim(), sourceRef: v.sourceRef || '家长整理', addedOn: today, answeredOn: null, selectedForExport: true }
          persistRecord('visit_prep', rec, function (p) { p.visitPrep = (p.visitPrep || []).concat([rec]) })
        })
      return
    }

    if (act === 'add-feeling') {
      openDialog('写一条家长私密感受（严格三出口隔离）',
        '<label class="fld"><span>主题</span><input name="topic" placeholder="如：餐注防低血糖的紧张或校园沟通心情"></label>' +
        '<label class="fld"><span>内容 *</span><textarea name="body" rows="3" required></textarea></label>',
        function (v) {
          var rec = { kind: 'feel', notedOn: today, topic: v.topic || '家长私密随记', body: v.body.trim(), author: '代记家长', private: true }
          persistRecord('feeling', rec, function (p) { p.feelings = [rec].concat(p.feelings || []) })
        })
      return
    }

    if (act === 'add-med') {
      openDialog('照处方抄录在用药物',
        '<label class="fld"><span>药物名称 *</span><input name="name" required placeholder="如：重组人 IGF-1（替卡生 Mecasermin）"></label>' +
        '<label class="fld"><span>处方医嘱原文（以处方为准）</span><input name="schedule" placeholder="如：早晚餐后 ≤20 分钟皮下注射（以处方为准）"></label>' +
        '<label class="fld"><span>开具科室/备注</span><input name="note"></label>',
        function (v) {
          var rec = { name: v.name.trim(), schedule: v.schedule || '以处方为准', since: today, note: v.note || '' }
          persistRecord('med', rec, function (p) { p.meds = (p.meds || []).concat([rec]) })
        })
      return
    }

    if (act === 'add-doc') {
      openDialog('登记资料原件',
        '<label class="fld"><span>文件名称 *</span><input name="name" required placeholder="如：2026-11-28_血清IGF-1与左手腕骨龄报告.pdf"></label>' +
        '<label class="fld"><span>资料类型</span><input name="docType" value="检查报告原件"></label>',
        function (v) {
          var rec = { name: v.name.trim(), docType: v.docType || '检查报告原件', docDate: today, state: '已登记' }
          persistRecord('doc', rec, function (p) { p.docs = [rec].concat(p.docs || []) })
        })
      return
    }

    if (act === 'add-hospital') {
      openDialog('登记就诊医院与专科门诊',
        '<label class="fld"><span>医院名称 *</span><input name="name" required></label>' +
        '<label class="fld"><span>科室</span><input name="dept" placeholder="如：小儿内分泌遗传代谢科 / 耳鼻喉睡眠中心"></label>' +
        '<label class="fld"><span>门诊时间/联络备忘</span><input name="contact"></label>',
        function (v) {
          var rec = { name: v.name.trim(), dept: v.dept || '', contact: v.contact || '' }
          prof.hospitals = (prof.hospitals || []).concat([rec])
          render()
          if (window.IGF1D_LIVE_API) {
            fetch((window.IGF1D_API_BASE || '') + '/api/hospitals', {
              method: 'POST', headers: { 'content-type': 'application/json' },
              body: JSON.stringify({ profileKey: prof.id, name: rec.name, dept: rec.dept, contact: rec.contact })
            }).catch(function () {})
          }
          showToast('已登记就诊医院')
        })
      return
    }

    if (act === 'run-local-extract') {
      var txt = ($('#local-import-text') && $('#local-import-text').value) || ''
      if (!txt.trim()) { showToast('请先粘贴报告文本'); return }
      var found = []
      var lines = txt.split(/\r?\n/)
      var curDate = today
      lines.forEach(function (line) {
        var dm = line.match(/(\d{4}-\d{2}-\d{2})/)
        if (dm) curDate = dm[1]
        metricDefs().forEach(function (d) {
          var m = line.match(new RegExp('(?:' + d.key + '|' + shortTitleOf(d).replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + ')\\s*[:：\\s]\\s*([+-]?\\d+(?:\\.\\d+)?)', 'i'))
          if (m) found.push({ metricCode: d.key, valueNum: Number(m[1]), unitRaw: d.unit, occurredAt: curDate, sourceText: line.trim() })
        })
      })
      state.lastImportCandidates = found
      render()
      showToast(found.length ? '本机抽取 ' + found.length + ' 条候选' : '未识别出原发性 IGF-1 缺乏症核心指标')
    }
  }

  function render() {
    var prof = currentProfile()
    var sel = $('#profile-select')
    if (sel) {
      sel.innerHTML = (data().profiles || []).map(function (p) {
        return '<option value="' + esc(p.id) + '"' + (p.id === prof.id ? ' selected' : '') + '>' + esc(p.name) + '</option>'
      }).join('')
    }
    var meta = $('#profile-meta')
    if (meta) meta.textContent = prof.tag || ''

    var nav = $('#nav')
    if (nav) {
      nav.innerHTML = NAV_ITEMS.map(function (item) {
        return '<button type="button" class="nav-btn' + (state.page === item.key ? ' active' : '') + '" data-nav="' + item.key + '"><span>' + esc(item.label) + '</span><small>' + esc(item.sub) + '</small></button>'
      }).join('')
    }

    var curNav = NAV_ITEMS[0]
    for (var i = 0; i < NAV_ITEMS.length; i++) if (NAV_ITEMS[i].key === state.page) curNav = NAV_ITEMS[i]
    if ($('#page-title')) $('#page-title').textContent = curNav.label
    if ($('#page-sub')) $('#page-sub').textContent = curNav.sub

    var curSub = state.sub[curNav.key] || curNav.subs[0].key
    var subtabs = $('#subtabs')
    if (subtabs) {
      subtabs.innerHTML = curNav.subs.map(function (s) {
        return '<button type="button" role="tab" class="subtab' + (curSub === s.key ? ' active' : '') + '" aria-selected="' + (curSub === s.key ? 'true' : 'false') + '" data-sub="' + s.key + '">' + esc(s.label) + '</button>'
      }).join('')
    }

    var main = $('#main')
    if (main) {
      if (state.page === 'dashboard') main.innerHTML = renderDashboard(prof, curSub)
      else if (state.page === 'metrics') main.innerHTML = renderMetrics(prof, curSub)
      else if (state.page === 'timeline') main.innerHTML = renderTimeline(prof, curSub)
      else if (state.page === 'treatment') main.innerHTML = renderTreatment(prof, curSub)
      else if (state.page === 'care') main.innerHTML = renderCare(prof, curSub)
      else if (state.page === 'trials') main.innerHTML = renderTrials(prof, curSub)
      else if (state.page === 'records') main.innerHTML = renderRecords(prof, curSub)
      else if (state.page === 'visits') main.innerHTML = renderVisits(prof, curSub)
    }
  }

  function bindEvents() {
    document.addEventListener('click', function (ev) {
      var navBtn = ev.target.closest('[data-nav]')
      if (navBtn) { state.page = navBtn.getAttribute('data-nav'); render(); return }

      var subBtn = ev.target.closest('[data-sub]')
      if (subBtn) { state.sub[state.page] = subBtn.getAttribute('data-sub'); render(); return }

      var flipCard = ev.target.closest('[data-flip]')
      if (flipCard) {
        var k = flipCard.getAttribute('data-flip')
        state.flipped[k] = !state.flipped[k]
        flipCard.classList.toggle('flipped', state.flipped[k])
        return
      }

      var dot = ev.target.closest('[data-pin-metric]')
      if (dot) {
        var mk = dot.getAttribute('data-pin-metric'), idx = Number(dot.getAttribute('data-pin-idx'))
        var def = defOf(mk), rows = labsFor(currentProfile(), mk, state.range)
        if (def && rows[idx]) {
          state.pinnedPoint = { title: shortTitleOf(def), date: rows[idx].date, value: fmtNum(rows[idx].value, def.decimals), unit: def.unit, org: rows[idx].org }
          render()
        }
        return
      }

      var actBtn = ev.target.closest('[data-action]')
      if (actBtn) { handleAction(actBtn.getAttribute('data-action'), actBtn); return }
    })

    document.addEventListener('change', function (ev) {
      var t = ev.target
      if (t.id === 'profile-select') {
        state.profileId = t.value
        var prof = currentProfile()
        state.sel = (prof.dashKeys && prof.dashKeys.length) ? prof.dashKeys.slice() : ['HEIGHT_SDS', 'GROWTH_VELOCITY_CM_YR', 'HYPOGLYCEMIA_MEAL_SYNC_GRADE', 'TONSILLAR_AIRWAY_SLEEP_GRADE']
        state.pinnedPoint = null
        render()
      } else if (t.id === 'chart-range') {
        state.range = t.value; render()
      } else if (t.id === 'toggle-episodes') {
        state.showEpisodes = t.checked; render()
      } else if (t.hasAttribute('data-pick-metric')) {
        var k = t.getAttribute('data-pick-metric')
        var idx = state.sel.indexOf(k)
        if (t.checked && idx < 0) state.sel.push(k)
        if (!t.checked && idx >= 0) state.sel.splice(idx, 1)
        render()
      } else if (t.id === 'trial-type') { state.trialPrefs.type = t.value; render()
      } else if (t.id === 'trial-region') { state.trialPrefs.region = t.value; render()
      } else if (t.id === 'trial-subtype') { state.trialPrefs.subtype = t.value; render() }
    })

    document.addEventListener('input', function (ev) {
      if (ev.target.id === 'trial-kw') { state.trialPrefs.keyword = ev.target.value; render() }
    })

    if ($('#btn-theme')) $('#btn-theme').onclick = function () {
      state.themeIdx = (state.themeIdx + 1) % THEMES.length
      document.documentElement.setAttribute('data-theme', THEMES[state.themeIdx])
    }
    if ($('#btn-font')) $('#btn-font').onclick = function () {
      state.largeFont = !state.largeFont
      document.body.classList.toggle('large', state.largeFont)
    }
    if ($('#btn-menu')) $('#btn-menu').onclick = function () {
      var sb = $('#sidebar'); if (sb) sb.classList.toggle('open')
    }
    if ($('#agent-toggle')) $('#agent-toggle').onclick = function () {
      var p = $('#agent-pane'); if (p) p.classList.toggle('collapsed')
    }
    if ($('#btn-agent-close')) $('#btn-agent-close').onclick = function () {
      var p = $('#agent-pane'); if (p) p.classList.add('collapsed')
    }
    if ($('#btn-agent-send')) $('#btn-agent-send').onclick = function () {
      var inp = $('#agent-input'), body = $('#agent-body')
      if (!inp || !body || !inp.value.trim()) return
      var txt = inp.value.trim()
      body.innerHTML += '<div class="agent-msg user">' + esc(txt) + '</div>' +
        '<div class="agent-msg bot">（演示模式）已收到脱敏复诊草稿；在 DSH Desktop 宿主态中，右侧将直接承接原生 AI 对话引擎。</div>'
      inp.value = ''
      body.scrollTop = body.scrollHeight
    }
    if ($('#dialog-close')) $('#dialog-close').onclick = function () { $('#dialog').close() }
    if ($('#dialog-cancel')) $('#dialog-cancel').onclick = function () { $('#dialog').close() }
  }

  window.IGF1D_APP = {
    info: APP_INFO,
    state: state,
    render: render
  }

  document.addEventListener('DOMContentLoaded', function () {
    bindEvents()
    render()
  })
})()


/* ── 开发版/宿主态数据源（scripts/migrate-public.mjs 注入点；原型无此块）── */
;(function () {
  var apiBase = "__API_BASE__"
  if (location.protocol === 'file:') return
  if (window.parent !== window) {
    var dieIds = ['agent-pane', 'agent-splitter', 'agent-toggle']
    for (var i = 0; i < dieIds.length; i++) {
      var dead = document.getElementById(dieIds[i])
      if (dead && dead.parentNode) dead.parentNode.removeChild(dead)
    }
  }
  window.IGF1D_API_BASE = apiBase
  fetch(apiBase + '/api/bootstrap').then(function (r) {
    if (!r.ok) throw new Error('HTTP ' + r.status)
    return r.json()
  }).then(function (b) {
    if (!b || !Array.isArray(b.profiles) || !b.profiles.length || b.TODAY == null) throw new Error('bootstrap 形状不符')
    window.IGF1D_LIVE_API = true
    window.DEMO_DATA.TODAY = b.TODAY
    window.DEMO_DATA.profiles = b.profiles
    if (Array.isArray(b.METRIC_DEFS) && b.METRIC_DEFS.length) window.DEMO_DATA.METRIC_DEFS = b.METRIC_DEFS
    if (Array.isArray(b.METRIC_GROUPS) && b.METRIC_GROUPS.length) window.DEMO_DATA.METRIC_GROUPS = b.METRIC_GROUPS
    var app = window.IGF1D_APP
    if (app && app.render) {
      app.state.profileId = b.profiles[0].id
      app.render()
    }
  }).catch(function (e) {
    console.warn('[igfpal] bootstrap 不可用，继续使用演示数据：', String((e && e.message) || e))
  })
  fetch(apiBase + '/api/trials').then(function (r) {
    return r.ok ? r.json() : null
  }).then(function (t) {
    if (t && Array.isArray(t.records) && t.records.length && window.IGF1D_APP) {
      window.IGF1D_APP.state.trialRecords = t.records
      if (t.total) window.IGF1D_APP.state.trialSnapshotTotal = t.total
      if (window.IGF1D_APP.state.page === 'trials') window.IGF1D_APP.render()
    }
  }).catch(function () {})
})()
