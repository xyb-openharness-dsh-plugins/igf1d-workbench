# 小素宝 IgfPal · 原发性胰岛素样生长因子-1 缺乏症专业医学与产品规格（G1-SPEC）

> **工作台定位**：罕见病 R3 #65 原发性胰岛素样生长因子-1 缺乏症（Primary Insulin-like Growth Factor-1 Deficiency，PIGFD / 重度型 SPIGFD / Laron 综合征 · `igf1d-workbench` · **小素宝 IgfPal** · Issue #158 续建）
> **视角与主体**：**患儿家长代记视角（Caregiver-Proxy）**——患儿本人不直接操作复杂医学表单，由日常照护家长（如陈妈妈、李爸爸）代记替卡生（Mecasermin）餐后 20 分钟内皮下注射打卡、指尖血糖与低血糖急救日志、身高/生长速率与骨龄记录、打鼾/睡眠呼吸/中耳炎观察及多学科复诊原件归档。
> **诚实声明**：**0 患者/家属访谈 · 0 临床审核**。本工作台整理的《86 个罕见病病种诊疗指南（2025 年版）》（第 65 项）、美国儿科内分泌学会（PES）儿童青少年 GH 与 IGF-1 治疗指南、欧洲 EMA / 美国 FDA 替卡生（Increlex / Mecasermin）说明书及 NCBI GeneReviews（Laron Syndrome / STAT5B Deficiency）公开事实，**仅用于患儿家庭日常照护记录、复诊资料整理与医患沟通准备**。
> **患者安全红线**：**如患儿出现冷汗苍白、肢体震颤、嗜睡叫不醒、抽搐或指尖血糖 < 3.0 mmol/L 经口服葡萄糖未缓解，或出现剧烈持续头痛伴呕吐/视物模糊（警惕良性颅内压增高）、夜间严重呼吸暂停发绀、突发髋/膝关节跛行疼痛（警惕股骨头骨骺滑脱），请立即拨打 120 或就近急诊救治！若患儿因发热、呕吐、腹泻拒食或术前禁食无法正常进餐，当次替卡生（rhIGF-1）必须跳过停打，严禁空腹注射或下次双倍补打！本工具不作疾病诊断、不推导基因致病性分级、不提供替卡生剂量调整建议。**

---

## 1. 硬性工程契约、命名空间与既有仓清障清单（供 `@igf1d-builder` 与 `@igf1d-auditor` 对齐）

| 契约项 | 强制约定值 | 核验要求 |
| --- | --- | --- |
| `API_PREFIX` | `'igf1d'` | `dsh/index.js`、`dsh/server.js`、`lib/identity.js`、`src/client.js` 全链路同源 |
| `PLUGIN_ID` | `'igf1d-main'` | 与 `cordis.patch.yml` 的插件挂载 ID 严格一致 |
| `DB_FILE` | `'igf1d_workbench.sqlite'` | 本机 SQLite 文件名，`HOME_DIR = 'igf1d'` |
| 前端全局命名空间 | `window.IGF1D_APP` | `public/app.js` 唯一业务全局挂载对象 |
| 临床研究粗筛导出 | `globalThis.TRIAL_MATCH` | 同时兼容 `TRIAL_MATCH.score(facts, prefs)` 与 `TRIAL_MATCH.items(facts, prefs)`，健康受试者研究硬性排除 |
| 前置双门禁 | `package.json` 的 `check` 首两项 | `node scripts/check-frontend-syntax.mjs . && node scripts/check-css-classes.mjs .`（未定义 CSS 类 ≤ 2） |
| 数据库红线 | 25 张 SQLite 表 · **0 主观判断列** | 严禁出现 `diagnosis`、`severity`、`risk_level`、`judgment`、`conclusion`、`verdict` 等派生判定列 |

> [!WARNING]
> **M0 接管仓历史残留清障必读**：经核查，当前 `/Users/qinxiaoqiang/Downloads/igf1d-workbench` 的 `package.json`（description）、`lib/identity.js`（`mld-main` / `mld_workbench.sqlite`）、`cordis.patch.yml` 及 `schema/0001_initial.sql` 中存有早期异染性脑白质营养不良（`MLD`、`ARSA/PSAP`、`Loes`、`GMFC-MLD`、`罕见病 #49`）半成品残留；`prototypes/v0.1/` 目前仅有 5 个样式/组件脚手架文件（缺 `index.html`、`app.js`、`demo-data.js`、`primer-data.js`、`trials-data.js`）。`@igf1d-builder` 在补齐 M1–M7 时必须**全量清零 `mld / MLD / ARSA / PSAP / Loes / GMFC / alagille / vte` 全部跨病种残留**，并补齐 `prototypes/v0.1/` 与 `public/` 10 件同源静态资产。

---

## 2. 专科医学底座与家长代记六大业务防线

### 2.1 分子遗传谱系与生长激素（GH）抵抗防误治警示

原发性胰岛素样生长因子-1 缺乏症（PIGFD）是由生长激素受体（GHR）或受体后信号转导通路、IGF-1 合成及三元复合物稳态相关基因致病变异所致的罕见内分泌遗传病，核心病理生理为**内源性及外源性生长激素（GH）无法正常诱导肝脏合成或维持生物活性 IGF-1（即 GH 不敏感 / GH 抵抗）**：

