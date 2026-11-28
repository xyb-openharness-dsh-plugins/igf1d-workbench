/* 原发性胰岛素样生长因子-1 缺乏症（PIGFD / Laron 综合征 · 小素宝 IgfPal · 罕见病 R3 #65）规范化数据模型（schema.sql / 0001_initial）
 *
 * 家族四条契约：
 *   1. 看法恒不为结论（viewpoints 只是家长代记与科普视角记录，无 is_conclusion 列）；
 *   2. 显式 null ≠ 0：未知日期、缺失测量值一律 NULL，不用空串或 0 冒充；
 *   3. 更正只新增版本，不覆盖（事实表带 ver 与 superseded_by，历史行保留）；
 *   4. 事实四层不合并（原始文件 / 导入候选 / 核对事实 / 指标观测分表存放）。
 *
 * 原发性 IGF-1 缺乏症（PIGFD）数据层红线（0 主观判断列）：
 *   A. 全库不设任何主观判断类、综合评分推算类或入选资格类列名；
 *   B. GHR / STAT5B / IGF1 / IGFALS 基因报告原文、IGF-1 生成试验与既往 rhGH 试治记录均原话照录，工作台绝不推算；
 *   C. 9 大分组 28 项核心指标（含 HYPOGLYCEMIA_MEAL_SYNC_GRADE / TONSILLAR_AIRWAY_SLEEP_GRADE / GROWTH_CATCHUP_VELOCITY_GRADE 离散散点）仅存客观数值与参考区间；
 *   D. 临床试验匹配仅存核对项数（matched_count / checked_count / unknown_count），pct 读时计算；
 *   E. 私密记录三出口隔离：所有含隐私敏感风险的表均设 is_private（feelings_logs 缺省为 1），
 *      读模型看板摘要 / 复诊导出 / AI 上下文三出口共用同一 filterPublicRecords() 强制排除 is_private=1。
 */

PRAGMA foreign_keys = ON;

/* ---------- 一、档案与页面目录（4） ---------- */

CREATE TABLE IF NOT EXISTS subjects (
  profile_key   TEXT PRIMARY KEY,
  name          TEXT NOT NULL,
  age_years     INTEGER,
  meta          TEXT,            -- 侧栏第二行（如 5岁6个月 · GHR 纯合变异 Laron型 · 陈妈妈代记）
  headline      TEXT,            -- 看板顶部客观事实摘要
  anchor_date   TEXT,            -- 确诊或替卡生启治随访锚点（YYYY-MM-DD，无则 NULL）
  anchor_label  TEXT,            -- 如「替卡生启治随访起点」「多学科确认随访起点」
  action_plan   TEXT,            -- 医生低血糖应急与随访计划【原话照录】，界面不生成；无则 NULL
  dash_keys     TEXT,            -- JSON 数组：看板快捷卡键序
  created_on    TEXT,
  is_demo       INTEGER NOT NULL DEFAULT 0
);

CREATE TABLE IF NOT EXISTS section_titles (
  profile_key TEXT NOT NULL REFERENCES subjects(profile_key),
  key         TEXT NOT NULL,
  title       TEXT NOT NULL,
  ord         INTEGER NOT NULL DEFAULT 0,
  PRIMARY KEY (profile_key, key)
);

CREATE TABLE IF NOT EXISTS metric_defs (
  key           TEXT PRIMARY KEY,
  title         TEXT NOT NULL,
  category      TEXT NOT NULL,   -- 9大随访分组 key
  unit          TEXT NOT NULL,
  decimals      INTEGER NOT NULL DEFAULT 1,
  chart_mode    TEXT NOT NULL DEFAULT 'curve', -- curve（连续曲线） / dots（离散散点，不连折线）
  change_mode   TEXT NOT NULL DEFAULT 'pct',   -- pct / abs
  color         TEXT NOT NULL,
  ctcae_term    TEXT,            -- 关联 NHC 2025 / OMIM #262500 / Eu-IGFD 条目，无则 NULL
  note          TEXT,
  ord           INTEGER NOT NULL DEFAULT 0
);

