/* 小素宝 IgfPal · 原发性胰岛素样生长因子-1 缺乏症（PIGFD / Laron 综合征 · 罕见病 R3 #65）演示数据
 * 全部为虚构合成示例（0 患者访谈 · 0 临床审核），用于交互原型与本机 SQLite 首次播种同源真源。
 * 包含：
 *   - 9 大随访分组、27 项指标（含 3 项 chartMode:'dots' 离散散点：GROWTH_CATCHUP_VELOCITY_GRADE、HYPOGLYCEMIA_MEAL_SYNC_GRADE、TONSILLAR_AIRWAY_SLEEP_GRADE）；
 *   - 双患儿家长代记 Demo 画像：陈小素（profile-a，4岁6个月女童，GHR纯合变异经典Laron型，陈妈妈代记）、李小瑞（profile-b，9岁2个月男童，STAT5B复合杂合变异，李爸爸代记）。
 */
;(function (global) {
  'use strict'

  var TODAY = '2026-11-28'

  var METRIC_GROUPS = [
    { key: 'auxology_height_sds', title: '1. 身高 SDS 与重度矮小追赶' },
    { key: 'growth_velocity_bone_age', title: '2. 年化生长速率 GV 与骨龄成熟' },
    { key: 'igf_axis_resistance_labs', title: '3. 血清 IGF-1 / IGFBP-3 与高 GH 谱' },
    { key: 'mecasermin_meal_sync', title: '4. 替卡生 BID 餐后 20 分钟同步' },
    { key: 'hypoglycemia_glucose_guard', title: '5. 指尖血糖防线与低血糖日志' },
    { key: 'ent_tonsillar_sleep_otitis', title: '6. 扁桃体腺样体睡眠与中耳炎' },
    { key: 'cardiometabolic_organ_safety', title: '7. 心肌厚度与糖脂代谢随访' },
    { key: 'immune_pulmonary_stat5b', title: '8. STAT5B 免疫与肺功能随访' },
    { key: 'orthopedic_icp_injection_site', title: '9. 骨科脊柱与注射部位轮换' }
  ]

  var METRIC_DEFS = [
    /* 1. 身高 SDS 与重度矮小追赶 */
    { key: 'HEIGHT_CM', title: '站位身高 / 卧位身长', shortTitle: '身高', category: 'auxology_height_sds', unit: 'cm', decimals: 1, chartMode: 'curve', changeMode: 'abs', color: '#1e5a8a', ctcaeTerm: 'NHC-2025-PIGFD', note: '2岁后固定立位身高计晨起测量，与2岁前卧位身长拆分可比组。' },
    { key: 'HEIGHT_SDS', title: '身高标准差评分（Height SDS）', shortTitle: 'Height SDS', category: 'auxology_height_sds', unit: 'SD', decimals: 2, chartMode: 'curve', changeMode: 'abs', color: '#2b6cb0', ctcaeTerm: 'NHC-2025-PIGFD', note: '重度原发性 IGF-1 缺乏症基线常低于 -3.0 SD；持续追踪追赶趋势。' },
    { key: 'WEIGHT_KG', title: '体重', shortTitle: '体重', category: 'auxology_height_sds', unit: 'kg', decimals: 2, chartMode: 'curve', changeMode: 'abs', color: '#0f766e', ctcaeTerm: 'NHC-2025-PIGFD', note: '门诊同秤空腹复核，配合身高观察体脂比例变化。' },
    { key: 'BMI_SDS', title: 'BMI 年龄别标准差评分（BMI SDS）', shortTitle: 'BMI SDS', category: 'auxology_height_sds', unit: 'SD', decimals: 2, chartMode: 'curve', changeMode: 'abs', color: '#2f855a', ctcaeTerm: 'Eu-IGFD', note: 'PIGFD 患儿常伴相对皮下脂肪偏高，监测 BMI SDS 避免过度喂养。' },

    /* 2. 年化生长速率 GV 与骨龄成熟 */
    { key: 'GROWTH_VELOCITY_CM_YR', title: '年化生长速率（GV）', shortTitle: '生长速率 GV', category: 'growth_velocity_bone_age', unit: 'cm/yr', decimals: 1, chartMode: 'curve', changeMode: 'abs', color: '#1b7a5a', ctcaeTerm: 'Eu-IGFD', note: '至少间隔 3–6 个月折算年化生长速率，首年替卡生追赶期常见显著上升。' },
    { key: 'GROWTH_CATCHUP_VELOCITY_GRADE', title: '生长追赶速率阶段分级（离散）', shortTitle: '追赶速率分级', category: 'growth_velocity_bone_age', unit: '级', decimals: 0, chartMode: 'dots', discrete: true, changeMode: 'abs', color: '#0d9488', ctcaeTerm: 'Eu-IGFD', note: '离散散点（0–3级，不连折线）：0=维持平稳期(4.0–5.9 cm/yr) · 1=显著追赶期(≥6.0 cm/yr) · 2=生长减速待复查(3.0–3.9 cm/yr) · 3=停滞期(<3.0 cm/yr)。' },
    { key: 'BONE_AGE_DELTA_YR', title: '骨龄与实足年龄差值（BA - CA）', shortTitle: '骨龄差 BA-CA', category: 'growth_velocity_bone_age', unit: '年', decimals: 1, chartMode: 'curve', changeMode: 'abs', color: '#6b4c9a', ctcaeTerm: 'NHC-2025-PIGFD', note: '左手腕 X 线骨龄减实足年龄；负值代表骨龄落后、仍保留线性追赶空间。' },

    /* 3. 血清 IGF-1 / IGFBP-3 与高 GH 谱 */
    { key: 'SERUM_IGF1_NG_ML', title: '血清 IGF-1', shortTitle: '血清 IGF-1', category: 'igf_axis_resistance_labs', unit: 'ng/mL', decimals: 1, chartMode: 'curve', changeMode: 'pct', color: '#2563eb', ctcaeTerm: 'NHC-2025-PIGFD', note: '化学发光法测定；记录采样时点（基线空腹或注后谷/峰浓度）。' },
    { key: 'SERUM_IGF1_SDS', title: '血清 IGF-1 SDS', shortTitle: 'IGF-1 SDS', category: 'igf_axis_resistance_labs', unit: 'SD', decimals: 2, chartMode: 'curve', changeMode: 'abs', color: '#4f46e5', ctcaeTerm: 'NHC-2025-PIGFD', note: '基线常低于 -3.0 SD；同方法学动态对照。' },
    { key: 'SERUM_IGFBP3_UG_ML', title: '血清 IGFBP-3', shortTitle: 'IGFBP-3', category: 'igf_axis_resistance_labs', unit: 'μg/mL', decimals: 2, chartMode: 'curve', changeMode: 'pct', color: '#7c3aed', ctcaeTerm: 'NHC-2025-PIGFD', note: '经典 GHR 缺陷与 STAT5B 缺陷常伴 IGFBP-3 显著偏低。' },
    { key: 'BASAL_GH_NG_ML', title: '空腹基础血清 GH', shortTitle: '基础 GH', category: 'igf_axis_resistance_labs', unit: 'ng/mL', decimals: 1, chartMode: 'curve', changeMode: 'pct', color: '#b45309', ctcaeTerm: 'OMIM-262500', note: '高 GH 伴极低 IGF-1/IGFBP-3 为 GH 抵抗核心特征，照录化验单原值。' },

    /* 4. 替卡生 BID 餐后 20 分钟同步 */
    { key: 'POST_MEAL_INJECT_MINUTES', title: '替卡生餐后注射间隔（红线 ≤20 分钟）', shortTitle: '餐注间隔', category: 'mecasermin_meal_sync', unit: 'min', decimals: 0, chartMode: 'curve', changeMode: 'abs', color: '#c05621', ctcaeTerm: 'FDA-Increlex', note: '替卡生须在含碳水化合物正餐/加餐前后 20 分钟内注射，超时易诱发低血糖。' },
    { key: 'MECASERMIN_BID_ADHERENCE_PCT', title: '替卡生 BID 照处方打卡率', shortTitle: 'BID 依从率', category: 'mecasermin_meal_sync', unit: '%', decimals: 0, chartMode: 'curve', changeMode: 'abs', color: '#1e5a8a', ctcaeTerm: 'Eu-IGFD', note: '家长每日早晚随餐打卡统计（按医嘱因呕吐/禁食暂停注射单独备注）。' },
    { key: 'MEAL_CARB_COMPLETION_PCT', title: '注射伴餐碳水摄入完成率', shortTitle: '伴餐碳水完成率', category: 'mecasermin_meal_sync', unit: '%', decimals: 0, chartMode: 'curve', changeMode: 'abs', color: '#0f766e', ctcaeTerm: 'FDA-Increlex', note: '记录每餐主食/碳水实际摄入比例，偏低时提前预警并按预案处理。' },

    /* 5. 指尖血糖防线与低血糖日志 */
    { key: 'PRE_MEAL_CAPILLARY_BG', title: '餐前指尖血糖', shortTitle: '餐前血糖', category: 'hypoglycemia_glucose_guard', unit: 'mmol/L', decimals: 1, chartMode: 'curve', changeMode: 'abs', color: '#2b6cb0', ctcaeTerm: 'FDA-Increlex', note: '注射前或晨起空腹指尖血糖记录，用于排查空腹低血糖倾向。' },
    { key: 'POST_INJECT_2H_BG', title: '替卡生注射后 2 小时指尖血糖', shortTitle: '注后 2h 血糖', category: 'hypoglycemia_glucose_guard', unit: 'mmol/L', decimals: 1, chartMode: 'curve', changeMode: 'abs', color: '#c53030', ctcaeTerm: 'FDA-Increlex', note: 'rhIGF-1 类胰岛素降糖高峰常在注射后 1–3 小时，重点核对 ≥3.9 mmol/L 安全线。' },
    { key: 'HYPOGLYCEMIA_MEAL_SYNC_GRADE', title: '餐注同步与低血糖安全分级（离散）', shortTitle: '低血糖餐注分级', category: 'hypoglycemia_glucose_guard', unit: '级', decimals: 0, chartMode: 'dots', discrete: true, changeMode: 'abs', color: '#dc2626', ctcaeTerm: 'FDA-Increlex', note: '离散散点（0–3级，不连折线）：0=餐后≤20min规范注射且血糖≥3.9无症状 · 1=进食偏少或偶测无症状血糖3.0–3.8经加餐纠正 · 2=超时注射或有症状轻中度低血糖(<3.9伴冷汗饥饿，口服10–15g糖缓解) · 3=严重低血糖(<2.8或拒食嗜睡抽搐需急诊)。' },

    /* 6. 扁桃体腺样体睡眠与中耳炎 */
    { key: 'SLEEP_AHI_EVENTS_HR', title: '多导睡眠监测 AHI', shortTitle: '睡眠 AHI', category: 'ent_tonsillar_sleep_otitis', unit: '次/h', decimals: 1, chartMode: 'curve', changeMode: 'abs', color: '#9b2c2c', ctcaeTerm: 'Eu-IGFD', note: 'rhIGF-1 治疗期间淋巴组织增生可引起扁桃体/腺样体肥大，监测睡眠 AHI 变化。' },
    { key: 'NOCTURNAL_SPO2_NADIR_PCT', title: '夜间最低脉氧饱和度（SpO2）', shortTitle: '夜间最低 SpO2', category: 'ent_tonsillar_sleep_otitis', unit: '%', decimals: 1, chartMode: 'curve', changeMode: 'abs', color: '#0369a1', ctcaeTerm: 'Eu-IGFD', note: '夜间血氧监测或 PSG 报告最低 SpO2 原值。' },
    { key: 'TONSILLAR_AIRWAY_SLEEP_GRADE', title: '扁桃体气道与睡眠呼吸分级（离散）', shortTitle: '扁桃体气道分级', category: 'ent_tonsillar_sleep_otitis', unit: '级', decimals: 0, chartMode: 'dots', discrete: true, changeMode: 'abs', color: '#d97706', ctcaeTerm: 'Eu-IGFD', note: '离散散点（0–3级，不连折线）：0=无打鼾、扁桃体I°且鼓室图A型 · 1=偶有轻鼾、扁桃体II°无憋气 · 2=习惯性打鼾张口呼吸、扁桃体III°或伴分泌性中耳炎鼓室图B/C型 · 3=睡眠呼吸暂停憋醒、重度阻塞或需耳鼻喉手术评估。' },

    /* 7. 心肌厚度与糖脂代谢随访 */
    { key: 'ECHO_IVSD_MM', title: '心超室间隔舒张末厚度（IVSd）', shortTitle: '心超 IVSd', category: 'cardiometabolic_organ_safety', unit: 'mm', decimals: 1, chartMode: 'curve', changeMode: 'abs', color: '#be185d', ctcaeTerm: 'Eu-IGFD', note: '定期超声心动图随访心肌厚度，照录心超报告原值。' },
    { key: 'FASTING_INSULIN_U_ML', title: '空腹血清胰岛素', shortTitle: '空腹胰岛素', category: 'cardiometabolic_organ_safety', unit: 'μIU/mL', decimals: 1, chartMode: 'curve', changeMode: 'pct', color: '#9333ea', ctcaeTerm: 'NHC-2025-PIGFD', note: '追踪长期 IGF-1 替代对胰岛素敏感性与糖代谢的影响。' },
    { key: 'TOTAL_CHOLESTEROL_MMOL', title: '血清总胆固醇', shortTitle: '总胆固醇', category: 'cardiometabolic_organ_safety', unit: 'mmol/L', decimals: 2, chartMode: 'curve', changeMode: 'pct', color: '#b45309', ctcaeTerm: 'NHC-2025-PIGFD', note: '空腹血脂生化常规年度随访。' },

    /* 8. STAT5B 免疫与肺功能随访 */
    { key: 'SERUM_IGG_G_L', title: '血清免疫球蛋白 IgG', shortTitle: '血清 IgG', category: 'immune_pulmonary_stat5b', unit: 'g/L', decimals: 1, chartMode: 'curve', changeMode: 'pct', color: '#0f766e', ctcaeTerm: 'OMIM-245590', note: 'STAT5B 缺陷常伴高丙种球蛋白血症或免疫失调，免疫风湿科独立随访。' },
    { key: 'PULMONARY_FVC_PCT_PRED', title: '肺功能用力肺活量预计值（FVC%pred）', shortTitle: '肺功能 FVC%', category: 'immune_pulmonary_stat5b', unit: '%', decimals: 1, chartMode: 'curve', changeMode: 'abs', color: '#1d4ed8', ctcaeTerm: 'OMIM-245590', note: 'STAT5B 相关间质性肺病/慢性气道炎症患儿定期肺功能监测。' },

    /* 9. 骨科脊柱与注射部位轮换 */
    { key: 'SPINE_COBB_ANGLE_DEG', title: '脊柱全长 X 线 Cobb 角', shortTitle: '脊柱 Cobb 角', category: 'orthopedic_icp_injection_site', unit: '°', decimals: 1, chartMode: 'curve', changeMode: 'abs', color: '#475569', ctcaeTerm: 'Eu-IGFD', note: '快速追赶期配合骨科监测脊柱侧弯角度及髋膝关节（排除 SCFE）。' },
    { key: 'INJECTION_ROTATION_SCORE_PCT', title: '注射部位 6 区轮换规范率', shortTitle: '6区轮换率', category: 'orthopedic_icp_injection_site', unit: '%', decimals: 0, chartMode: 'curve', changeMode: 'abs', color: '#2f855a', ctcaeTerm: 'FDA-Increlex', note: '腹部左右、大腿外侧左右、上臂外侧左右 6 区规范轮换打卡，减少局部脂肪增生。' }
  ]

  var TRIAL_SAMPLES = [
    {
      nctId: 'NCT00903110',
      recordId: 'CTGOV:NCT00903110',
      title: '替卡生（Increlex / Mecasermin）用于重度原发性 IGF-1 缺乏症患儿的国际长期安全性与生长随访登记队列（Eu-IGFD Registry）',
      fullTitle: 'Global Patient Registry to Monitor Long-term Safety and Effectiveness of Increlex (Mecasermin) in Children and Adolescents With Severe Primary Insulin-like Growth Factor-1 Deficiency (SPIGFD)',
      conditions: ['Severe Primary IGF-1 Deficiency (SPIGFD)', 'Laron Syndrome', 'Growth Hormone Insensitivity Syndrome (GHIS)'],
      interventions: ['Mecasermin (rhIGF-1 / Increlex) Subcutaneous BID Replacement'],
      studyType: 'OBSERVATIONAL',
      phase: 'REGISTRY',
      overallStatus: 'ACTIVE_NOT_RECRUITING（登记状态，未核实）',
      hasChinaSite: false,
      healthyVolunteers: false,
      isIgf1dSpecific: true,
      url: 'https://clinicaltrials.gov/study/NCT00903110'
    },
    {
      nctId: 'NCT00571727',
      recordId: 'CTGOV:NCT00571727',
      title: '生长激素不敏感综合征（GHIS / Laron 综合征）患儿长期重组人 IGF-1（rhIGF-1）替代治疗临床研究',
      fullTitle: 'Long-Term Treatment With Recombinant Human Insulin-Like Growth Factor-1 (rhIGF-1 / Mecasermin) in Children With Growth Hormone Insensitivity Syndrome (GHIS)',
      conditions: ['Growth Hormone Insensitivity Syndrome (GHIS)', 'Laron Syndrome', 'Primary IGF-1 Deficiency (GHR / STAT5B)'],
      interventions: ['Mecasermin (rhIGF-1) BID Subcutaneous Injection With Meals'],
      studyType: 'INTERVENTIONAL',
      phase: 'PHASE3',
      overallStatus: 'COMPLETED（登记状态，未核实）',
      hasChinaSite: false,
      healthyVolunteers: false,
      isIgf1dSpecific: true,
      url: 'https://clinicaltrials.gov/study/NCT00571727'
    },
    {
      nctId: 'NCT00330668',
      recordId: 'CTGOV:NCT00330668',
      title: '原发性 IGF-1 缺乏症患儿重组人 IGF-1（Mecasermin）开放标签长期扩展治疗与安全监测研究',
      fullTitle: 'An Open-Label Extension Study of Mecasermin (rhIGF-1) in Children With Short Stature Due to Primary Insulin-Like Growth Factor-1 Deficiency',
      conditions: ['Primary IGF-1 Deficiency (PIGFD)', 'Pediatric Short Stature', 'Hypoglycemia and Airway Safety'],
      interventions: ['Mecasermin (rhIGF-1) Subcutaneous BID'],
      studyType: 'INTERVENTIONAL',
      phase: 'PHASE3',
      overallStatus: 'COMPLETED（登记状态，未核实）',
      hasChinaSite: false,
      healthyVolunteers: false,
      isIgf1dSpecific: true,
      url: 'https://clinicaltrials.gov/study/NCT00330668'
    },
    {
      nctId: 'NCT00125164',
      recordId: 'CTGOV:NCT00125164',
      title: '重组人 IGF-1 用于原发性 IGF-1 缺乏症及 GH 信号通路缺陷患儿的生长速率与代谢安全评估',
      fullTitle: 'Safety and Efficacy Study of Recombinant Human IGF-1 (Mecasermin) in Children With Primary IGF-1 Deficiency and Growth Hormone Receptor / Downstream Signaling Defects',
      conditions: ['Primary IGF-1 Deficiency', 'GHR and STAT5B Signaling Defects', 'Growth Failure'],
      interventions: ['Recombinant Human IGF-1 (Mecasermin)'],
      studyType: 'INTERVENTIONAL',
      phase: 'PHASE3',
      overallStatus: 'COMPLETED（登记状态，未核实）',
      hasChinaSite: false,
      healthyVolunteers: false,
      isIgf1dSpecific: true,
      url: 'https://clinicaltrials.gov/study/NCT00125164'
    },
    {
      nctId: 'NCT05842160',
      recordId: 'CTGOV:NCT05842160',
      title: '中国罕见病多中心原发性 IGF-1 缺乏症（GHR/STAT5B/IGF1/IGFALS）分子遗传谱与自然史随访队列',
      fullTitle: 'Chinese Multicenter Natural History, Molecular Genetics (GHR, STAT5B, IGF1, IGFALS) and IGF-1 Generation Test Registry for Primary IGF-1 Deficiency',
      conditions: ['Primary IGF-1 Deficiency (PIGFD)', 'GHR / STAT5B / IGF1 / IGFALS Genetic Variants', 'IGF-1 Generation Test'],
      interventions: ['Observational Molecular Genetics and Multi-System Pediatric Endocrinology Registry'],
      studyType: 'OBSERVATIONAL',
      phase: 'PROSPECTIVE',
      overallStatus: 'RECRUITING（登记状态，未核实）',
      hasChinaSite: true,
      healthyVolunteers: false,
      isIgf1dSpecific: true,
      url: 'https://clinicaltrials.gov/study/NCT05842160'
    },
    {
      nctId: 'NCT06129480',
      recordId: 'CTGOV:NCT06129480',
      title: '亚太及中国重度原发性 IGF-1 缺乏症患儿替卡生（Mecasermin）真实世界餐注同步与睡眠呼吸安全随访研究',
      fullTitle: 'Real-World Observational Study of Mecasermin (rhIGF-1) Meal-Sync Hypoglycemia Prevention, Catch-Up Growth Velocity and Tonsillar Sleep Apnea Monitoring in Pediatric Primary IGF-1 Deficiency',
      conditions: ['Severe Primary IGF-1 Deficiency (SPIGFD)', 'Laron Syndrome', 'Hypoglycemia Prevention and Tonsillar Airway Sleep Monitoring'],
      interventions: ['Mecasermin (rhIGF-1) Real-World Care and CGM/Fingerstick Glucose Monitoring'],
      studyType: 'OBSERVATIONAL',
      phase: 'PROSPECTIVE',
      overallStatus: 'RECRUITING（登记状态，未核实）',
      hasChinaSite: true,
      healthyVolunteers: false,
      isIgf1dSpecific: true,
      url: 'https://clinicaltrials.gov/study/NCT06129480'
    }
  ]

  /* 双患儿家长代记 Demo 画像（5 时间点完整纵向轨迹） */
  var profiles = [
    {
      id: 'profile-a',
      name: '陈小素',
      ageYears: 4,
      tag: '4岁6个月女童 · GHR 纯合无义变异（Laron型）· 陈妈妈代记',
      headline: '经典常染色体隐性 GHR 纯合变异伴 GH 抵抗（高基础 GH 18.6 ng/mL、基线 IGF-1 14.0 ng/mL，常规 rhGH 无效）；替卡生 BID 随餐注射满 10 个月，首年追赶 GV 达 8.6 cm/yr，近 4 月严格餐后 12 分钟内注射无低血糖。',
      anchorDate: '2026-01-20',
      anchorLabel: '替卡生（rhIGF-1）启治起点',
      actionPlan: '【主诊内分泌医生低血糖与停针预案原文】1. 每次替卡生皮下注射必须与含碳水化合物正餐/加餐间隔 ≤20 分钟；2. 如遇发热、呕吐、腹泻或拒食导致无法完成主食摄入，立即暂停该次注射并在本台备注；3. 如测指尖血糖 <3.9 mmol/L 或出现出冷汗/乏力/烦躁，立即口服 10–15 g 葡萄糖水或果汁，15 分钟后复测血糖；若血糖 <2.8 mmol/L 或意识模糊/抽搐立即急诊。',
      dashKeys: ['HEIGHT_SDS', 'GROWTH_VELOCITY_CM_YR', 'HYPOGLYCEMIA_MEAL_SYNC_GRADE', 'TONSILLAR_AIRWAY_SLEEP_GRADE'],
      isDemo: true,
      igf1dRecord: {
        specimenDate: '2025-12-18',
        geneSymbolText: 'GHR（5p13.1-p12 · 经典常染色体隐性 Laron 综合征）',
        variantVerbatimText: 'GHR 基因 NM_000163.5 外显子 6 纯合无义变异 c.589C>T (p.Arg197Ter)，报告标注致病性变异（本台原话照录，不重分类）。',
        inheritanceOriginText: 'Sanger 亲代验证：父母均为 GHR c.589C>T 杂合携带者，符合常染色体隐性遗传模式。',
        ghResistanceText: '空腹基础血清 GH 18.6 ng/mL（偏高），同期血清 IGF-1 14.0 ng/mL（-3.85 SD）、IGFBP-3 0.48 μg/mL（极低）；连续 4 日外源性 rhGH 刺激 IGF-1 生成试验后血清 IGF-1 仅由 14.0 变至 15.2 ng/mL（无预期上升反应）。',
        priorRhghTrialText: '依据基因报告与 IGF-1 生成试验无反应结果，病历注明「单纯常规 rhGH 替代治疗无效，避免盲目启动 rhGH」。',
        caregiverProxyText: '陈妈妈（主要日常注射与餐前/注后血糖代记人）；已完成父母遗传咨询并留档家系图。',
        reportOrg: '国家儿童医学中心 · 分子遗传与内分泌实验室',
        reportRef: 'GEN-2025-1218-IGFD-A（示例编号）',
        subtypeLabel: 'GHR 纯合无义变异 · 经典 Laron 型'
      },
      treatments: [
        {
          courseKind: 'mecasermin_bid',
          title: '替卡生 0.04→0.08 mg/kg BID',
          regimenText: '重组人胰岛素样生长因子-1（替卡生）皮下注射每日两次（早晚餐后 ≤20 分钟内），由初始低剂量按门诊复查逐步滴定（具体处方剂量以主诊医生医嘱为准）。',
          startDate: '2026-01-20',
          endDate: null,
          adherencePct: 97,
          mealSyncRatePct: 98,
          missedHoldCount: 2,
          siteRotationNote: '早晚在腹部左右、大腿外侧左右、上臂外侧左右 6 区轮换打卡，无明显局部脂肪增生。',
          statusText: '在用中',
          org: '国家儿童医学中心小儿内分泌科'
        },
        {
          courseKind: 'meal_sync_glucose_guard',
          title: '餐后20min同步+指尖血糖防线',
          regimenText: '早晚餐后 10–15 分钟内完成注射，注射后 2 小时抽测指尖血糖；外出与幼儿园书包常备 10g 独立包装葡萄糖粉与血糖仪。',
          startDate: '2026-01-20',
          endDate: null,
          adherencePct: 98,
          mealSyncRatePct: 98,
          missedHoldCount: 0,
          siteRotationNote: '第 4 月因急性胃肠炎呕吐遵医生行动计划停打早晚两针，未发生低血糖。',
          statusText: '在用中',
          org: '陈妈妈居家代记'
        },
        {
          courseKind: 'ent_airway_support',
          title: '耳鼻喉扁桃体与睡眠呼吸随访',
          regimenText: '每 3–6 个月耳鼻喉专科评估扁桃体大小、夜间打鼾视频与鼓室声导抗；扁桃体 II° 轻度肥大伴偶有轻鼾，目前保守观察随访。',
          startDate: '2026-06-15',
          endDate: null,
          adherencePct: 100,
          mealSyncRatePct: null,
          missedHoldCount: 0,
          siteRotationNote: '侧卧睡姿 + 生理盐水鼻腔护理，夜间最低 SpO2 保持 ≥95%。',
          statusText: '随访中',
          org: '耳鼻咽喉头颈外科'
        }
      ],
      hypoglycemiaMealLogs: [
        {
          loggedOn: '2026-01-20',
          timepointLabel: '替卡生启治基线',
          hypoglycemiaMealSyncGrade: 0,
          fingerstickMinMmol: 4.3,
          hypoEventsMonth: 0,
          mealWindowMin: 15,
          carbRescueNote: '住院启治阶段，早晚餐后 15 分钟内皮下注射，餐前 4.4 mmol/L，注后 2 小时血糖 4.3 mmol/L，无出汗抖动。',
          igf1PairedVal: 14.0,
          recorderOrg: '儿科内分泌病房 + 陈妈妈'
        },
        {
          loggedOn: '2026-03-18',
          timepointLabel: '第2月低血糖预警复盘',
          hypoglycemiaMealSyncGrade: 2,
          fingerstickMinMmol: 3.2,
          hypoEventsMonth: 1,
          mealWindowMin: 26,
          carbRescueNote: '当日晚餐挑食主食仅吃 55% 且餐后拖延至 26 分钟注射；注后 1.5 小时额头出冷汗、诉饿，即测指尖血糖 3.2 mmol/L，立即口服 10g 葡萄糖水，15 分钟后复测回升至 5.1 mmol/L。次日起严格执行餐后 15 分钟闹钟提醒。',
          igf1PairedVal: 58.5,
          recorderOrg: '陈妈妈代记'
        },
        {
          loggedOn: '2026-05-25',
          timepointLabel: '第4月肠炎遵嘱停针日',
          hypoglycemiaMealSyncGrade: 1,
          fingerstickMinMmol: 3.7,
          hypoEventsMonth: 0,
          mealWindowMin: 14,
          carbRescueNote: '急性病毒性肠炎呕吐 1 日，严格遵主诊医生行动计划暂停当日早晚两针替卡生，少量多次口服补液盐与米汤，指尖血糖最低 3.7 mmol/L 未出现低血糖症状。',
          igf1PairedVal: 79.0,
          recorderOrg: '陈妈妈代记'
        },
        {
          loggedOn: '2026-08-22',
          timepointLabel: '第7月平稳餐注期',
          hypoglycemiaMealSyncGrade: 0,
          fingerstickMinMmol: 4.6,
          hypoEventsMonth: 0,
          mealWindowMin: 12,
          carbRescueNote: '餐后 12 分钟内规律完成注射，每餐主食碳水完成率 94%，注后 2h 血糖稳于 4.6–5.0 mmol/L，全月 0 次低血糖事件。',
          igf1PairedVal: 112.4,
          recorderOrg: '陈妈妈代记'
        },
        {
          loggedOn: '2026-11-24',
          timepointLabel: '第10月规范随访期',
          hypoglycemiaMealSyncGrade: 0,
          fingerstickMinMmol: 4.8,
          hypoEventsMonth: 0,
          mealWindowMin: 11,
          carbRescueNote: '已形成稳定家庭餐注同步节奏，餐后 11 分钟完成注射，餐前血糖 4.9 mmol/L、注后 2h 血糖 4.8 mmol/L，全月 0 次低血糖。',
          igf1PairedVal: 128.6,
          recorderOrg: '陈妈妈代记'
        }
      ],
      growthBoneAgeLogs: [
        { measuredOn: '2026-01-20', heightMode: '站位身高（2岁后独立可比组）', heightCm: 82.4, heightSds: -4.62, growthVelocityCmYr: 3.2, catchupVelocityGrade: 2, weightKg: 11.2, bmiSds: 0.45, boneAgeYears: 1.8, baMinusCaYears: -2.0, growthBoneNote: '启治基线：重度匀称性矮小，前额略突，左手腕骨龄明显落后实足年龄约 2.0 年。', org: '国家儿童医学中心' },
        { measuredOn: '2026-04-20', heightMode: '站位身高（2岁后独立可比组）', heightCm: 84.7, heightSds: -4.35, growthVelocityCmYr: 7.4, catchupVelocityGrade: 1, weightKg: 11.9, bmiSds: 0.48, boneAgeYears: 2.0, baMinusCaYears: -2.1, growthBoneNote: '启治 3 个月追赶明显启动，折算年化生长速率 7.4 cm/yr。', org: '国家儿童医学中心' },
        { measuredOn: '2026-07-20', heightMode: '站位身高（2岁后独立可比组）', heightCm: 87.3, heightSds: -4.05, growthVelocityCmYr: 8.8, catchupVelocityGrade: 1, weightKg: 12.6, bmiSds: 0.42, boneAgeYears: 2.1, baMinusCaYears: -2.3, growthBoneNote: '首年追赶高峰期，GV 达 8.8 cm/yr，体脂比例较基线改善。', org: '国家儿童医学中心' },
        { measuredOn: '2026-11-24', heightMode: '站位身高（2岁后独立可比组）', heightCm: 90.2, heightSds: -3.78, growthVelocityCmYr: 8.6, catchupVelocityGrade: 1, weightKg: 13.4, bmiSds: 0.38, boneAgeYears: 2.0, baMinusCaYears: -2.6, growthBoneNote: '治疗满 10 个月身高累计增长 7.8 cm，Height SDS 由 -4.62 追赶至 -3.78 SD，骨龄差值 -2.6 年未见骨龄过快提前。', org: '国家儿童医学中心' }
      ],
      ghIgf1AxisLogs: [
        { testedOn: '2025-12-22', testKind: 'igf1_generation_test', basalPeakGhNgMl: 18.6, serumIgf1NgMl: 14.0, igf1Sds: -3.85, igfbp3UgMl: 0.48, fastingInsulinUiu: 4.2, generationTestNote: '基线高 GH 18.6 ng/mL 伴极低 IGF-1 14.0 ng/mL、IGFBP-3 0.48 μg/mL；连续 4 天外源 rhGH 刺激后 IGF-1 仅 15.2 ng/mL，符合 GH 不敏感特征。', org: '国家儿童医学中心内分泌实验室' },
        { testedOn: '2026-06-20', testKind: 'followup_trough_peak', basalPeakGhNgMl: 11.4, serumIgf1NgMl: 96.2, igf1Sds: -1.12, igfbp3UgMl: 0.92, fastingInsulinUiu: 5.1, generationTestNote: '替卡生注后 3 小时峰浓度检测 IGF-1 96.2 ng/mL（-1.12 SD），基础 GH 负反馈回落至 11.4 ng/mL。', org: '国家儿童医学中心内分泌实验室' },
        { testedOn: '2026-11-24', testKind: 'followup_trough_peak', basalPeakGhNgMl: 9.2, serumIgf1NgMl: 128.6, igf1Sds: -0.35, igfbp3UgMl: 1.18, fastingInsulinUiu: 5.4, generationTestNote: '维持期注后 3 小时 IGF-1 处于同龄参考靶窗内（-0.35 SD），糖脂代谢平稳。', org: '国家儿童医学中心内分泌实验室' }
      ],
      entAirwaySleepLogs: [
        { assessedOn: '2026-01-20', tonsillarAirwayGrade: 0, sleepAhiEventsHr: 0.8, nightMinSpo2Pct: 97.4, otitisEpisodes6m: 0, tonsillarEntNote: '启治前基线耳鼻喉检查：双侧扁桃体 I°，双耳鼓室图 A 型，夜间无打鼾。', nextDueNote: '替卡生启治后每 6 个月常规复查耳鼻喉。', org: '耳鼻咽喉头颈外科' },
        { assessedOn: '2026-07-22', tonsillarAirwayGrade: 2, sleepAhiEventsHr: 2.6, nightMinSpo2Pct: 94.8, otitisEpisodes6m: 1, tonsillarEntNote: '启治第 6 月双侧扁桃体增大至 II°–III°，感冒后出现 1 次轻度分泌性中耳炎及夜间打鼾；睡眠监测 AHI 2.6 次/h，无明显憋醒。', nextDueNote: '鼻腔护理保守观察，3 个月复查耳鼻喉与睡眠监测。', org: '耳鼻咽喉头颈外科' },
        { assessedOn: '2026-11-24', tonsillarAirwayGrade: 1, sleepAhiEventsHr: 1.8, nightMinSpo2Pct: 96.1, otitisEpisodes6m: 0, tonsillarEntNote: '近期扁桃体稳于 II°，偶有轻鼾无张口呼吸或憋醒，双耳鼓室图恢复 A 型。', nextDueNote: '2027-05 常规半年耳鼻喉复诊。', org: '耳鼻咽喉头颈外科' }
      ],
      safetyOrganScreens: [
        { screenedOn: '2026-01-20', organTrack: 'cardio_echo', lipohypertrophyMm: 0, headacheDaysMonth: 0, heartLvmiGm2: 52.4, fundusNeuroNote: '基线眼科眼底检查视乳头边界清，无头痛或视物模糊。', skeletalCardioNote: '基线心超 IVSd 5.1 mm、LVMI 52.4 g/m² 正常；脊柱正位片 Cobb 角 3.2°；免疫球蛋白 IgG 7.8 g/L 正常。', nextDueNote: '年度心超与眼底随访。', org: '小儿心内科 / 眼科' },
        { screenedOn: '2026-11-24', organTrack: 'injection_site', lipohypertrophyMm: 0, headacheDaysMonth: 0, heartLvmiGm2: 54.0, fundusNeuroNote: '复查眼底视乳头边界清晰，近 10 个月无持续头痛或呕吐。', skeletalCardioNote: '心超 IVSd 5.4 mm 稳态；髋膝关节活动自如无步态异常，脊柱 Cobb 角 3.8°；6 区轮换规范率 96% 无局部脂肪增生。', nextDueNote: '2027-05 复查骨龄与心超。', org: '多学科随访门诊' }
      ],
      labs: [
        /* 5 时间点完整纵向数据：2026-01-20, 2026-03-18, 2026-05-25, 2026-08-22, 2026-11-24 */
        { metricKey: 'HEIGHT_CM', date: '2026-01-20', carePhase: '确诊基线', value: 82.4, unit: 'cm', method: '立位身高计', org: '国家儿童医学中心' },
        { metricKey: 'HEIGHT_CM', date: '2026-03-18', carePhase: '启治第2月', value: 83.9, unit: 'cm', method: '立位身高计', org: '国家儿童医学中心' },
        { metricKey: 'HEIGHT_CM', date: '2026-05-25', carePhase: '启治第4月', value: 85.6, unit: 'cm', method: '立位身高计', org: '国家儿童医学中心' },
        { metricKey: 'HEIGHT_CM', date: '2026-08-22', carePhase: '启治第7月', value: 88.0, unit: 'cm', method: '立位身高计', org: '国家儿童医学中心' },
        { metricKey: 'HEIGHT_CM', date: '2026-11-24', carePhase: '启治第10月', value: 90.2, unit: 'cm', method: '立位身高计', org: '国家儿童医学中心' },

        { metricKey: 'HEIGHT_SDS', date: '2026-01-20', carePhase: '确诊基线', value: -4.62, unit: 'SD', method: 'WHO/中国儿童标准', org: '国家儿童医学中心' },
        { metricKey: 'HEIGHT_SDS', date: '2026-03-18', carePhase: '启治第2月', value: -4.44, unit: 'SD', method: 'WHO/中国儿童标准', org: '国家儿童医学中心' },
        { metricKey: 'HEIGHT_SDS', date: '2026-05-25', carePhase: '启治第4月', value: -4.22, unit: 'SD', method: 'WHO/中国儿童标准', org: '国家儿童医学中心' },
        { metricKey: 'HEIGHT_SDS', date: '2026-08-22', carePhase: '启治第7月', value: -3.98, unit: 'SD', method: 'WHO/中国儿童标准', org: '国家儿童医学中心' },
        { metricKey: 'HEIGHT_SDS', date: '2026-11-24', carePhase: '启治第10月', value: -3.78, unit: 'SD', method: 'WHO/中国儿童标准', org: '国家儿童医学中心' },

        { metricKey: 'WEIGHT_KG', date: '2026-01-20', carePhase: '确诊基线', value: 11.2, unit: 'kg', method: '门诊体重秤', org: '国家儿童医学中心' },
        { metricKey: 'WEIGHT_KG', date: '2026-03-18', carePhase: '启治第2月', value: 11.6, unit: 'kg', method: '门诊体重秤', org: '国家儿童医学中心' },
        { metricKey: 'WEIGHT_KG', date: '2026-05-25', carePhase: '启治第4月', value: 12.1, unit: 'kg', method: '门诊体重秤', org: '国家儿童医学中心' },
        { metricKey: 'WEIGHT_KG', date: '2026-08-22', carePhase: '启治第7月', value: 12.8, unit: 'kg', method: '门诊体重秤', org: '国家儿童医学中心' },
        { metricKey: 'WEIGHT_KG', date: '2026-11-24', carePhase: '启治第10月', value: 13.4, unit: 'kg', method: '门诊体重秤', org: '国家儿童医学中心' },

        { metricKey: 'BMI_SDS', date: '2026-01-20', carePhase: '确诊基线', value: 0.45, unit: 'SD', method: '门诊换算', org: '国家儿童医学中心' },
        { metricKey: 'BMI_SDS', date: '2026-05-25', carePhase: '启治第4月', value: 0.48, unit: 'SD', method: '门诊换算', org: '国家儿童医学中心' },
        { metricKey: 'BMI_SDS', date: '2026-11-24', carePhase: '启治第10月', value: 0.38, unit: 'SD', method: '门诊换算', org: '国家儿童医学中心' },

        { metricKey: 'GROWTH_VELOCITY_CM_YR', date: '2026-01-20', carePhase: '确诊基线', value: 3.2, unit: 'cm/yr', method: '门诊年化折算', org: '国家儿童医学中心' },
        { metricKey: 'GROWTH_VELOCITY_CM_YR', date: '2026-03-18', carePhase: '启治第2月', value: 6.4, unit: 'cm/yr', method: '门诊年化折算', org: '国家儿童医学中心' },
        { metricKey: 'GROWTH_VELOCITY_CM_YR', date: '2026-05-25', carePhase: '启治第4月', value: 7.8, unit: 'cm/yr', method: '门诊年化折算', org: '国家儿童医学中心' },
        { metricKey: 'GROWTH_VELOCITY_CM_YR', date: '2026-08-22', carePhase: '启治第7月', value: 8.8, unit: 'cm/yr', method: '门诊年化折算', org: '国家儿童医学中心' },
        { metricKey: 'GROWTH_VELOCITY_CM_YR', date: '2026-11-24', carePhase: '启治第10月', value: 8.6, unit: 'cm/yr', method: '门诊年化折算', org: '国家儿童医学中心' },

        { metricKey: 'GROWTH_CATCHUP_VELOCITY_GRADE', date: '2026-01-20', carePhase: '确诊基线', value: 2, unit: '级', method: '离散分级', org: '国家儿童医学中心', note: '2级：基线生长减速 3.2 cm/yr' },
        { metricKey: 'GROWTH_CATCHUP_VELOCITY_GRADE', date: '2026-03-18', carePhase: '启治第2月', value: 1, unit: '级', method: '离散分级', org: '国家儿童医学中心', note: '1级：显著追赶期（6.4 cm/yr）' },
        { metricKey: 'GROWTH_CATCHUP_VELOCITY_GRADE', date: '2026-05-25', carePhase: '启治第4月', value: 1, unit: '级', method: '离散分级', org: '国家儿童医学中心', note: '1级：显著追赶期（7.8 cm/yr）' },
        { metricKey: 'GROWTH_CATCHUP_VELOCITY_GRADE', date: '2026-08-22', carePhase: '启治第7月', value: 1, unit: '级', method: '离散分级', org: '国家儿童医学中心', note: '1级：显著追赶期（8.8 cm/yr）' },
        { metricKey: 'GROWTH_CATCHUP_VELOCITY_GRADE', date: '2026-11-24', carePhase: '启治第10月', value: 1, unit: '级', method: '离散分级', org: '国家儿童医学中心', note: '1级：显著追赶期（8.6 cm/yr）' },

        { metricKey: 'BONE_AGE_DELTA_YR', date: '2026-01-20', carePhase: '确诊基线', value: -2.0, unit: '年', method: '左手腕X线骨龄', org: '国家儿童医学中心' },
        { metricKey: 'BONE_AGE_DELTA_YR', date: '2026-07-20', carePhase: '启治第6月', value: -2.3, unit: '年', method: '左手腕X线骨龄', org: '国家儿童医学中心' },
        { metricKey: 'BONE_AGE_DELTA_YR', date: '2026-11-24', carePhase: '启治第10月', value: -2.6, unit: '年', method: '左手腕X线骨龄', org: '国家儿童医学中心' },

        { metricKey: 'SERUM_IGF1_NG_ML', date: '2026-01-20', carePhase: '确诊基线', value: 14.0, unit: 'ng/mL', method: '化学发光免疫法', org: '国家儿童医学中心' },
        { metricKey: 'SERUM_IGF1_NG_ML', date: '2026-03-18', carePhase: '启治第2月', value: 58.5, unit: 'ng/mL', method: '化学发光免疫法', org: '国家儿童医学中心' },
        { metricKey: 'SERUM_IGF1_NG_ML', date: '2026-05-25', carePhase: '启治第4月', value: 79.0, unit: 'ng/mL', method: '化学发光免疫法', org: '国家儿童医学中心' },
        { metricKey: 'SERUM_IGF1_NG_ML', date: '2026-08-22', carePhase: '启治第7月', value: 112.4, unit: 'ng/mL', method: '化学发光免疫法', org: '国家儿童医学中心' },
        { metricKey: 'SERUM_IGF1_NG_ML', date: '2026-11-24', carePhase: '启治第10月', value: 128.6, unit: 'ng/mL', method: '化学发光免疫法', org: '国家儿童医学中心' },

        { metricKey: 'SERUM_IGF1_SDS', date: '2026-01-20', carePhase: '确诊基线', value: -3.85, unit: 'SD', method: '化学发光免疫法', org: '国家儿童医学中心' },
        { metricKey: 'SERUM_IGF1_SDS', date: '2026-05-25', carePhase: '启治第4月', value: -1.62, unit: 'SD', method: '化学发光免疫法', org: '国家儿童医学中心' },
        { metricKey: 'SERUM_IGF1_SDS', date: '2026-11-24', carePhase: '启治第10月', value: -0.35, unit: 'SD', method: '化学发光免疫法', org: '国家儿童医学中心' },

        { metricKey: 'SERUM_IGFBP3_UG_ML', date: '2026-01-20', carePhase: '确诊基线', value: 0.48, unit: 'μg/mL', method: '化学发光免疫法', org: '国家儿童医学中心' },
        { metricKey: 'SERUM_IGFBP3_UG_ML', date: '2026-05-25', carePhase: '启治第4月', value: 0.85, unit: 'μg/mL', method: '化学发光免疫法', org: '国家儿童医学中心' },
        { metricKey: 'SERUM_IGFBP3_UG_ML', date: '2026-11-24', carePhase: '启治第10月', value: 1.18, unit: 'μg/mL', method: '化学发光免疫法', org: '国家儿童医学中心' },

        { metricKey: 'BASAL_GH_NG_ML', date: '2026-01-20', carePhase: '确诊基线', value: 18.6, unit: 'ng/mL', method: '化学发光免疫法', org: '国家儿童医学中心' },
        { metricKey: 'BASAL_GH_NG_ML', date: '2026-05-25', carePhase: '启治第4月', value: 12.1, unit: 'ng/mL', method: '化学发光免疫法', org: '国家儿童医学中心' },
        { metricKey: 'BASAL_GH_NG_ML', date: '2026-11-24', carePhase: '启治第10月', value: 9.2, unit: 'ng/mL', method: '化学发光免疫法', org: '国家儿童医学中心' },

        { metricKey: 'POST_MEAL_INJECT_MINUTES', date: '2026-01-20', carePhase: '确诊基线', value: 15, unit: 'min', method: '家长餐注打卡', org: '陈妈妈代记' },
        { metricKey: 'POST_MEAL_INJECT_MINUTES', date: '2026-03-18', carePhase: '启治第2月', value: 26, unit: 'min', method: '家长餐注打卡', org: '陈妈妈代记', note: '当日超时至26分钟诱发轻度低血糖' },
        { metricKey: 'POST_MEAL_INJECT_MINUTES', date: '2026-05-25', carePhase: '启治第4月', value: 14, unit: 'min', method: '家长餐注打卡', org: '陈妈妈代记' },
        { metricKey: 'POST_MEAL_INJECT_MINUTES', date: '2026-08-22', carePhase: '启治第7月', value: 12, unit: 'min', method: '家长餐注打卡', org: '陈妈妈代记' },
        { metricKey: 'POST_MEAL_INJECT_MINUTES', date: '2026-11-24', carePhase: '启治第10月', value: 11, unit: 'min', method: '家长餐注打卡', org: '陈妈妈代记' },

        { metricKey: 'MECASERMIN_BID_ADHERENCE_PCT', date: '2026-01-20', carePhase: '确诊基线', value: 100, unit: '%', method: '家长打卡', org: '陈妈妈代记' },
        { metricKey: 'MECASERMIN_BID_ADHERENCE_PCT', date: '2026-05-25', carePhase: '启治第4月', value: 94, unit: '%', method: '家长打卡', org: '陈妈妈代记', note: '含肠炎呕吐遵嘱停打2针' },
        { metricKey: 'MECASERMIN_BID_ADHERENCE_PCT', date: '2026-11-24', carePhase: '启治第10月', value: 98, unit: '%', method: '家长打卡', org: '陈妈妈代记' },

        { metricKey: 'MEAL_CARB_COMPLETION_PCT', date: '2026-03-18', carePhase: '启治第2月', value: 55, unit: '%', method: '家长膳食观察', org: '陈妈妈代记' },
        { metricKey: 'MEAL_CARB_COMPLETION_PCT', date: '2026-08-22', carePhase: '启治第7月', value: 94, unit: '%', method: '家长膳食观察', org: '陈妈妈代记' },
        { metricKey: 'MEAL_CARB_COMPLETION_PCT', date: '2026-11-24', carePhase: '启治第10月', value: 96, unit: '%', method: '家长膳食观察', org: '陈妈妈代记' },

        { metricKey: 'PRE_MEAL_CAPILLARY_BG', date: '2026-01-20', carePhase: '确诊基线', value: 4.4, unit: 'mmol/L', method: '指尖血糖仪', org: '陈妈妈代记' },
        { metricKey: 'PRE_MEAL_CAPILLARY_BG', date: '2026-03-18', carePhase: '启治第2月', value: 4.1, unit: 'mmol/L', method: '指尖血糖仪', org: '陈妈妈代记' },
        { metricKey: 'PRE_MEAL_CAPILLARY_BG', date: '2026-05-25', carePhase: '启治第4月', value: 4.2, unit: 'mmol/L', method: '指尖血糖仪', org: '陈妈妈代记' },
        { metricKey: 'PRE_MEAL_CAPILLARY_BG', date: '2026-08-22', carePhase: '启治第7月', value: 4.7, unit: 'mmol/L', method: '指尖血糖仪', org: '陈妈妈代记' },
        { metricKey: 'PRE_MEAL_CAPILLARY_BG', date: '2026-11-24', carePhase: '启治第10月', value: 4.9, unit: 'mmol/L', method: '指尖血糖仪', org: '陈妈妈代记' },

        { metricKey: 'POST_INJECT_2H_BG', date: '2026-01-20', carePhase: '确诊基线', value: 4.3, unit: 'mmol/L', method: '指尖血糖仪', org: '陈妈妈代记' },
        { metricKey: 'POST_INJECT_2H_BG', date: '2026-03-18', carePhase: '启治第2月', value: 3.2, unit: 'mmol/L', method: '指尖血糖仪', org: '陈妈妈代记', note: '口服10g葡萄糖水15min复测升至5.1' },
        { metricKey: 'POST_INJECT_2H_BG', date: '2026-05-25', carePhase: '启治第4月', value: 3.7, unit: 'mmol/L', method: '指尖血糖仪', org: '陈妈妈代记' },
        { metricKey: 'POST_INJECT_2H_BG', date: '2026-08-22', carePhase: '启治第7月', value: 4.6, unit: 'mmol/L', method: '指尖血糖仪', org: '陈妈妈代记' },
        { metricKey: 'POST_INJECT_2H_BG', date: '2026-11-24', carePhase: '启治第10月', value: 4.8, unit: 'mmol/L', method: '指尖血糖仪', org: '陈妈妈代记' },

        { metricKey: 'HYPOGLYCEMIA_MEAL_SYNC_GRADE', date: '2026-01-20', carePhase: '确诊基线', value: 0, unit: '级', method: '家长餐注观察', org: '陈妈妈代记', note: '0级：餐后≤20min规范注射无低血糖' },
        { metricKey: 'HYPOGLYCEMIA_MEAL_SYNC_GRADE', date: '2026-03-18', carePhase: '启治第2月', value: 2, unit: '级', method: '家长餐注观察', org: '陈妈妈代记', note: '2级：挑食+餐后26min注射致2h血糖3.2，补糖缓解' },
        { metricKey: 'HYPOGLYCEMIA_MEAL_SYNC_GRADE', date: '2026-05-25', carePhase: '启治第4月', value: 1, unit: '级', method: '家长餐注观察', org: '陈妈妈代记', note: '1级：急性肠炎遵预案停针，加餐/米汤维稳' },
        { metricKey: 'HYPOGLYCEMIA_MEAL_SYNC_GRADE', date: '2026-08-22', carePhase: '启治第7月', value: 0, unit: '级', method: '家长餐注观察', org: '陈妈妈代记', note: '0级：严格餐后12min注射血糖稳于4.6' },
        { metricKey: 'HYPOGLYCEMIA_MEAL_SYNC_GRADE', date: '2026-11-24', carePhase: '启治第10月', value: 0, unit: '级', method: '家长餐注观察', org: '陈妈妈代记', note: '0级：近4月零低血糖事件' },

        { metricKey: 'SLEEP_AHI_EVENTS_HR', date: '2026-01-20', carePhase: '确诊基线', value: 0.8, unit: '次/h', method: '多导睡眠监测', org: '耳鼻喉睡眠中心' },
        { metricKey: 'SLEEP_AHI_EVENTS_HR', date: '2026-07-22', carePhase: '启治第6月', value: 2.6, unit: '次/h', method: '多导睡眠监测', org: '耳鼻喉睡眠中心' },
        { metricKey: 'SLEEP_AHI_EVENTS_HR', date: '2026-11-24', carePhase: '启治第10月', value: 1.8, unit: '次/h', method: '多导睡眠监测', org: '耳鼻喉睡眠中心' },

        { metricKey: 'NOCTURNAL_SPO2_NADIR_PCT', date: '2026-01-20', carePhase: '确诊基线', value: 97.4, unit: '%', method: '夜间脉氧监测', org: '耳鼻喉睡眠中心' },
        { metricKey: 'NOCTURNAL_SPO2_NADIR_PCT', date: '2026-07-22', carePhase: '启治第6月', value: 94.8, unit: '%', method: '夜间脉氧监测', org: '耳鼻喉睡眠中心' },
        { metricKey: 'NOCTURNAL_SPO2_NADIR_PCT', date: '2026-11-24', carePhase: '启治第10月', value: 96.1, unit: '%', method: '夜间脉氧监测', org: '耳鼻喉睡眠中心' },

        { metricKey: 'TONSILLAR_AIRWAY_SLEEP_GRADE', date: '2026-01-20', carePhase: '确诊基线', value: 0, unit: '级', method: '耳鼻喉专科评估', org: '耳鼻咽喉头颈外科', note: '0级：无打鼾，扁桃体I°' },
        { metricKey: 'TONSILLAR_AIRWAY_SLEEP_GRADE', date: '2026-03-18', carePhase: '启治第2月', value: 1, unit: '级', method: '耳鼻喉专科评估', org: '耳鼻咽喉头颈外科', note: '1级：偶有轻鼾' },
        { metricKey: 'TONSILLAR_AIRWAY_SLEEP_GRADE', date: '2026-05-25', carePhase: '启治第4月', value: 1, unit: '级', method: '耳鼻喉专科评估', org: '耳鼻咽喉头颈外科', note: '1级：扁桃体II°无憋气' },
        { metricKey: 'TONSILLAR_AIRWAY_SLEEP_GRADE', date: '2026-08-22', carePhase: '启治第7月', value: 2, unit: '级', method: '耳鼻喉专科评估', org: '耳鼻咽喉头颈外科', note: '2级：扁桃体II°–III°轻度打鼾（AHI 2.6）' },
        { metricKey: 'TONSILLAR_AIRWAY_SLEEP_GRADE', date: '2026-11-24', carePhase: '启治第10月', value: 1, unit: '级', method: '耳鼻喉专科评估', org: '耳鼻咽喉头颈外科', note: '1级：偶有轻鼾，鼓室图A型（AHI 1.8）' },

        { metricKey: 'ECHO_IVSD_MM', date: '2026-01-20', carePhase: '确诊基线', value: 5.1, unit: 'mm', method: '超声心动图', org: '小儿心内科' },
        { metricKey: 'ECHO_IVSD_MM', date: '2026-11-24', carePhase: '启治第10月', value: 5.4, unit: 'mm', method: '超声心动图', org: '小儿心内科' },

        { metricKey: 'FASTING_INSULIN_U_ML', date: '2026-01-20', carePhase: '确诊基线', value: 4.2, unit: 'μIU/mL', method: '化学发光免疫法', org: '国家儿童医学中心' },
        { metricKey: 'FASTING_INSULIN_U_ML', date: '2026-11-24', carePhase: '启治第10月', value: 5.4, unit: 'μIU/mL', method: '化学发光免疫法', org: '国家儿童医学中心' },

        { metricKey: 'TOTAL_CHOLESTEROL_MMOL', date: '2026-01-20', carePhase: '确诊基线', value: 4.68, unit: 'mmol/L', method: '生化全套', org: '国家儿童医学中心' },
        { metricKey: 'TOTAL_CHOLESTEROL_MMOL', date: '2026-11-24', carePhase: '启治第10月', value: 4.32, unit: 'mmol/L', method: '生化全套', org: '国家儿童医学中心' },

        { metricKey: 'SERUM_IGG_G_L', date: '2026-01-20', carePhase: '确诊基线', value: 7.8, unit: 'g/L', method: '免疫比浊法', org: '国家儿童医学中心' },
        { metricKey: 'SERUM_IGG_G_L', date: '2026-11-24', carePhase: '启治第10月', value: 8.1, unit: 'g/L', method: '免疫比浊法', org: '国家儿童医学中心' },

        { metricKey: 'PULMONARY_FVC_PCT_PRED', date: '2026-11-24', carePhase: '启治第10月', value: 94.0, unit: '%', method: '儿童肺功能仪', org: '小儿呼吸科' },

        { metricKey: 'SPINE_COBB_ANGLE_DEG', date: '2026-01-20', carePhase: '确诊基线', value: 3.2, unit: '°', method: '脊柱全长X线', org: '小儿骨科' },
        { metricKey: 'SPINE_COBB_ANGLE_DEG', date: '2026-11-24', carePhase: '启治第10月', value: 3.8, unit: '°', method: '脊柱全长X线', org: '小儿骨科' },

        { metricKey: 'INJECTION_ROTATION_SCORE_PCT', date: '2026-03-18', carePhase: '启治第2月', value: 84, unit: '%', method: '家长6区轮换打卡', org: '陈妈妈代记' },
        { metricKey: 'INJECTION_ROTATION_SCORE_PCT', date: '2026-08-22', carePhase: '启治第7月', value: 92, unit: '%', method: '家长6区轮换打卡', org: '陈妈妈代记' },
        { metricKey: 'INJECTION_ROTATION_SCORE_PCT', date: '2026-11-24', carePhase: '启治第10月', value: 96, unit: '%', method: '家长6区轮换打卡', org: '陈妈妈代记' }
      ],
      meds: [
        { name: '重组人胰岛素样生长因子-1（替卡生 Mecasermin）', schedule: '每日两次皮下注射（早晚餐后 ≤20 分钟内完成，具体用量以儿科内分泌处方为准）', since: '2026-01-20', note: '严格餐注同步；呕吐/拒食遵预案暂停注射' },
        { name: '随身应急口服葡萄糖粉（10g 独立包）', schedule: '仅在指尖血糖 <3.9 mmol/L 或出现低血糖症状时按行动计划应急口服', since: '2026-01-20', note: '家庭与幼儿园双份常备' }
      ],
      visitPrep: [
        { kind: 'question', content: '近 4 个月餐后 12 分钟内规律注射零低血糖，目前首年 GV 8.6 cm/yr，下次复诊是否需要复测注后 3h IGF-1 峰浓度并核对体重增长后的处方？', sourceRef: '生长追赶曲线与餐注同步日志', addedOn: '2026-11-25', answeredOn: null },
        { kind: 'question', content: '扁桃体目前 II° 偶有轻鼾（AHI 1.8 次/h），是否维持每半年耳鼻喉复查即可？', sourceRef: '耳鼻喉与睡眠监测记录', addedOn: '2026-11-25', answeredOn: null },
        { kind: 'checklist', content: '携带近 3 个月指尖血糖仪记录本、餐后注射间隔打卡表及 11 月左手腕骨龄 X 线片。', sourceRef: '复诊必备原件', addedOn: '2026-11-26', answeredOn: null }
      ],
      feelings: [
        { kind: 'hypo_anxiety', notedOn: '2026-03-19', topic: '昨晚第一次遇到 3.2 低血糖后的紧张', body: '昨天小素晚饭挑食又拖了快半小时才打针，测到 3.2 冒冷汗那几分钟我手都在抖，还好赶紧冲了葡萄糖水 15 分钟就回升了。以后每顿饭必须盯紧主食并设 15 分钟倒计时。（仅家长私密备忘，不带入复诊摘要）', author: '陈妈妈', private: true }
      ],
      reports: [
        { reportKey: 'RPT-A-1', title: 'GHR 基因全外显子测序与亲代 Sanger 验证报告', kind: '基因检测报告', reportedOn: '2025-12-18', sourceState: '原件已登记', keyFinding: '检出 GHR 纯合无义变异 c.589C>T (p.Arg197Ter)，父母均为杂合携带者。' },
        { reportKey: 'RPT-A-2', title: 'GH-IGF-1 轴基线及 4 日 rhGH 激发 IGF-1 生成试验报告', kind: 'GH-IGF-1生成试验', reportedOn: '2025-12-22', sourceState: '原件已登记', keyFinding: '空腹 GH 18.6 ng/mL，IGF-1 14.0 ng/mL（-3.85 SD），rhGH 刺激 4 日后 IGF-1 15.2 ng/mL（无应答）。' },
        { reportKey: 'RPT-A-3', title: '左手腕骨龄 X 线与多导睡眠监测（PSG）复查报告', kind: '骨龄与睡眠监测', reportedOn: '2026-11-24', sourceState: '原件已登记', keyFinding: 'BA-CA -2.6 年；PSG 示 AHI 1.8 次/h，最低 SpO2 96.1%，双耳鼓室图 A 型。' }
      ],
      docs: [
        { name: '2025-12-18_陈小素_GHR纯合变异基因报告.pdf', docType: '基因检测原件', docDate: '2025-12-18', state: '已核对' },
        { name: '2025-12-22_IGF-1生成试验与生化全套.pdf', docType: '内分泌功能试验', docDate: '2025-12-22', state: '已核对' },
        { name: '2026-11-24_10月随访骨龄与睡眠监测报告.pdf', docType: '综合随访报告', docDate: '2026-11-24', state: '已登记' }
      ],
      hospitals: [
        { name: '国家儿童医学中心（示例医院）', dept: '小儿内分泌遗传代谢科', contact: '周二上午罕见矮小专病门诊' },
        { name: '国家儿童医学中心（示例医院）', dept: '耳鼻咽喉头颈外科睡眠监测中心', contact: '每 6 个月预约扁桃体与鼓室图复查' }
      ],
      savedTrials: [
        { nctId: 'NCT06129480', recordId: 'CTGOV:NCT06129480', tierLabel: '字段都对得上', matchedCount: 3, checkedCount: 3, unknownCount: 1, statusNote: '登记状态，未核实' }
      ]
    },

    {
      id: 'profile-b',
      name: '李小瑞',
      ageYears: 9,
      tag: '9岁2个月男童 · STAT5B 复合杂合变异 · 李爸爸代记',
      headline: 'STAT5B 复合杂合变异（GH 受体后信号缺陷型 PIGFD，早年外院误用 rhGH 半年无效）；替卡生长期维持 0.10 mg/kg BID 满 3 年，6 区轮换率升至 96% 消除脂肪增生结节；年初完成扁桃体/腺样体消融+双耳置管后 AHI 由 6.4 降至 1.4 次/h。',
      anchorDate: '2023-11-15',
      anchorLabel: '替卡生长期维持起点',
      actionPlan: '【主诊内分泌与耳鼻喉/免疫联合行动计划原文】1. 替卡生早晚随餐 20 分钟内注射，术前禁食或急性胃肠炎拒食日严格停针；2. 每 6 个月复查血清 IGF-1、骨龄及脊柱 Cobb 角，同步免疫科复查血清 IgG 与肺功能 FVC%pred；3. 出现持续头痛、髋膝痛跛行或夜间憋醒打鼾复发时及时回诊。',
      dashKeys: ['HEIGHT_SDS', 'TONSILLAR_AIRWAY_SLEEP_GRADE', 'HYPOGLYCEMIA_MEAL_SYNC_GRADE', 'GROWTH_CATCHUP_VELOCITY_GRADE'],
      isDemo: true,
      igf1dRecord: {
        specimenDate: '2023-09-12',
        geneSymbolText: 'STAT5B（17q21.2 · GH 受体后信号传导缺陷型 PIGFD）',
        variantVerbatimText: 'STAT5B 基因复合杂合变异 c.1888G>C / c.1102delC（外显子错义+移码变异），报告标注致病性/可能致病性复合杂合（原话照录，本台不重分类）。',
        inheritanceOriginText: '家系验证示 c.1888G>C 源自父亲、c.1102delC 源自母亲，呈反式排列。',
        ghResistanceText: '确诊基线空腹 GH 21.4 ng/mL，IGF-1 22.5 ng/mL（-3.52 SD），IGFBP-3 0.76 μg/mL；伴 STAT5B 相关高 IgG（18.6 g/L）与早年特应性湿疹/气道敏感史。',
        priorRhghTrialText: '早年外院曾行常规 rhGH 试治 6 个月，期间年化生长速率仅 3.4 cm/yr 且 IGF-1 无升高，明确 GH 抵抗后停用 rhGH。',
        caregiverProxyText: '李爸爸（日常注射轮换、耳鼻喉术后与多学科报告归档代记人）。',
        reportOrg: '省级儿童医院 · 罕见病分子诊断中心',
        reportRef: 'GEN-2023-0912-STAT5B-B（示例编号）',
        subtypeLabel: 'STAT5B 复合杂合 · 伴免疫/肺部轨道'
      },
      treatments: [
        {
          courseKind: 'mecasermin_bid',
          title: '替卡生 0.10 mg/kg BID 维持',
          regimenText: '重组人 IGF-1（替卡生）每日两次餐后 ≤20 分钟皮下注射长期维持，强化腹部/大腿/上臂 6 区规范轮换（具体处方剂量以主诊医生医嘱为准）。',
          startDate: '2023-11-15',
          endDate: null,
          adherencePct: 96,
          mealSyncRatePct: 97,
          missedHoldCount: 2,
          siteRotationNote: '6 区轮换率由 78% 提升至 96%，年初左腹壁轻度脂肪增生结节（12mm）已完全消退。',
          statusText: '在用中',
          org: '省级儿童医院小儿内分泌科'
        },
        {
          courseKind: 'ent_airway_support',
          title: '扁桃体腺样体消融+双耳置管',
          regimenText: '2026-03-10 因扁桃体 III° + 腺样体肥大伴双耳分泌性中耳炎（鼓室图 B 型，AHI 6.4 次/h）行低温等离子消融术 + 双耳鼓膜置管术，术前禁食日严格停打替卡生。',
          startDate: '2026-03-10',
          endDate: '2026-04-10',
          adherencePct: 100,
          mealSyncRatePct: null,
          missedHoldCount: 2,
          siteRotationNote: '术后恢复进食次日恢复替卡生 BID；术后复查 AHI 降至 1.4 次/h、夜间最低 SpO2 升至 96.2%。',
          statusText: '已完成',
          org: '耳鼻咽喉头颈外科'
        },
        {
          courseKind: 'immune_pulm_support',
          title: 'STAT5B 免疫与肺功能独立随访',
          regimenText: '每半年免疫风湿科与呼吸科联合复查血清 IgG、高分辨肺部听诊及肺功能 FVC%pred，规范皮肤保湿与呼吸道感染预防。',
          startDate: '2025-11-20',
          endDate: null,
          adherencePct: 100,
          mealSyncRatePct: null,
          missedHoldCount: 0,
          siteRotationNote: '血清 IgG 由 18.6 稳步降至 16.4 g/L，FVC%pred 由 81.5% 升至 84.2%。',
          statusText: '随访中',
          org: '小儿免疫科 / 呼吸科'
        }
      ],
      hypoglycemiaMealLogs: [
        { loggedOn: '2025-11-20', timepointLabel: '维持期第2年复盘', hypoglycemiaMealSyncGrade: 0, fingerstickMinMmol: 4.5, hypoEventsMonth: 0, mealWindowMin: 14, carbRescueNote: '早晚正餐后 14 分钟内注射，餐前 4.8 mmol/L、注后 2h 4.5 mmol/L，平稳。', igf1PairedVal: 148.0, recorderOrg: '李爸爸代记' },
        { loggedOn: '2026-03-10', timepointLabel: '耳鼻喉术前禁食停针日', hypoglycemiaMealSyncGrade: 1, fingerstickMinMmol: 4.0, hypoEventsMonth: 0, mealWindowMin: 15, carbRescueNote: '扁桃体腺样体手术当日禁食，严格遵麻醉科与内分泌科医嘱暂停早晚两针替卡生，静脉补液维持血糖 4.0–5.2 mmol/L，无低血糖发生。', igf1PairedVal: 136.0, recorderOrg: '病房与李爸爸' },
        { loggedOn: '2026-07-18', timepointLabel: '夏季运动后轻度加餐', hypoglycemiaMealSyncGrade: 1, fingerstickMinMmol: 3.6, hypoEventsMonth: 1, mealWindowMin: 18, carbRescueNote: '傍晚体育活动量大，注后 2h 指尖血糖 3.6 mmol/L（无明显不适），及时加餐半根香蕉+苏打饼干后复测 4.9 mmol/L。', igf1PairedVal: 152.0, recorderOrg: '李爸爸代记' },
        { loggedOn: '2026-11-22', timepointLabel: '维持满3年稳态期', hypoglycemiaMealSyncGrade: 0, fingerstickMinMmol: 4.7, hypoEventsMonth: 0, mealWindowMin: 12, carbRescueNote: '餐注间隔稳控 12 分钟内，餐前 5.0 mmol/L、注后 2h 4.7 mmol/L，全月 0 次低血糖。', igf1PairedVal: 158.4, recorderOrg: '李爸爸代记' }
      ],
      growthBoneAgeLogs: [
        { measuredOn: '2025-11-20', heightMode: '站位身高（2岁后独立可比组）', heightCm: 109.5, heightSds: -3.65, growthVelocityCmYr: 6.1, catchupVelocityGrade: 1, weightKg: 21.8, bmiSds: 0.62, boneAgeYears: 5.5, baMinusCaYears: -2.7, growthBoneNote: '维持满 2 年节点，持续稳步缩小与同龄身高差距。', org: '省级儿童医院' },
        { measuredOn: '2026-03-10', heightMode: '站位身高（2岁后独立可比组）', heightCm: 111.2, heightSds: -3.52, growthVelocityCmYr: 5.9, catchupVelocityGrade: 0, weightKg: 22.4, bmiSds: 0.58, boneAgeYears: 5.7, baMinusCaYears: -2.8, growthBoneNote: '耳鼻喉术前体格评估，维持期平稳生长。', org: '省级儿童医院' },
        { measuredOn: '2026-07-18', heightMode: '站位身高（2岁后独立可比组）', heightCm: 113.3, heightSds: -3.36, growthVelocityCmYr: 5.8, catchupVelocityGrade: 0, weightKg: 23.1, bmiSds: 0.52, boneAgeYears: 6.0, baMinusCaYears: -2.8, growthBoneNote: '扁桃体术后睡眠改善，白天精力与食欲好转。', org: '省级儿童医院' },
        { measuredOn: '2026-11-22', heightMode: '站位身高（2岁后独立可比组）', heightCm: 115.3, heightSds: -3.22, growthVelocityCmYr: 5.8, catchupVelocityGrade: 0, weightKg: 23.9, bmiSds: 0.48, boneAgeYears: 6.3, baMinusCaYears: -2.9, growthBoneNote: '满 3 年随访身高 115.3 cm（Height SDS -3.22 SD），GV 5.8 cm/yr（维持平稳期），BA-CA -2.9 年仍保留充裕生长期。', org: '省级儿童医院' }
      ],
      ghIgf1AxisLogs: [
        { testedOn: '2025-11-20', testKind: 'followup_trough_peak', basalPeakGhNgMl: 12.8, serumIgf1NgMl: 148.0, igf1Sds: -0.45, igfbp3UgMl: 1.42, fastingInsulinUiu: 6.8, generationTestNote: '维持期注后 3h 血清 IGF-1 148.0 ng/mL，处于安全参考窗内。', org: '省级儿童医院检验科' },
        { testedOn: '2026-11-22', testKind: 'followup_trough_peak', basalPeakGhNgMl: 10.6, serumIgf1NgMl: 158.4, igf1Sds: -0.28, igfbp3UgMl: 1.56, fastingInsulinUiu: 6.4, generationTestNote: '维持满 3 年复查：IGF-1 158.4 ng/mL（-0.28 SD），IGFBP-3 1.56 μg/mL，空腹胰岛素 6.4 μIU/mL 平稳。', org: '省级儿童医院检验科' }
      ],
      entAirwaySleepLogs: [
        { assessedOn: '2025-11-20', tonsillarAirwayGrade: 2, sleepAhiEventsHr: 4.1, nightMinSpo2Pct: 92.4, otitisEpisodes6m: 2, tonsillarEntNote: '扁桃体 II°–III° 伴夜间持续打鼾，双耳间断渗出性中耳炎。', nextDueNote: '3 个月复查 PSG 及鼓室图评估手术指征。', org: '耳鼻咽喉头颈外科' },
        { assessedOn: '2026-02-26', tonsillarAirwayGrade: 3, sleepAhiEventsHr: 6.4, nightMinSpo2Pct: 89.5, otitisEpisodes6m: 3, tonsillarEntNote: '扁桃体 III° + 腺样体阻塞后鼻孔 >75%，双耳分泌性中耳炎鼓室图 B 型，PSG 示 AHI 6.4 次/h、最低 SpO2 89.5%。耳鼻喉评估择期消融+双耳置管。', nextDueNote: '2026-03-10 手术干预。', org: '耳鼻咽喉头颈外科' },
        { assessedOn: '2026-07-18', tonsillarAirwayGrade: 1, sleepAhiEventsHr: 1.6, nightMinSpo2Pct: 95.8, otitisEpisodes6m: 0, tonsillarEntNote: '术后 4 个月复查通气管在位通畅，夜间偶有极轻鼾声无张口呼吸。', nextDueNote: '2026-11 复查 PSG 与听力。', org: '耳鼻咽喉头颈外科' },
        { assessedOn: '2026-11-22', tonsillarAirwayGrade: 1, sleepAhiEventsHr: 1.4, nightMinSpo2Pct: 96.2, otitisEpisodes6m: 0, tonsillarEntNote: '术后 8 个月复查 PSG 示 AHI 1.4 次/h，最低 SpO2 96.2%，纯音听阈正常，0 次中耳炎复发。', nextDueNote: '每 6 个月常规耳鼻喉复查。', org: '耳鼻咽喉头颈外科' }
      ],
      safetyOrganScreens: [
        { screenedOn: '2026-01-15', organTrack: 'injection_site', lipohypertrophyMm: 12.0, headacheDaysMonth: 1, heartLvmiGm2: 61.2, fundusNeuroNote: '眼底检查正常无视乳头水肿。', skeletalCardioNote: '左腹壁见 12mm 轻度脂肪增生结节（轮换率 78%），指导严格 6 区轮换并避开结节区；血清 IgG 18.6 g/L，FVC%pred 81.5%，脊柱 Cobb 角 9.2°。', nextDueNote: '半年复查注射部位、肺功能与脊柱。', org: '多学科随访门诊' },
        { screenedOn: '2026-11-22', organTrack: 'immune_pulm', lipohypertrophyMm: 0, headacheDaysMonth: 0, heartLvmiGm2: 62.5, fundusNeuroNote: '眼底正常，近半年无头痛或颅内压相关不适。', skeletalCardioNote: '6 区轮换率升至 96% 后左腹壁结节完全消退；心超 IVSd 6.6 mm 平稳；STAT5B 独立轨道：血清 IgG 16.4 g/L，肺功能 FVC%pred 84.2%，脊柱 Cobb 角 9.5° 无进展。', nextDueNote: '2027-05 复查肺功能、骨龄与脊柱全长片。', org: '免疫/呼吸/骨科联合随访' }
      ],
      labs: [
        /* 5 时间点：2025-11-20, 2026-02-26, 2026-05-15, 2026-08-20, 2026-11-22 */
        { metricKey: 'HEIGHT_CM', date: '2025-11-20', carePhase: '维持第2年', value: 109.5, unit: 'cm', method: '立位身高计', org: '省级儿童医院' },
        { metricKey: 'HEIGHT_CM', date: '2026-02-26', carePhase: '耳鼻喉术前', value: 111.0, unit: 'cm', method: '立位身高计', org: '省级儿童医院' },
        { metricKey: 'HEIGHT_CM', date: '2026-05-15', carePhase: '术后第2月', value: 112.4, unit: 'cm', method: '立位身高计', org: '省级儿童医院' },
        { metricKey: 'HEIGHT_CM', date: '2026-08-20', carePhase: '术后第5月', value: 113.9, unit: 'cm', method: '立位身高计', org: '省级儿童医院' },
        { metricKey: 'HEIGHT_CM', date: '2026-11-22', carePhase: '维持满3年', value: 115.3, unit: 'cm', method: '立位身高计', org: '省级儿童医院' },

        { metricKey: 'HEIGHT_SDS', date: '2025-11-20', carePhase: '维持第2年', value: -3.65, unit: 'SD', method: 'WHO/中国儿童标准', org: '省级儿童医院' },
        { metricKey: 'HEIGHT_SDS', date: '2026-02-26', carePhase: '耳鼻喉术前', value: -3.54, unit: 'SD', method: 'WHO/中国儿童标准', org: '省级儿童医院' },
        { metricKey: 'HEIGHT_SDS', date: '2026-05-15', carePhase: '术后第2月', value: -3.42, unit: 'SD', method: 'WHO/中国儿童标准', org: '省级儿童医院' },
        { metricKey: 'HEIGHT_SDS', date: '2026-08-20', carePhase: '术后第5月', value: -3.31, unit: 'SD', method: 'WHO/中国儿童标准', org: '省级儿童医院' },
        { metricKey: 'HEIGHT_SDS', date: '2026-11-22', carePhase: '维持满3年', value: -3.22, unit: 'SD', method: 'WHO/中国儿童标准', org: '省级儿童医院' },

        { metricKey: 'WEIGHT_KG', date: '2025-11-20', carePhase: '维持第2年', value: 21.8, unit: 'kg', method: '门诊体重秤', org: '省级儿童医院' },
        { metricKey: 'WEIGHT_KG', date: '2026-05-15', carePhase: '术后第2月', value: 22.8, unit: 'kg', method: '门诊体重秤', org: '省级儿童医院' },
        { metricKey: 'WEIGHT_KG', date: '2026-11-22', carePhase: '维持满3年', value: 23.9, unit: 'kg', method: '门诊体重秤', org: '省级儿童医院' },

        { metricKey: 'BMI_SDS', date: '2025-11-20', carePhase: '维持第2年', value: 0.62, unit: 'SD', method: '门诊换算', org: '省级儿童医院' },
        { metricKey: 'BMI_SDS', date: '2026-11-22', carePhase: '维持满3年', value: 0.48, unit: 'SD', method: '门诊换算', org: '省级儿童医院' },

        { metricKey: 'GROWTH_VELOCITY_CM_YR', date: '2025-11-20', carePhase: '维持第2年', value: 6.1, unit: 'cm/yr', method: '门诊年化折算', org: '省级儿童医院' },
        { metricKey: 'GROWTH_VELOCITY_CM_YR', date: '2026-02-26', carePhase: '耳鼻喉术前', value: 5.9, unit: 'cm/yr', method: '门诊年化折算', org: '省级儿童医院' },
        { metricKey: 'GROWTH_VELOCITY_CM_YR', date: '2026-05-15', carePhase: '术后第2月', value: 5.7, unit: 'cm/yr', method: '门诊年化折算', org: '省级儿童医院' },
        { metricKey: 'GROWTH_VELOCITY_CM_YR', date: '2026-08-20', carePhase: '术后第5月', value: 5.8, unit: 'cm/yr', method: '门诊年化折算', org: '省级儿童医院' },
        { metricKey: 'GROWTH_VELOCITY_CM_YR', date: '2026-11-22', carePhase: '维持满3年', value: 5.8, unit: 'cm/yr', method: '门诊年化折算', org: '省级儿童医院' },

        { metricKey: 'GROWTH_CATCHUP_VELOCITY_GRADE', date: '2025-11-20', carePhase: '维持第2年', value: 1, unit: '级', method: '离散分级', org: '省级儿童医院', note: '1级：显著追赶期 6.1 cm/yr' },
        { metricKey: 'GROWTH_CATCHUP_VELOCITY_GRADE', date: '2026-02-26', carePhase: '耳鼻喉术前', value: 0, unit: '级', method: '离散分级', org: '省级儿童医院', note: '0级：维持平稳期 5.9 cm/yr' },
        { metricKey: 'GROWTH_CATCHUP_VELOCITY_GRADE', date: '2026-05-15', carePhase: '术后第2月', value: 0, unit: '级', method: '离散分级', org: '省级儿童医院', note: '0级：维持平稳期 5.7 cm/yr' },
        { metricKey: 'GROWTH_CATCHUP_VELOCITY_GRADE', date: '2026-08-20', carePhase: '术后第5月', value: 0, unit: '级', method: '离散分级', org: '省级儿童医院', note: '0级：维持平稳期 5.8 cm/yr' },
        { metricKey: 'GROWTH_CATCHUP_VELOCITY_GRADE', date: '2026-11-22', carePhase: '维持满3年', value: 0, unit: '级', method: '离散分级', org: '省级儿童医院', note: '0级：维持平稳期 5.8 cm/yr' },

        { metricKey: 'BONE_AGE_DELTA_YR', date: '2025-11-20', carePhase: '维持第2年', value: -2.7, unit: '年', method: '左手腕X线骨龄', org: '省级儿童医院' },
        { metricKey: 'BONE_AGE_DELTA_YR', date: '2026-11-22', carePhase: '维持满3年', value: -2.9, unit: '年', method: '左手腕X线骨龄', org: '省级儿童医院' },

        { metricKey: 'SERUM_IGF1_NG_ML', date: '2025-11-20', carePhase: '维持第2年', value: 148.0, unit: 'ng/mL', method: '化学发光免疫法', org: '省级儿童医院' },
        { metricKey: 'SERUM_IGF1_NG_ML', date: '2026-05-15', carePhase: '术后第2月', value: 152.0, unit: 'ng/mL', method: '化学发光免疫法', org: '省级儿童医院' },
        { metricKey: 'SERUM_IGF1_NG_ML', date: '2026-11-22', carePhase: '维持满3年', value: 158.4, unit: 'ng/mL', method: '化学发光免疫法', org: '省级儿童医院' },

        { metricKey: 'SERUM_IGF1_SDS', date: '2025-11-20', carePhase: '维持第2年', value: -0.45, unit: 'SD', method: '化学发光免疫法', org: '省级儿童医院' },
        { metricKey: 'SERUM_IGF1_SDS', date: '2026-11-22', carePhase: '维持满3年', value: -0.28, unit: 'SD', method: '化学发光免疫法', org: '省级儿童医院' },

        { metricKey: 'SERUM_IGFBP3_UG_ML', date: '2025-11-20', carePhase: '维持第2年', value: 1.42, unit: 'μg/mL', method: '化学发光免疫法', org: '省级儿童医院' },
        { metricKey: 'SERUM_IGFBP3_UG_ML', date: '2026-11-22', carePhase: '维持满3年', value: 1.56, unit: 'μg/mL', method: '化学发光免疫法', org: '省级儿童医院' },

        { metricKey: 'BASAL_GH_NG_ML', date: '2025-11-20', carePhase: '维持第2年', value: 12.8, unit: 'ng/mL', method: '化学发光免疫法', org: '省级儿童医院' },
        { metricKey: 'BASAL_GH_NG_ML', date: '2026-11-22', carePhase: '维持满3年', value: 10.6, unit: 'ng/mL', method: '化学发光免疫法', org: '省级儿童医院' },

        { metricKey: 'POST_MEAL_INJECT_MINUTES', date: '2025-11-20', carePhase: '维持第2年', value: 14, unit: 'min', method: '家长餐注打卡', org: '李爸爸代记' },
        { metricKey: 'POST_MEAL_INJECT_MINUTES', date: '2026-08-20', carePhase: '术后第5月', value: 16, unit: 'min', method: '家长餐注打卡', org: '李爸爸代记' },
        { metricKey: 'POST_MEAL_INJECT_MINUTES', date: '2026-11-22', carePhase: '维持满3年', value: 12, unit: 'min', method: '家长餐注打卡', org: '李爸爸代记' },

        { metricKey: 'MECASERMIN_BID_ADHERENCE_PCT', date: '2025-11-20', carePhase: '维持第2年', value: 96, unit: '%', method: '家长打卡', org: '李爸爸代记' },
        { metricKey: 'MECASERMIN_BID_ADHERENCE_PCT', date: '2026-11-22', carePhase: '维持满3年', value: 97, unit: '%', method: '家长打卡', org: '李爸爸代记' },

        { metricKey: 'MEAL_CARB_COMPLETION_PCT', date: '2025-11-20', carePhase: '维持第2年', value: 92, unit: '%', method: '家长膳食观察', org: '李爸爸代记' },
        { metricKey: 'MEAL_CARB_COMPLETION_PCT', date: '2026-11-22', carePhase: '维持满3年', value: 95, unit: '%', method: '家长膳食观察', org: '李爸爸代记' },

        { metricKey: 'PRE_MEAL_CAPILLARY_BG', date: '2025-11-20', carePhase: '维持第2年', value: 4.8, unit: 'mmol/L', method: '指尖血糖仪', org: '李爸爸代记' },
        { metricKey: 'PRE_MEAL_CAPILLARY_BG', date: '2026-11-22', carePhase: '维持满3年', value: 5.0, unit: 'mmol/L', method: '指尖血糖仪', org: '李爸爸代记' },

        { metricKey: 'POST_INJECT_2H_BG', date: '2025-11-20', carePhase: '维持第2年', value: 4.5, unit: 'mmol/L', method: '指尖血糖仪', org: '李爸爸代记' },
        { metricKey: 'POST_INJECT_2H_BG', date: '2026-02-26', carePhase: '耳鼻喉术前', value: 4.4, unit: 'mmol/L', method: '指尖血糖仪', org: '李爸爸代记' },
        { metricKey: 'POST_INJECT_2H_BG', date: '2026-05-15', carePhase: '术后第2月', value: 4.3, unit: 'mmol/L', method: '指尖血糖仪', org: '李爸爸代记' },
        { metricKey: 'POST_INJECT_2H_BG', date: '2026-08-20', carePhase: '术后第5月', value: 3.6, unit: 'mmol/L', method: '指尖血糖仪', org: '李爸爸代记', note: '运动后轻度偏低加餐纠正' },
        { metricKey: 'POST_INJECT_2H_BG', date: '2026-11-22', carePhase: '维持满3年', value: 4.7, unit: 'mmol/L', method: '指尖血糖仪', org: '李爸爸代记' },

        { metricKey: 'HYPOGLYCEMIA_MEAL_SYNC_GRADE', date: '2025-11-20', carePhase: '维持第2年', value: 0, unit: '级', method: '家长餐注观察', org: '李爸爸代记', note: '0级：餐注同步平稳' },
        { metricKey: 'HYPOGLYCEMIA_MEAL_SYNC_GRADE', date: '2026-02-26', carePhase: '耳鼻喉术前', value: 0, unit: '级', method: '家长餐注观察', org: '李爸爸代记', note: '0级：术前平稳' },
        { metricKey: 'HYPOGLYCEMIA_MEAL_SYNC_GRADE', date: '2026-05-15', carePhase: '术后第2月', value: 1, unit: '级', method: '家长餐注观察', org: '李爸爸代记', note: '1级：术日禁食遵嘱停针并安全恢复' },
        { metricKey: 'HYPOGLYCEMIA_MEAL_SYNC_GRADE', date: '2026-08-20', carePhase: '术后第5月', value: 1, unit: '级', method: '家长餐注观察', org: '李爸爸代记', note: '1级：运动后无症状3.6经加餐纠正' },
        { metricKey: 'HYPOGLYCEMIA_MEAL_SYNC_GRADE', date: '2026-11-22', carePhase: '维持满3年', value: 0, unit: '级', method: '家长餐注观察', org: '李爸爸代记', note: '0级：餐后12min注射无低血糖' },

        { metricKey: 'SLEEP_AHI_EVENTS_HR', date: '2025-11-20', carePhase: '维持第2年', value: 4.1, unit: '次/h', method: '多导睡眠监测', org: '耳鼻喉睡眠中心' },
        { metricKey: 'SLEEP_AHI_EVENTS_HR', date: '2026-02-26', carePhase: '耳鼻喉术前', value: 6.4, unit: '次/h', method: '多导睡眠监测', org: '耳鼻喉睡眠中心' },
        { metricKey: 'SLEEP_AHI_EVENTS_HR', date: '2026-05-15', carePhase: '术后第2月', value: 2.1, unit: '次/h', method: '多导睡眠监测', org: '耳鼻喉睡眠中心' },
        { metricKey: 'SLEEP_AHI_EVENTS_HR', date: '2026-08-20', carePhase: '术后第5月', value: 1.6, unit: '次/h', method: '多导睡眠监测', org: '耳鼻喉睡眠中心' },
        { metricKey: 'SLEEP_AHI_EVENTS_HR', date: '2026-11-22', carePhase: '维持满3年', value: 1.4, unit: '次/h', method: '多导睡眠监测', org: '耳鼻喉睡眠中心' },

        { metricKey: 'NOCTURNAL_SPO2_NADIR_PCT', date: '2025-11-20', carePhase: '维持第2年', value: 92.4, unit: '%', method: '夜间脉氧监测', org: '耳鼻喉睡眠中心' },
        { metricKey: 'NOCTURNAL_SPO2_NADIR_PCT', date: '2026-02-26', carePhase: '耳鼻喉术前', value: 89.5, unit: '%', method: '夜间脉氧监测', org: '耳鼻喉睡眠中心' },
        { metricKey: 'NOCTURNAL_SPO2_NADIR_PCT', date: '2026-08-20', carePhase: '术后第5月', value: 95.8, unit: '%', method: '夜间脉氧监测', org: '耳鼻喉睡眠中心' },
        { metricKey: 'NOCTURNAL_SPO2_NADIR_PCT', date: '2026-11-22', carePhase: '维持满3年', value: 96.2, unit: '%', method: '夜间脉氧监测', org: '耳鼻喉睡眠中心' },

        { metricKey: 'TONSILLAR_AIRWAY_SLEEP_GRADE', date: '2025-11-20', carePhase: '维持第2年', value: 2, unit: '级', method: '耳鼻喉专科评估', org: '耳鼻咽喉头颈外科', note: '2级：扁桃体II°–III°伴打鼾' },
        { metricKey: 'TONSILLAR_AIRWAY_SLEEP_GRADE', date: '2026-02-26', carePhase: '耳鼻喉术前', value: 3, unit: '级', method: '耳鼻喉专科评估', org: '耳鼻咽喉头颈外科', note: '3级：扁桃体III°+B型鼓室图（AHI 6.4）安排消融+置管' },
        { metricKey: 'TONSILLAR_AIRWAY_SLEEP_GRADE', date: '2026-05-15', carePhase: '术后第2月', value: 1, unit: '级', method: '耳鼻喉专科评估', org: '耳鼻咽喉头颈外科', note: '1级：术后气道通畅，偶有轻鼾' },
        { metricKey: 'TONSILLAR_AIRWAY_SLEEP_GRADE', date: '2026-08-20', carePhase: '术后第5月', value: 1, unit: '级', method: '耳鼻喉专科评估', org: '耳鼻咽喉头颈外科', note: '1级：通气管在位，无中耳炎' },
        { metricKey: 'TONSILLAR_AIRWAY_SLEEP_GRADE', date: '2026-11-22', carePhase: '维持满3年', value: 1, unit: '级', method: '耳鼻喉专科评估', org: '耳鼻咽喉头颈外科', note: '1级：术后稳定（AHI 1.4，SpO2 96.2%）' },

        { metricKey: 'ECHO_IVSD_MM', date: '2025-11-20', carePhase: '维持第2年', value: 6.4, unit: 'mm', method: '超声心动图', org: '小儿心内科' },
        { metricKey: 'ECHO_IVSD_MM', date: '2026-11-22', carePhase: '维持满3年', value: 6.6, unit: 'mm', method: '超声心动图', org: '小儿心内科' },

        { metricKey: 'FASTING_INSULIN_U_ML', date: '2025-11-20', carePhase: '维持第2年', value: 6.8, unit: 'μIU/mL', method: '化学发光免疫法', org: '省级儿童医院' },
        { metricKey: 'FASTING_INSULIN_U_ML', date: '2026-11-22', carePhase: '维持满3年', value: 6.4, unit: 'μIU/mL', method: '化学发光免疫法', org: '省级儿童医院' },

        { metricKey: 'TOTAL_CHOLESTEROL_MMOL', date: '2025-11-20', carePhase: '维持第2年', value: 4.55, unit: 'mmol/L', method: '生化全套', org: '省级儿童医院' },
        { metricKey: 'TOTAL_CHOLESTEROL_MMOL', date: '2026-11-22', carePhase: '维持满3年', value: 4.41, unit: 'mmol/L', method: '生化全套', org: '省级儿童医院' },

        { metricKey: 'SERUM_IGG_G_L', date: '2025-11-20', carePhase: '维持第2年', value: 18.6, unit: 'g/L', method: '免疫比浊法', org: '小儿免疫科' },
        { metricKey: 'SERUM_IGG_G_L', date: '2026-05-15', carePhase: '术后第2月', value: 17.5, unit: 'g/L', method: '免疫比浊法', org: '小儿免疫科' },
        { metricKey: 'SERUM_IGG_G_L', date: '2026-11-22', carePhase: '维持满3年', value: 16.4, unit: 'g/L', method: '免疫比浊法', org: '小儿免疫科' },

        { metricKey: 'PULMONARY_FVC_PCT_PRED', date: '2025-11-20', carePhase: '维持第2年', value: 81.5, unit: '%', method: '儿童肺功能仪', org: '小儿呼吸科' },
        { metricKey: 'PULMONARY_FVC_PCT_PRED', date: '2026-05-15', carePhase: '术后第2月', value: 82.8, unit: '%', method: '儿童肺功能仪', org: '小儿呼吸科' },
        { metricKey: 'PULMONARY_FVC_PCT_PRED', date: '2026-11-22', carePhase: '维持满3年', value: 84.2, unit: '%', method: '儿童肺功能仪', org: '小儿呼吸科' },

        { metricKey: 'SPINE_COBB_ANGLE_DEG', date: '2025-11-20', carePhase: '维持第2年', value: 9.2, unit: '°', method: '脊柱全长X线', org: '小儿骨科' },
        { metricKey: 'SPINE_COBB_ANGLE_DEG', date: '2026-11-22', carePhase: '维持满3年', value: 9.5, unit: '°', method: '脊柱全长X线', org: '小儿骨科' },

        { metricKey: 'INJECTION_ROTATION_SCORE_PCT', date: '2025-11-20', carePhase: '维持第2年', value: 78, unit: '%', method: '家长6区轮换打卡', org: '李爸爸代记', note: '前期偏爱左腹壁致轻度结节' },
        { metricKey: 'INJECTION_ROTATION_SCORE_PCT', date: '2026-05-15', carePhase: '术后第2月', value: 90, unit: '%', method: '家长6区轮换打卡', org: '李爸爸代记' },
        { metricKey: 'INJECTION_ROTATION_SCORE_PCT', date: '2026-11-22', carePhase: '维持满3年', value: 96, unit: '%', method: '家长6区轮换打卡', org: '李爸爸代记', note: '结节已完全消退' }
      ],
      meds: [
        { name: '重组人胰岛素样生长因子-1（替卡生 Mecasermin）', schedule: '每日两次餐后 ≤20 分钟皮下注射（以儿科内分泌处方为准）', since: '2023-11-15', note: '6 区规范轮换打卡，禁食日遵医嘱停针' }
      ],
      visitPrep: [
        { kind: 'question', content: '扁桃体消融与双耳置管术后 8 个月 AHI 降至 1.4 次/h、鼓室通气管在位，预计何时复查取管时机？', sourceRef: '耳鼻喉与睡眠监测记录', addedOn: '2026-11-23', answeredOn: null },
        { kind: 'question', content: 'STAT5B 随访血清 IgG 已降至 16.4 g/L、FVC%pred 84.2%，冬季是否需要提前安排呼吸科与免疫科联合复查？', sourceRef: 'STAT5B 免疫与肺功能独立轨道', addedOn: '2026-11-24', answeredOn: null }
      ],
      feelings: [
        { kind: 'school_social', notedOn: '2026-09-05', topic: '小学三年级体育课与课间加餐沟通', body: '开学专门找班主任和体育老师沟通了小瑞的餐后注射习惯和随身葡萄糖包，孩子自己也很懂事，知道跑完步先吃半根香蕉。希望他既长高又别因为个子矮有心理压力。（私密日记，三出口隔离）', author: '李爸爸', private: true }
      ],
      reports: [
        { reportKey: 'RPT-B-1', title: 'STAT5B 基因复合杂合变异家系验证报告', kind: '基因检测报告', reportedOn: '2023-09-12', sourceState: '原件已登记', keyFinding: '检出 STAT5B 复合杂合变异 c.1888G>C / c.1102delC，分源于父母。' },
        { reportKey: 'RPT-B-2', title: '扁桃体腺样体等离子消融与双耳鼓膜置管术后 8 月 PSG 复查', kind: '睡眠监测与耳鼻喉内镜', reportedOn: '2026-11-22', sourceState: '原件已登记', keyFinding: 'AHI 由术前 6.4 降至 1.4 次/h，夜间最低 SpO2 96.2%，纯音测听正常。' }
      ],
      docs: [
        { name: '2023-09-12_李小瑞_STAT5B复合杂合基因报告.pdf', docType: '基因检测原件', docDate: '2023-09-12', state: '已核对' },
        { name: '2026-11-22_术后8月PSG与免疫肺功能联合报告.pdf', docType: '多学科随访报告', docDate: '2026-11-22', state: '已登记' }
      ],
      hospitals: [
        { name: '省级儿童医院（示例医院）', dept: '小儿内分泌科 / 罕见病多学科门诊', contact: '周四上午生长发育专病门诊' },
        { name: '省级儿童医院（示例医院）', dept: '小儿免疫风湿与呼吸科', contact: '每 6 个月联合复查 IgG 与肺功能' }
      ],
      savedTrials: [
        { nctId: 'NCT05842160', recordId: 'CTGOV:NCT05842160', tierLabel: '字段都对得上', matchedCount: 3, checkedCount: 3, unknownCount: 1, statusNote: '登记状态，未核实' }
      ]
    }
  ]

  global.DEMO_DATA = {
    TODAY: TODAY,
    METRIC_GROUPS: METRIC_GROUPS,
    METRIC_DEFS: METRIC_DEFS,
    TRIAL_SAMPLES: TRIAL_SAMPLES,
    profiles: profiles
  }
})(typeof window !== 'undefined' ? window : globalThis)