1. **`GHR`（5p13.1-p12）双等位基因变异（经典 Laron 综合征，OMIM #262500）**：最常见病因（常染色体隐性遗传，极少数显性负效应杂合变异）。胞外域变异者血清生长激素结合蛋白（GHBP）显著降低或缺失，跨膜域/胞内域变异者 GHBP 可正常或升高。表现为重度产后生长迟缓（身高 SDS 常在 -4.0 至 -10.0 SD）、前额突出、鞍鼻、蓝巩膜、声音尖细、婴幼儿期空腹低血糖及向心性肥胖。
2. **`STAT5B`（17q21.2）双等位基因变异（GH 不敏感伴免疫缺陷综合征，OMIM #245590）**：常染色体隐性遗传。由于 STAT5B 同时介导 GHR 与白介素-2（IL-2）受体信号，患儿除重度矮身材与极低 IGF-1/IGFBP-3 外，特征性合并**进行性免疫失调与肺部受累**（调节性 T 细胞减少、高丙种球蛋白血症、慢性湿疹、反复呼吸道/皮肤感染，以及可危及肺功能的**慢性淋巴细胞性间质性肺炎 LIP**），须设独立免疫与肺功能随访轨道。
3. **`IGF1`（12q23.2）双等位基因缺失或致病变异（OMIM #608747）**：宫内与产后双重生长受限（严重小于胎龄儿 SGA / IUGR）、小头畸形、感音神经性耳聋及不同程度发育迟缓。
4. **`IGFALS`（16p13.3，酸不稳定亚基 ALS）双等位基因变异（OMIM #615961）**：循环中无法形成稳定的 `IGF-1 + IGFBP-3 + ALS` 150 kDa 三元复合物，导致血清总 IGF-1 与 IGFBP-3 极度低下，但局部旁分泌 IGF-1 部分保留，矮小程度常较经典 `GHR` 缺陷轻（身高 SDS 约 -2.0 至 -3.5 SD），常伴高胰岛素血症与青春期延迟。
5. **`PAPPA2`（1q25.2）变异**：裂解 IGFBP-3/IGFBP-5 释放游离 IGF-1 受阻（血清总 IGF-1 升高而游离活性 IGF-1 缺乏）。

- **家长代记边界与防误治提示**：基因档案模块原样抄录基因检测报告中的基因符号、转录本、核苷酸/氨基酸变异原话、合子状态与父母验证结果。当病历已记录「GH 抵抗 / IGF-1 生成试验无反应」时，看板顶部显著展示病历原话提示：**「基因与生成试验记录提示生长激素受体/受体后抵抗，单纯外源性重组人生长激素（rhGH）无法提升内源性 IGF-1，就诊及院外会诊时请主动出示本档案」**。

### 2.2 高 GH 伴极低 IGF-1 / IGFBP-3 与 IGF-1 生成试验客观记录

- **核心内分泌三联事实**：
  1. 空腹基础血清 GH 正常或显著升高（常 > 5.0–10.0 ng/mL，甚至 > 20 ng/mL），排除原发性生长激素缺乏症（PGHD）；
  2. 血清总 IGF-1 极度低下（年龄性别匹配 `IGF-1 SDS ≤ -3.0 SD`［FDA 口径］或 `< 第 2.5 百分位`［EMA 口径］，定量常 `< 20–25 ng/mL`）；
  3. 血清 IGFBP-3 显著降低（常 `< -2.0 SD`），且已由医生排除营养不良、慢性肝病、乳糜泻、甲减等继发性 IGF-1 降低。
- **IGF-1 生成试验（IGF-1 Generation Test）台账**：照录短期连续注射外源性 rhGH（如 0.033–0.05 mg/kg/d × 4–7 天）前后的基线 IGF-1、峰值 IGF-1、基线 IGFBP-3、峰值 IGFBP-3 及出院小结原话，完整保留确诊链条。

### 2.3 重组人 IGF-1（替卡生 Mecasermin / Increlex）严格餐后 20 分钟内 BID 注射红线

- **处方原话抄录（绝不自行换算调量）**：
  - 替卡生（Mecasermin，重组人 IGF-1 注射液）常规起始处方为 `0.04 mg/kg/次`，每日 2 次（BID）皮下注射，由专科医生根据血糖耐受与生长反应逐步滴定至维持量（常见 `0.08–0.12 mg/kg/次 BID`，单次处方上限 `0.12 mg/kg`）。工作台只照抄医生处方剂量与起止日期，不做自动剂量计算。