CREATE TABLE IF NOT EXISTS metric_group_titles (
  profile_key TEXT NOT NULL REFERENCES subjects(profile_key),
  category    TEXT NOT NULL,
  title       TEXT NOT NULL,
  ord         INTEGER NOT NULL DEFAULT 0,
  PRIMARY KEY (profile_key, category)
);

/* ---------- 二、核心化验与监测指标（1） ---------- */

CREATE TABLE IF NOT EXISTS lab_results (
  id            INTEGER PRIMARY KEY AUTOINCREMENT,
  profile_key   TEXT NOT NULL REFERENCES subjects(profile_key),
  metric_key    TEXT NOT NULL REFERENCES metric_defs(key),
  measured_on   TEXT,            -- YYYY-MM-DD，未知则 NULL
  care_phase    TEXT,            -- 确诊基线 / 替卡生启治第2月 / 第6月随访 / 第12月随访 / 第18月随访
  value         REAL,            -- 数值型测量值
  value_text    TEXT,            -- 补充文本
  unit          TEXT,
  ref_low       REAL,            -- 报告自带参考下限
  ref_high      REAL,            -- 报告自带参考上限
  method        TEXT,            -- 化学发光免疫法 / 指尖血糖仪 / 门诊立位身高计 / 多导睡眠监测 / 左手腕骨龄X线 / 家长代记
  org           TEXT,            -- 检验/影像机构或「家长代记」
  report_id     TEXT,
  is_private    INTEGER NOT NULL DEFAULT 0,
  note          TEXT,
  ver           INTEGER NOT NULL DEFAULT 1,
  superseded_by INTEGER
);

/* ---------- 三、原发性 IGF-1 缺乏症（PIGFD）家长代记专属临床实体（7） ---------- */

/* 1. GHR / STAT5B / IGF1 / IGFALS 基因档案与 GH 抵抗原话照录 */
CREATE TABLE IF NOT EXISTS igf1d_genetic_profiles (
  id                       INTEGER PRIMARY KEY AUTOINCREMENT,
  profile_key              TEXT NOT NULL REFERENCES subjects(profile_key),
  specimen_date            TEXT,            -- 基因检测或确诊报告日期
  gene_symbol_text         TEXT NOT NULL,   -- GHR (5p13.1-p12) / STAT5B (17q21.2) / IGF1 / IGFALS 报告原文
  variant_verbatim_text    TEXT NOT NULL,   -- 变异位点与氨基酸改变报告原文（工作台绝不重分类）
  inheritance_origin_text  TEXT,            -- 常染色体隐性纯合/复合杂合与亲代验证原文
  gh_resistance_text       TEXT,            -- 高GH伴极低IGF-1/IGFBP-3与IGF-1生成试验无应答病历原话
  prior_rhgh_trial_text    TEXT,            -- 既往外院常规rhGH试治无效或直接跳过病历原话照录
  caregiver_proxy_text     TEXT,            -- 代记家长称谓与家庭遗传咨询记录原话
  report_org               TEXT,
  report_ref               TEXT,
  is_private               INTEGER NOT NULL DEFAULT 0,
  ver                      INTEGER NOT NULL DEFAULT 1,
  superseded_by            INTEGER,
  created_on               TEXT
);

/* 2. 重组人 IGF-1 替卡生（Mecasermin）BID 治疗、餐注同步与辅助干预历程（同步一图秀泳道） */
CREATE TABLE IF NOT EXISTS mecasermin_therapy_logs (
  id                       INTEGER PRIMARY KEY AUTOINCREMENT,
  profile_key              TEXT NOT NULL REFERENCES subjects(profile_key),
  course_kind              TEXT NOT NULL,   -- mecasermin_bid / meal_sync_glucose_guard / ent_airway_support / nutrition_carb_plan / immune_pulm_support / other
  title                    TEXT NOT NULL,   -- 简短标签（用于一图秀泳道）
  regimen_text             TEXT,            -- 照处方抄录的完整医嘱原话（不换算剂量、不给加减量建议）
  start_date               TEXT NOT NULL,
  end_date                 TEXT,            -- NULL 表示在用中
  adherence_pct            REAL,            -- 家长代记 BID 打卡依从率（%）
  meal_sync_rate_pct       REAL,            -- 餐后 20 分钟内注射同步率（%）
  missed_hold_count        INTEGER,         -- 漏注或因病拒食按医嘱停注次数
  site_rotation_note       TEXT,            -- 腹部/大腿外侧/上臂外侧轮换与局部耐受记录原话
  status_text              TEXT,            -- 在用中 / 已完成 / 暂停观察中
  org                      TEXT,
  note                     TEXT,
  is_private               INTEGER NOT NULL DEFAULT 0,
  ver                      INTEGER NOT NULL DEFAULT 1,
  superseded_by            INTEGER,
  created_on               TEXT
);