- **三大铁律打卡（家长每日核心高频场景）**：
  1. **严格正餐/碳水餐前后 20 分钟内注射（实操首选确认吃完正餐后 ≤ 20 分钟内）**：记录每次早/晚餐结束时间、实际注射时间、餐后分钟间隔（`POST_MEAL_INJECT_MINUTES`）与当餐碳水摄入完成度（`MEAL_CARB_COMPLETION_PCT`）。超过 20 分钟未进食或空腹状态下严禁注射。
  2. **生病拒食 / 呕吐 / 术前禁食当次必须停打跳过**：一旦勾选「急性胃肠炎呕吐 / 发热拒食 / 进食不足半量 / 检查禁食」，系统记录为「遵行动计划安全跳过（`skipped_for_fasting_flag = 1`）」，明确提示**绝不在下一餐补打双倍剂量**。
  3. **6 区皮下注射部位轮换防脂肪增生**：按左上臂外侧、右上臂外侧、左大腿前外侧、右大腿前外侧、左腹壁脐周、右腹壁脐周顺序轮换打卡，记录局部有无硬结或皮下脂肪增生（Lipohypertrophy）。

### 2.4 指尖血糖防线与低血糖急救日志

由于 PIGFD 患儿血清 IGFBP-3 与 ALS 显著缺乏，皮下注射的外源性 rhIGF-1 缺乏三元复合物缓释池保护，游离 IGF-1 迅速结合胰岛素受体发挥类胰岛素降糖作用，**注射后 1–3 小时及夜间/清晨空腹是低血糖最高发窗口**：
- **监测时点**：晨起空腹、早晚餐前、替卡生注射后 2 小时、睡前（尤其起始期、医生上调剂量后 1–2 周、白天剧烈运动后）。
- **客观阈值锚点（第 ② 层指南参考线）**：
  - `≥ 3.9 mmol/L`：常规安全区间；
  - `3.0–3.8 mmol/L`：低血糖一级预警窗（记录有无饥饿感、手抖、出冷汗、脾气急躁）；
  - `< 3.0 mmol/L`（或 `< 2.8 mmol/L`）：临床显著低血糖（记录速效碳水急救克数——如 10–15 g 葡萄糖水/葡萄糖凝胶，以及 **15 分钟后复测指尖血糖值**）。

### 2.5 身高 SDS < -3 SD、年化生长速率 GV 追赶曲线与骨龄 BA-CA

- **测量方式可比组隔离**：2 岁以下记录仰卧位身长（`recumbent`），2 岁及以上记录清晨赤足站位身高（`standing`），换算口径与测量体位分开标记，避免体位切换造成假性生长停滞。
- **追赶曲线与骨龄窗口**：并列展示身高绝对值（`HEIGHT_CM`）、年龄性别标准差积分（`HEIGHT_SDS`）、年化生长速率（`GROWTH_VELOCITY_CM_YR`）及左手腕 X 线骨龄差值（`BONE_AGE_DELTA_YR = BA - CA`）。经典 PIGFD 启动替卡生首年 GV 常由 `< 4.0 cm/yr` 升至 `7.5–9.0 cm/yr`，第 2 年起进入 `5.0–6.5 cm/yr` 长期稳态追赶。
- **骨骼安全联动**：快速追赶期同步记录全脊柱正位片 `Cobb 角`（筛查脊柱侧弯进展）及髋/膝关节疼痛跛行观察（筛查股骨头骨骺滑脱 SCFE）。

### 2.6 扁桃体/腺样体肥大、睡眠呼吸（PSG）与分泌性中耳炎多系统随访

外源性 rhIGF-1 可刺激咽淋巴环增生，约 15%–25% 患儿在治疗第 1–2 年出现扁桃体/腺样体肥大或原有肥大加重：
- **耳鼻喉与睡眠呼吸独立轨道**：记录扁桃体临床分度（I°–IV°）、鼻咽镜腺样体阻塞后鼻孔比例（%）、夜间打鼾/张口呼吸/憋醒观察、多导睡眠图（PSG）呼吸暂停低通气指数（`SLEEP_AHI_EVENTS_HR`）与夜间最低血氧（`NOCTURNAL_SPO2_NADIR_PCT`）。
- **分泌性中耳炎与听力轨道**：腺样体压迫咽鼓管咽口易诱发分泌性中耳炎（OME），独立记录双耳声导抗鼓室图分型（A 型正常 / B 型平坦积液 / C 型负压）、纯音/行为测听气导阈值及腺样体扁桃体手术/鼓膜置管史。
- **颅内压、心脏与 STAT5B 免疫肺部独立轨道**：眼底检查（视乳头水肿筛查良性颅内压增高）、心脏超声（室间隔舒张末厚度 `ECHO_IVSD_MM` 监测心肌肥厚）、糖脂代谢（空腹胰岛素、总胆固醇）及 `STAT5B` 专属免疫球蛋白 `IgG` / 肺功能 `FVC%pred` 各自独立建轨，**绝不合并计算任何「多器官综合严重度总分」**。

---

## 3. 9 大指标分组与 27 项指标规格（含 3 项强制 `chartMode: 'dots'`）

全站看板快捷卡、指标趋势 3D 翻面卡与一图秀多指标时间轴共享同一份 `METRIC_GROUPS`（9 组）与 `METRIC_DEFS`（27 项，≥22 项要求达成）：

| 序号 | 分组 Key 与组名 | 指标 Key | 指标名称与单位 | 图表模式 | 小数位 | 临床参考与家长代记说明 |
| --- | --- | --- | --- | --- | --- | --- |
| **组 1** | `auxology_height_sds`<br>1. 身高 SDS 与重度矮小追赶 | `HEIGHT_CM` | 身长/站位身高 (cm) | `curve` | 1 | 区分卧位身长与清晨赤足站位身高 |
| | | `HEIGHT_SDS` | 年龄性别身高标准差积分 (SD) | `curve` | 2 | SPIGFD 典型基线 ≤ -3.0 SD，长期追踪追赶幅度 |
| | | `WEIGHT_KG` | 晨起净体重 (kg) | `curve` | 1 | 复诊核对营养状态与医生核算处方基数 |
| | | `BMI_SDS` | 体质指数标准差积分 (SD) | `curve` | 2 | 观察向心性体脂分布变化 |
| **组 2** | `growth_velocity_bone_age`<br>2. 年化生长速率 GV 与骨龄成熟 | `GROWTH_VELOCITY_CM_YR` | 年化生长速率 GV (cm/year) | `curve` | 1 | 治疗前常 <4.0 cm/yr，首年追赶常达 7.5–9.0 cm/yr |
| | | `GROWTH_CATCHUP_VELOCITY_GRADE` | 生长追赶速率阶段分级 (级) | **`dots`** | 0 | **离散散点**：0=维持平稳期(4.0–5.9 cm/yr) · 1=显著追赶期(≥6.0 cm/yr) · 2=生长减速待复查(3.0–3.9 cm/yr) · 3=停滞期(<3.0 cm/yr) |
| | | `BONE_AGE_DELTA_YR` | 左手腕骨龄差值 BA-CA (年) | `curve` | 1 | 骨龄减实际年龄报告值（常落后 2–4 年），评估生长空间 |
| **组 3** | `igf_axis_resistance_labs`<br>3. 血清 IGF-1 / IGFBP-3 与高 GH 谱 | `SERUM_IGF1_NG_ML` | 血清总 IGF-1 浓度 (ng/mL) | `curve` | 1 | 基线常 <20 ng/mL，治疗期同步记录距上次注射小时数 |
| | | `SERUM_IGF1_SDS` | 血清 IGF-1 标准差积分 (SD) | `curve` | 2 | 基线 ≤ -2.5 ~ -3.0 SD，复诊观察靶窗区间 |
| | | `SERUM_IGFBP3_UG_ML` | 血清 IGFBP-3 浓度 (μg/mL) | `curve` | 2 | 三元复合物结合蛋白，PIGFD 常持续显著低下 |
| | | `BASAL_GH_NG_ML` | 空腹基础生长激素 GH (ng/mL) | `curve` | 1 | 基础高 GH 伴极低 IGF-1 反映 GH 受体/受体后抵抗 |
| **组 4** | `mecasermin_meal_sync`<br>4. 替卡生 BID 餐后 20 分钟同步 | `POST_MEAL_INJECT_MINUTES` | 正餐结束至注射间隔 (分钟) | `curve` | 0 | **安全红线 ≤ 20 分钟**，严禁空腹超时给药 |
| | | `MECASERMIN_BID_ADHERENCE_PCT` | 替卡生 BID 计划完成率 (%) | `curve` | 1 | 近双周应打针次完成比例（禁食遵嘱停针单独标记） |
| | | `MEAL_CARB_COMPLETION_PCT` | 注射前正餐碳水完成率 (%) | `curve` | 0 | 正餐摄入不足 50% 或呕吐时须停打当次 |
| **组 5** | `hypoglycemia_glucose_guard`<br>5. 指尖血糖防线与低血糖日志 | `PRE_MEAL_CAPILLARY_BG` | 晨起空腹/餐前指尖血糖 (mmol/L) | `curve` | 1 | 参考线 ≥ 3.9 mmol/L，< 3.0 mmol/L 显著低血糖 |
| | | `POST_INJECT_2H_BG` | 注射后 2 小时指尖血糖 (mmol/L) | `curve` | 1 | rhIGF-1 类胰岛素降糖效应峰值窗监测 |
| | | `HYPOGLYCEMIA_MEAL_SYNC_GRADE` | 餐后同步与低血糖事件分级 (级) | **`dots`** | 0 | **离散散点**：0=餐后≤20min注射且血糖≥3.9无症状 · 1=进食偏少或偶测无症状血糖3.0–3.8经加餐纠正 · 2=超时注射或有症状轻中度低血糖(<3.9伴冷汗饥饿，口服15g糖缓解) · 3=严重低血糖(<2.8或拒食嗜睡抽搐需急诊) |
| **组 6** | `ent_tonsillar_sleep_otitis`<br>6. 扁桃体腺样体睡眠与中耳炎 | `SLEEP_AHI_EVENTS_HR` | 睡眠呼吸暂停低通气指数 AHI (次/h) | `curve` | 1 | 儿童 PSG 监测，儿童 AHI >1.0–5.0 次/h 提示阻塞性事件 |
| | | `NOCTURNAL_SPO2_NADIR_PCT` | 夜间最低血氧饱和度 SpO2 (%) | `curve` | 1 | 睡眠监测夜间最低血氧，关注 <92% 低氧事件 |
| | | `TONSILLAR_AIRWAY_SLEEP_GRADE` | 扁桃体气道与中耳炎观察分级 (级) | **`dots`** | 0 | **离散散点**：0=无打鼾、扁桃体I°且鼓室图A型 · 1=偶有轻鼾、扁桃体II°无憋气 · 2=习惯性打鼾张口呼吸、扁桃体III°或伴分泌性中耳炎鼓室图B/C型 · 3=睡眠呼吸暂停憋醒、重度阻塞或需耳鼻喉手术评估 |
| **组 7** | `cardiometabolic_organ_safety`<br>7. 心肌厚度与糖脂代谢随访 | `ECHO_IVSD_MM` | 心超室间隔舒张末厚度 IVSd (mm) | `curve` | 1 | 定期心超随访有无治疗期心肌肥厚 |
| | | `FASTING_INSULIN_U_ML` | 空腹血清胰岛素 (μIU/mL) | `curve` | 1 | 追踪内源性胰岛素敏感性变化 |
| | | `TOTAL_CHOLESTEROL_MMOL` | 血清总胆固醇 TC (mmol/L) | `curve` | 2 | Laron 综合征常见高胆固醇血症客观追踪 |
| **组 8** | `immune_pulmonary_stat5b`<br>8. STAT5B 免疫与肺功能随访 | `SERUM_IGG_G_L` | 血清免疫球蛋白 IgG (g/L) | `curve` | 1 | `STAT5B` 变异特征性高丙种球蛋白血症或免疫失调监测 |
| | | `PULMONARY_FVC_PCT_PRED` | 用力肺活量占预计值 FVC%pred (%) | `curve` | 1 | 学龄期 `STAT5B` 患儿监测淋巴细胞性间质性肺炎（LIP） |
| **组 9** | `orthopedic_icp_injection_site`<br>9. 骨科脊柱与注射部位轮换 | `SPINE_COBB_ANGLE_DEG` | 全脊柱正位片 Cobb 角 (°) | `curve` | 1 | 追赶生长期监测脊柱侧弯角度变化 |
| | | `INJECTION_ROTATION_SCORE_PCT` | 双周 6 区注射部位轮换率 (%) | `curve` | 0 | 6 区轮换打卡预防局部皮下脂肪增生硬结 |