/* 3. 替卡生餐后 20 分钟内注射同步与指尖血糖/低血糖防线日志（表达面与血糖面并置，不写因果） */
CREATE TABLE IF NOT EXISTS hypoglycemia_meal_logs (
  id                         INTEGER PRIMARY KEY AUTOINCREMENT,
  profile_key                TEXT NOT NULL REFERENCES subjects(profile_key),
  logged_on                  TEXT NOT NULL,
  timepoint_label            TEXT NOT NULL,   -- baseline / titration / maintenance / sick_day_hold
  hypoglycemia_meal_sync_lvl INTEGER,         -- 餐注同步与低血糖安全分级（0–4 离散节点）
  fingerstick_min_mmol       REAL,            -- 指尖血糖最低值（mmol/L）
  hypo_events_month          INTEGER,         -- 当月记录低血糖事件次数（次/月）
  meal_window_min            INTEGER,         -- 进食与注射间隔分钟数（目标 ≤20 分钟）
  carb_rescue_note           TEXT,            -- 症状观察（出冷汗/乏力/颤抖）、口服补糖或拒食暂停注射执行事实
  igf1_paired_val            REAL,            -- 同期并置血清 IGF-1（ng/mL，仅并列展示不写因果）
  recorder_org               TEXT,
  note                       TEXT,
  is_private                 INTEGER NOT NULL DEFAULT 0,
  ver                        INTEGER NOT NULL DEFAULT 1,
  superseded_by              INTEGER,
  created_on                 TEXT
);

/* 4. 生长发育测量（区分卧位身长/站位身高）、Height SDS、年化生长速率 GV 与骨龄 BA 日志 */
CREATE TABLE IF NOT EXISTS growth_bone_age_logs (
  id                        INTEGER PRIMARY KEY AUTOINCREMENT,
  profile_key               TEXT NOT NULL REFERENCES subjects(profile_key),
  measured_on               TEXT NOT NULL,
  height_mode               TEXT NOT NULL,   -- 站位身高（2岁后独立可比组） / 卧位身长（2岁前独立可比组）
  height_cm                 REAL,            -- 身高或身长（cm）
  height_sds                REAL,            -- 身高标准差评分 Height SDS（SD）
  growth_velocity_cm_yr     REAL,            -- 年化生长速率 GV（cm/年）
  catchup_velocity_lvl      INTEGER,         -- 生长追赶速率阶段分级（0–4 离散节点）
  weight_kg                 REAL,            -- 体重（kg）
  bmi_sds                   REAL,            -- BMI 年龄别 SDS（SD）
  bone_age_years            REAL,            -- 左手腕骨龄 BA（岁）
  ba_minus_ca_years         REAL,            -- 骨龄减实足年龄 BA-CA（岁）
  growth_bone_note          TEXT,            -- 门诊生长曲线与骨龄片报告原文
  org                       TEXT,
  note                      TEXT,
  is_private                INTEGER NOT NULL DEFAULT 0,
  ver                       INTEGER NOT NULL DEFAULT 1,
  superseded_by             INTEGER
);