---

## 4. 双患儿家长代记 Demo 画像临床规格（陈小素 · 李小瑞）

### 4.1 画像 A：陈小素（`profile-a`，4 岁 6 个月女童 · `GHR` 纯合无义变异经典 Laron 综合征 · 替卡生首年追赶与低血糖防线监护）

- **档案摘要**：女，4 岁 6 个月（确诊 1 年 2 个月，替卡生 Mecasermin 启动满 10 个月），代记家长：**陈妈妈**。
- **基因与生成试验原话**：
  - 家系全外显子组报告原话：`GHR`（NM_000163.5，5p13.1-p12）外显子 6 纯合无义致病变异 `c.589C>T (p.Arg197Ter)`，父母均为杂合携带者（常染色体隐性遗传）；血清 GHBP `< 120 pmol/L`（胞外域结合缺陷）。
  - 内分泌基线与 IGF-1 生成试验原话：空腹基础 GH `18.6 ng/mL`（显著升高），基线血清 IGF-1 `14.0 ng/mL`（`IGF-1 SDS -3.85 SD`），IGFBP-3 `0.48 μg/mL`；rhGH `0.05 mg/kg/d` 连续 4 天生成试验后复测 IGF-1 `15.2 ng/mL`、IGFBP-3 `0.51 μg/mL`，出院记录原话：「外源性 rhGH 生成试验无反应，符合重度原发性 IGF-1 缺乏症（Laron 综合征），禁用单纯 rhGH 替代」。
- **替卡生处方与餐后 20 分钟防低血糖历程**：
  - 处方原话：替卡生（Mecasermin 10 mg/mL）由起始 `0.04 mg/kg/次 BID` 经专科门诊两次复诊滴定至当前 `0.08 mg/kg/次 BID`（早 07:45 早餐吃完后 12 分钟、晚 18:30 晚餐吃完后 14 分钟皮下注射）。
  - 医生确认行动计划原话：「早晚正餐确认吃完至少 80% 碳水主食后 20 分钟内皮下注射；发热呕吐或拒食不足半量时当次立即停打，不补打；指尖血糖 < 3.9 mmol/L 立即口服 10 g 葡萄糖水并 15 分钟复测；头痛呕吐或髋膝跛行立即返院」。
  - 真实事件链：第 2 个月（`2026-03`）曾因晚餐挑食只吃 45% 且餐后 26 分钟注射，2 小时后出现手心冷汗、哭闹饥饿，指尖血糖 `3.2 mmol/L`（`HYPOGLYCEMIA_MEAL_SYNC_GRADE = 2 级`），陈妈妈立即喂服 10 g 葡萄糖温水，15 分钟后复测回升至 `5.1 mmol/L`；第 5 个月急性轮状病毒肠炎呕吐当天果断停打早晚 2 针；近 4 个月严格执行餐后 12–15 分钟注射 + 睡前 150 mL 温牛奶，晨起空腹血糖稳定于 `4.5–4.8 mmol/L`，餐后 2h 血糖 `4.7–5.1 mmol/L`（`0 级`）。
- **5 点纵向核心指标轨迹（`2026-01` → `2026-03` → `2026-06` → `2026-08` → `2026-11`）**：
  - `HEIGHT_CM`（站位）：`82.4 → 84.1 → 86.5 → 88.4 → 90.2 cm`
  - `HEIGHT_SDS`：`-4.62 → -4.38 → -4.12 → -3.94 → -3.78 SD`
  - `GROWTH_VELOCITY_CM_YR`：`3.2 → 7.8 → 8.9 → 8.7 → 8.6 cm/year`（`GROWTH_CATCHUP_VELOCITY_GRADE`：`3 → 1 → 1 → 1 → 1 级`）
  - `BONE_AGE_DELTA_YR`：`-2.8 → -2.8 → -2.7 → -2.6 → -2.6 年`
  - `SERUM_IGF1_NG_ML`：`14.0 → 46.5 → 78.2 → 92.4 → 98.6 ng/mL`（`SERUM_IGF1_SDS`：`-3.85 → -2.40 → -1.52 → -1.18 → -1.05 SD`）
  - `POST_MEAL_INJECT_MINUTES`：`18 → 26 → 15 → 13 → 12 分钟`
  - `PRE_MEAL_CAPILLARY_BG`：`3.8 → 3.5 → 4.3 → 4.5 → 4.7 mmol/L`；`POST_INJECT_2H_BG`：`4.1 → 3.2 → 4.5 → 4.8 → 5.0 mmol/L`（`HYPOGLYCEMIA_MEAL_SYNC_GRADE`：`1 → 2 → 0 → 0 → 0 级`）
  - `SLEEP_AHI_EVENTS_HR`：`0.8 → 1.1 → 2.6 → 2.1 → 1.8 次/h`；`NOCTURNAL_SPO2_NADIR_PCT`：`96.5 → 96.0 → 93.5 → 94.5 → 95.2 %`（`TONSILLAR_AIRWAY_SLEEP_GRADE`：`0 → 1 → 2 → 1 → 1 级`，扁桃体 II° 伴一过性右耳鼓室图 C 型已恢复 A 型）
  - 多系统基线：`ECHO_IVSD_MM 4.8 mm`、`SERUM_IGG_G_L 7.8 g/L`、`SPINE_COBB_ANGLE_DEG 4.0°`、`INJECTION_ROTATION_SCORE_PCT 98%`（眼底视盘清晰无水肿）。

### 4.2 画像 B：李小瑞（`profile-b`，9 岁 2 个月男童 · `STAT5B` 复合杂合变异 GH 抵抗合并免疫/肺部受累 + 腺样体中耳炎术后长期 MDT 随访）

- **档案摘要**：男，9 岁 2 个月（确诊 3 年 6 个月，替卡生 Mecasermin 长期维持治疗满 3 年），代记家长：**李爸爸**。
- **基因与既往防误治原话**：
  - 家系全外显子组报告原话：`STAT5B`（NM_012448.4，17q21.2）复合杂合致病变异 `c.1888G>C (p.Ala630Pro)`（母源）/ `c.1102delC (p.Gln368Argfs*19)`（父源），常染色体隐性遗传；血清 GHBP 正常（`685 pmol/L`），系 GHR 受体后信号转导缺陷。
  - 既往史与内分泌基线原话：5 岁半时曾于当地按「矮小症」试用外源性 rhGH 6 个月，身高仅增长 `1.6 cm` 且复查血清 IGF-1 始终 `< 20 ng/mL`；转诊国家罕见病医学中心测空腹基础 GH `14.2 ng/mL`、基线 IGF-1 `18.5 ng/mL`（`IGF-1 SDS -3.55 SD`）、IGFBP-3 `0.62 μg/mL`，基因确诊 `STAT5B` 缺陷后立即停用无效 rhGH，启动替卡生替代并纳入儿科内分泌 + 临床免疫 + 呼吸 + 耳鼻喉 MDT 随访。
- **长期维持给药、耳鼻喉干预与 STAT5B 免疫肺部独立轨道**：
  - 处方原话：替卡生（Mecasermin 10 mg/mL）维持剂量 `0.10 mg/kg/次 BID`（早 07:20 早餐后 12 分钟、晚 18:40 晚餐后 14 分钟皮下注射）；书包备有校园低血糖应急卡与 15 g 葡萄糖凝胶。左腹壁脐旁曾出现 1 处 `1.2 cm` 轻度皮下脂肪增生结节，避开该区执行 6 区网格轮换后结节软化消退（轮换率 `78% → 96%`）。
  - 耳鼻喉与中耳炎轨道：今年初（`2026-01`）因扁桃体 III° 伴腺样体堵塞后鼻孔 80%、夜间打鼾张口呼吸伴憋醒及双耳分泌性中耳炎（双耳鼓室图 B 型，平均气导听阈 32 dB HL），PSG 提示 `AHI 6.4 次/h`、最低血氧 `89.5%`（`TONSILLAR_AIRWAY_SLEEP_GRADE = 3 级`）；`2026-03` 接受低温等离子双侧扁桃体部分消融 + 腺样体切除 + 双耳鼓膜置管术（术前禁食日严格按医嘱停打替卡生），术后打鼾消失、听力恢复，最近复查 `AHI 1.4 次/h`、`SpO2 nadir 96.2%`（`1 级`）。
  - `STAT5B` 免疫与肺功能轨道：合并轻度慢性特应性湿疹与高丙种球蛋白血症（血清 `IgG 18.6 → 16.4 g/L`），胸部高分辨 CT 见双下肺散在微小磨玻璃影（定期呼吸免疫联合随访监测早期 LIP），肺功能 `FVC%pred` 稳定于 `81.5% → 84.2%`；全脊柱片提示轻度胸腰段侧弯 `Cobb 角 9.5°`（支具阈值以下，每半年复查）。