/* 5. GH-IGF-1 轴生化与 IGF-1 生成试验记录 */
CREATE TABLE IF NOT EXISTS gh_igf1_axis_logs (
  id                     INTEGER PRIMARY KEY AUTOINCREMENT,
  profile_key            TEXT NOT NULL REFERENCES subjects(profile_key),
  tested_on              TEXT NOT NULL,
  test_kind              TEXT NOT NULL,   -- baseline_axis / igf1_generation_test / followup_trough_peak
  basal_peak_gh_ng_ml    REAL,            -- 基础或激发峰值血清 GH（ng/mL）
  serum_igf1_ng_ml       REAL,            -- 血清 IGF-1（ng/mL）
  igf1_sds               REAL,            -- 血清 IGF-1 SDS（SD）
  igfbp3_ug_ml           REAL,            -- 血清 IGFBP-3（μg/mL）
  fasting_insulin_uiu    REAL,            -- 空腹胰岛素（μIU/mL）
  generation_test_note   TEXT,            -- IGF-1 生成试验前后对比或采样时点（谷/峰浓度）原话
  org                    TEXT,
  note                   TEXT,
  is_private             INTEGER NOT NULL DEFAULT 0,
  ver                    INTEGER NOT NULL DEFAULT 1,
  superseded_by          INTEGER
);

/* 6. 扁桃体/腺样体肥大、睡眠呼吸监测（AHI/SpO2）与渗出性中耳炎耳鼻喉随访 */
CREATE TABLE IF NOT EXISTS ent_airway_sleep_logs (
  id                       INTEGER PRIMARY KEY AUTOINCREMENT,
  profile_key              TEXT NOT NULL REFERENCES subjects(profile_key),
  assessed_on              TEXT NOT NULL,
  tonsillar_airway_lvl     INTEGER,         -- 扁桃体气道与睡眠呼吸分级（0–4 离散节点）
  sleep_ahi_events_hr      REAL,            -- 多导睡眠监测 AHI（次/小时）
  night_min_spo2_pct       REAL,            -- 夜间最低脉氧饱和度 SpO2（%）
  otitis_episodes_6m       INTEGER,         -- 近 6 个月渗出性中耳炎发作次数（次）
  tonsillar_ent_note       TEXT,            -- 扁桃体度数、腺样体鼻咽镜/侧位片与中耳炎听力筛查原话
  next_due_note            TEXT,            -- 下次耳鼻喉复查计划原话
  org                      TEXT,
  note                     TEXT,
  is_private               INTEGER NOT NULL DEFAULT 0,
  ver                      INTEGER NOT NULL DEFAULT 1,
  superseded_by            INTEGER
);

/* 7. 注射部位脂肪增生、颅内压/眼底、骨骼（SCFE）与心超多系统安全筛查轨道 */
CREATE TABLE IF NOT EXISTS safety_organ_screens (
  id                       INTEGER PRIMARY KEY AUTOINCREMENT,
  profile_key              TEXT NOT NULL REFERENCES subjects(profile_key),
  screened_on              TEXT NOT NULL,
  organ_track              TEXT NOT NULL,   -- injection_site / neuro_fundus / cardio_echo / skeletal_hip / immune_pulm
  lipohypertrophy_mm       REAL,            -- 注射部位脂肪增生最大径（mm）
  headache_days_month      INTEGER,         -- 月头痛记录天数（天/月）
  heart_lvmi_gm2           REAL,            -- 超声心动图左室心肌质量指数 LVMI（g/m²）
  fundus_neuro_note        TEXT,            -- 眼科眼底视乳头检查与头痛/颅内压排查原话
  skeletal_cardio_note     TEXT,            -- 髋膝关节（排除 SCFE）、脊柱、心超及 STAT5B 免疫/肺部随访原话
  next_due_note            TEXT,            -- 下次专科复查安排原话
  org                      TEXT,
  note                     TEXT,
  is_private               INTEGER NOT NULL DEFAULT 0,
  ver                      INTEGER NOT NULL DEFAULT 1,
  superseded_by            INTEGER
);

/* ---------- 四、私密感受、复诊准备与临床试验（4） ---------- */

CREATE TABLE IF NOT EXISTS feelings_logs (
  id            INTEGER PRIMARY KEY AUTOINCREMENT,
  profile_key   TEXT NOT NULL REFERENCES subjects(profile_key),
  kind          TEXT NOT NULL,   -- feel / hypo_anxiety / school_social / family
  noted_on      TEXT NOT NULL,
  topic         TEXT,            -- 夜间测血糖焦虑 / 校园身高差异与餐注协调 / 长期注射情绪
  body          TEXT NOT NULL,
  author        TEXT,            -- 代记家长（陈妈妈 / 李爸爸）
  is_private    INTEGER NOT NULL DEFAULT 1,
  ver           INTEGER NOT NULL DEFAULT 1,
  superseded_by INTEGER
);