- **5 点纵向核心指标轨迹（`2026-01` → `2026-03` → `2026-06` → `2026-08` → `2026-11`）**：
  - `HEIGHT_CM`（站位）：`109.5 → 110.6 → 112.2 → 113.8 → 115.3 cm`
  - `HEIGHT_SDS`：`-3.65 → -3.56 → -3.44 → -3.32 → -3.22 SD`
  - `GROWTH_VELOCITY_CM_YR`：`5.4 → 5.5 → 5.9 → 5.8 → 5.8 cm/year`（`GROWTH_CATCHUP_VELOCITY_GRADE`：`0 → 0 → 0 → 0 → 0 级`，长期稳态追赶期）
  - `BONE_AGE_DELTA_YR`：`-3.1 → -3.1 → -3.0 → -2.9 → -2.9 年`
  - `SERUM_IGF1_NG_ML`：`112.0 → 108.5 → 126.4 → 131.8 → 135.2 ng/mL`（`SERUM_IGF1_SDS`：`-1.45 → -1.52 → -1.18 → -1.08 → -1.02 SD`）
  - `SLEEP_AHI_EVENTS_HR`：`6.4 → 3.8 → 1.9 → 1.5 → 1.4 次/h`；`NOCTURNAL_SPO2_NADIR_PCT`：`89.5 → 92.8 → 95.4 → 96.0 → 96.2 %`（`TONSILLAR_AIRWAY_SLEEP_GRADE`：`3 → 2 → 1 → 1 → 1 级`）
  - `PRE_MEAL_CAPILLARY_BG`：`3.6 → 4.4 → 4.6 → 4.7 → 4.8 mmol/L`（`HYPOGLYCEMIA_MEAL_SYNC_GRADE`：`1 → 0 → 0 → 0 → 0 级`）
  - `SERUM_IGG_G_L`：`18.6 → 18.1 → 17.4 → 16.8 → 16.4 g/L`；`PULMONARY_FVC_PCT_PRED`：`81.5 → 82.0 → 83.1 → 83.8 → 84.2 %`；`SPINE_COBB_ANGLE_DEG`：`8.5 → 8.8 → 9.0 → 9.2 → 9.5°`。

---

## 5. 25 张 SQLite 表结构规划（0 主观判断列）

严格对齐家族 25 表范式与 `docs/SCHEMA.md` 四层契约（无任何 `severity / diagnosis / risk_level / judgment / conclusion / verdict` 列；私密记录 `feelings_logs` 默认 `is_private = 1` 并经 `filterPublicRecords()` 三出口隔离）：

1. `subjects` — 患儿档案主表（`profile_key`, `name`, `age_years`, `caregiver_role`, `meta`, `headline`, `anchor_date`, `anchor_label`, `action_plan`, `dash_keys`, `created_on`, `is_demo`）
2. `section_titles` — 看板与页签分组标题表
3. `metric_defs` — 27 项指标元数据定义表（`chart_mode` 严格区分 `'curve'` 与 `'dots'`）
4. `metric_group_titles` — 9 大指标分组标题排序表
5. `lab_results` — 纵向指标与化验观测事实表（含 `SERUM_IGF1_NG_ML`、`SERUM_IGFBP3_UG_ML`、`BASAL_GH_NG_ML` 等全部 27 项观测点、参考上下限与采样距打针时点备注）
6. `igf1d_genetic_profiles` — `GHR / STAT5B / IGF1 / IGFALS / PAPPA2` 基因检测档案表（`gene_symbol`, `transcript_raw`, `variant_c_p_raw`, `zygosity_raw`, `inheritance_raw`, `parental_origin_raw`, `ghbp_status_raw`, `gh_resistance_note_raw`）
7. `gh_igf_generation_tests` — 基础高 GH 与 IGF-1 生成试验客观记录表（`test_date`, `basal_gh_ng_ml`, `rhgh_test_regimen_raw`, `pre_igf1_ng_ml`, `post_igf1_ng_ml`, `pre_igfbp3_ug_ml`, `post_igfbp3_ug_ml`, `summary_quote_raw`）
8. `mecasermin_meal_injections` — 替卡生（Mecasermin）BID 餐后 20 分钟内皮下注射与轮换打卡表（`logged_date`, `dose_slot`, `meal_finished_time`, `injection_time`, `post_meal_minutes`, `prescribed_dose_raw`, `meal_carb_pct`, `injection_site`, `lipohypertrophy_note`, `skipped_for_fasting_flag`, `skip_reason_raw`）
9. `hypoglycemia_glucose_logs` — 指尖血糖监测与低血糖碳水急救日志表（`logged_date`, `check_window`, `capillary_bg_mmol`, `symptom_tags_raw`, `rescue_carb_grams`, `rescue_food_raw`, `recheck_15m_bg_mmol`, `note_raw`）
10. `growth_auxology_logs` — 身长/站位身高、体重、Height SDS、年化 GV 与左手腕骨龄 BA-CA 随访表（`measured_on`, `height_mode`, `height_cm`, `height_sds`, `weight_kg`, `bmi_sds`, `gv_cm_yr`, `bone_age_yr`, `chronological_age_yr`, `ba_ca_delta_yr`）
11. `ent_sleep_otitis_screens` — 扁桃体/腺样体肥大、PSG 睡眠呼吸与分泌性中耳炎独立随访表（`screened_on`, `tonsil_degree_raw`, `adenoid_ratio_pct`, `psg_ahi_hr`, `spo2_nadir_pct`, `tympanogram_type_raw`, `hearing_threshold_db`, `ent_procedure_note_raw`）
12. `cardiometabolic_immune_screens` — 心超室间隔厚度、眼底颅压、脊柱髋关节及 `STAT5B` 免疫/肺部独立随访表（`screened_on`, `echo_ivsd_mm`, `fundus_icp_note_raw`, `spine_cobb_deg`, `hip_scfe_screen_raw`, `serum_igg_g_l`, `fvc_pct_pred`, `chest_ct_note_raw`）
13. `feelings_logs` — 家长私密照护日志与情绪记录表（默认 `is_private = 1`）
14. `visit_prep_items` — 多学科复诊准备清单与待问医生问题表
15. `trials_matches` — PIGFD / GH 不敏感临床研究字段核对记录表（仅存 `matched_count / checked_count / unknown_count`，展示层统一命名「登记字段符合度」）
16. `viewpoints` — 临床指南与文献解释卡片表（无 `is_conclusion` 列）
17. `reports` — 复诊前客观事实汇总快照表
18. `hospitals` — 罕见病内分泌/耳鼻喉/免疫就诊医院与团队通讯录表
19. `documents` — 基因报告、生成试验出院小结、骨龄片、PSG 报告本地索引表
20. `meds` — 照处方抄录的在用药物与营养补充台账表
21. `profile_facts` — 结构化患儿基线事实键值表
22. `import_batches` — MinerU / 本机文档导入批次表
23. `import_candidates` — 解析候选待核事实表
24. `import_conflicts` — 导入冲突待家长人工确认表
25. `app_setting` — 工作台本机偏好设置表（主题、字号、减少动效、当前激活患儿）

---

## 6. 权威指南与文献来源清单（与 `README.md` 及 `primer-data.js` 同源）

1. **国家卫生健康委员会办公厅**：《86 个罕见病病种诊疗指南（2025 年版）》· 原发性胰岛素样生长因子-1 缺乏症（第二批罕见病目录第 65 项；国卫办医政函〔2025〕252 号，2025-06-17 印发 / 2025-07-10 发布）。
2. **Grimberg A, DiVall SA, Polychronakos C, et al. (Pediatric Endocrine Society)**：*Guidelines for Growth Hormone and Insulin-Like Growth Factor-I Treatment in Children and Adolescents: Growth Hormone Deficiency, Idiopathic Short Stature, and Primary Insulin-Like Growth Factor-I Deficiency*. Horm Res Paediatr. 2016;86(6):361-397（PMC 全文公开，涵盖 SPIGFD 诊断、替卡生 BID 剂量范围、餐后防低血糖及淋巴增生随访）。
3. **Laron Z / Guevara-Aguirre J / Rosenbloom AL（NCBI Bookshelf / Endotext / PMC）**：*Laron Syndrome (Primary Growth Hormone Insensitivity /OMIM #262500)*；以及 **Hwa V**：*STAT5B deficiency: Impacts on human growth and immunity*（Growth Horm IGF Res. 2016;28:16-20，PMC4879072）。
4. **FDA / DailyMed & EMA EPAR**：*INCRELEX (mecasermin [rDNA origin] injection) Prescribing Information / EPAR*（FDA 2005-08-30 批准重度原发性 IGF-1 缺乏症；EMA 2007-08-03 批准 EU/1/07/402；明确正餐前后 20 分钟内注射、禁食停针、低血糖、扁桃体肥大与良性颅内压增高监测条款）。
5. **Backeljauw P, Bang P, Clayton PE, et al.**：*Diagnosis and management of primary insulin-like growth factor-I deficiency: current perspectives and clinical update*. Pediatr Endocrinol Rev. / 欧洲及全球替卡生注册登记队列（EU-IGFD Registry，NCT00903110，长期安全性与首年/多年身高追赶真实世界数据）。