CREATE TABLE IF NOT EXISTS visit_prep_items (
  id                  INTEGER PRIMARY KEY AUTOINCREMENT,
  profile_key         TEXT NOT NULL REFERENCES subjects(profile_key),
  item_kind           TEXT NOT NULL, -- question / checklist / reminder
  content             TEXT NOT NULL,
  source_ref          TEXT,          -- 来源说明（如 餐后低血糖日志 / GV追赶曲线与骨龄 / 扁桃体与AHI复查）
  selected_for_export INTEGER NOT NULL DEFAULT 1,
  added_on            TEXT,
  answered_on         TEXT,          -- NULL = 待问
  is_private          INTEGER NOT NULL DEFAULT 0,
  ver                 INTEGER NOT NULL DEFAULT 1,
  superseded_by       INTEGER
);

CREATE TABLE IF NOT EXISTS trials_matches (
  id                INTEGER PRIMARY KEY AUTOINCREMENT,
  profile_key       TEXT NOT NULL REFERENCES subjects(profile_key),
  nct_id            TEXT NOT NULL,
  record_id         TEXT NOT NULL,
  snapshot_date     TEXT NOT NULL,
  tier_label        TEXT NOT NULL, -- 字段都对得上 / 部分对得上 / 需补充信息 / 硬性条件不满足
  matched_count     INTEGER NOT NULL DEFAULT 0,
  checked_count     INTEGER NOT NULL DEFAULT 0,
  unknown_count     INTEGER NOT NULL DEFAULT 0,
  evidence_json     TEXT,
  status_note       TEXT NOT NULL DEFAULT '登记状态，未核实',
  is_saved          INTEGER NOT NULL DEFAULT 0,
  user_track_state  TEXT,          -- 在跟 / 准备问 / 已归档
  saved_on          TEXT,
  note              TEXT,
  UNIQUE (profile_key, nct_id)
);

CREATE TABLE IF NOT EXISTS viewpoints (
  id            INTEGER PRIMARY KEY AUTOINCREMENT,
  profile_key   TEXT NOT NULL REFERENCES subjects(profile_key),
  scope         TEXT,
  body          TEXT NOT NULL,
  author        TEXT,
  is_private    INTEGER NOT NULL DEFAULT 0,
  ver           INTEGER NOT NULL DEFAULT 1,
  superseded_by INTEGER
);

/* ---------- 五、资料档案、用药、医院与导入闭环（9） ---------- */

CREATE TABLE IF NOT EXISTS reports (
  id            INTEGER PRIMARY KEY AUTOINCREMENT,
  profile_key   TEXT NOT NULL REFERENCES subjects(profile_key),
  report_key    TEXT,
  title         TEXT NOT NULL,
  kind          TEXT,            -- 基因检测报告 / GH-IGF-1生成试验 / 左手腕骨龄X线 / 睡眠监测与耳鼻喉内镜
  reported_on   TEXT,
  source_state  TEXT,            -- 原件已登记 / 官方入口 / 未取得原件 / 仅题录
  key_finding   TEXT,            -- 报告原话摘录
  is_private    INTEGER NOT NULL DEFAULT 0,
  ver           INTEGER NOT NULL DEFAULT 1,
  superseded_by INTEGER,
  created_on    TEXT
);

CREATE TABLE IF NOT EXISTS hospitals (
  id            INTEGER PRIMARY KEY AUTOINCREMENT,
  profile_key   TEXT NOT NULL REFERENCES subjects(profile_key),
  name          TEXT NOT NULL,
  dept          TEXT,
  contact       TEXT,
  ver           INTEGER NOT NULL DEFAULT 1,
  superseded_by INTEGER,
  created_on    TEXT
);

CREATE TABLE IF NOT EXISTS documents (
  id            INTEGER PRIMARY KEY AUTOINCREMENT,
  profile_key   TEXT NOT NULL REFERENCES subjects(profile_key),
  name          TEXT NOT NULL,
  doc_type      TEXT,
  doc_date      TEXT,
  state         TEXT,            -- 已登记 / 已核对 / 待核对
  file_path     TEXT,
  is_private    INTEGER NOT NULL DEFAULT 0,
  created_on    TEXT
);

CREATE TABLE IF NOT EXISTS meds (
  id            INTEGER PRIMARY KEY AUTOINCREMENT,
  profile_key   TEXT NOT NULL REFERENCES subjects(profile_key),
  name          TEXT NOT NULL,
  schedule_text TEXT,            -- 处方医嘱原文照录（以处方为准）
  since_on      TEXT,
  note          TEXT,
  is_private    INTEGER NOT NULL DEFAULT 0,
  ver           INTEGER NOT NULL DEFAULT 1,
  superseded_by INTEGER
);

CREATE TABLE IF NOT EXISTS profile_facts (
  id            INTEGER PRIMARY KEY AUTOINCREMENT,
  profile_key   TEXT NOT NULL REFERENCES subjects(profile_key),
  fact_key      TEXT NOT NULL,
  fact_value    TEXT NOT NULL,
  fact_date     TEXT,
  is_private    INTEGER NOT NULL DEFAULT 0,
  ver           INTEGER NOT NULL DEFAULT 1,
  superseded_by INTEGER,
  UNIQUE (profile_key, fact_key, ver)
);

CREATE TABLE IF NOT EXISTS import_batches (
  id            INTEGER PRIMARY KEY AUTOINCREMENT,
  profile_key   TEXT NOT NULL REFERENCES subjects(profile_key),
  imported_on   TEXT,
  source_desc   TEXT,
  status        TEXT             -- pending / partial / done / failed
);

CREATE TABLE IF NOT EXISTS import_candidates (
  id            INTEGER PRIMARY KEY AUTOINCREMENT,
  batch_id      INTEGER NOT NULL REFERENCES import_batches(id),
  target_table  TEXT NOT NULL,
  payload       TEXT NOT NULL,
  in_use        INTEGER NOT NULL DEFAULT 0,
  is_private    INTEGER NOT NULL DEFAULT 0,
  review_note   TEXT
);

CREATE TABLE IF NOT EXISTS import_conflicts (
  id            INTEGER PRIMARY KEY AUTOINCREMENT,
  batch_id      INTEGER NOT NULL REFERENCES import_batches(id),
  candidate_id  INTEGER REFERENCES import_candidates(id),
  conflict_kind TEXT,            -- duplicate / unit_mismatch / method_mismatch
  detail        TEXT,
  resolved_on   TEXT
);

CREATE TABLE IF NOT EXISTS app_setting (
  key        TEXT PRIMARY KEY,
  value      TEXT,
  updated_at TEXT NOT NULL DEFAULT (datetime('now'))
);

/* ---------- 六、查询索引 ---------- */

CREATE INDEX IF NOT EXISTS idx_lab_profile_metric ON lab_results(profile_key, metric_key, measured_on);
CREATE INDEX IF NOT EXISTS idx_igf1d_genetic_profile ON igf1d_genetic_profiles(profile_key, specimen_date);
CREATE INDEX IF NOT EXISTS idx_mecasermin_profile ON mecasermin_therapy_logs(profile_key, start_date);
CREATE INDEX IF NOT EXISTS idx_hypo_meal_profile ON hypoglycemia_meal_logs(profile_key, logged_on);
CREATE INDEX IF NOT EXISTS idx_growth_bone_profile ON growth_bone_age_logs(profile_key, measured_on);
CREATE INDEX IF NOT EXISTS idx_gh_igf1_axis_profile ON gh_igf1_axis_logs(profile_key, tested_on);
CREATE INDEX IF NOT EXISTS idx_ent_airway_profile ON ent_airway_sleep_logs(profile_key, assessed_on);
CREATE INDEX IF NOT EXISTS idx_safety_organ_profile ON safety_organ_screens(profile_key, screened_on);
CREATE INDEX IF NOT EXISTS idx_feelings_profile ON feelings_logs(profile_key, noted_on, is_private);
CREATE INDEX IF NOT EXISTS idx_visits_profile ON visit_prep_items(profile_key, added_on);
CREATE INDEX IF NOT EXISTS idx_trials_profile ON trials_matches(profile_key, is_saved);
