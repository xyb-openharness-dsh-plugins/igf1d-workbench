# DEV-PLAN · 小素宝 IgfPal（原发性胰岛素样生长因子-1 缺乏症 R3 #65 家长代记工作台 · Issue #158 续建）

> **阶段定位**：M0 脚手架已有仓接管续建 → 清理历史跨病种半成品残留 → M1–M7 生产级工作台全量闭环交付
> **上游规格依据**：[G1-SPEC.md](./G1-SPEC.md)、[BRIEF.md](./BRIEF.md)、[SPEC.md](./SPEC.md)、[DISEASE-PRIMER.md](./DISEASE-PRIMER.md)
> **参考生产基线**：对齐 `/Users/qinxiaoqiang/Downloads/alagille-workbench` 与 `/Users/qinxiaoqiang/Downloads/vte-workbench` 生产级架构（25 张 SQLite 表 · 0 主观判断列 · 9 大指标分组 27 项指标 · 双患儿家长代记 Demo 画像 · `npm test` 16/16 PASS + `npm run check` 25/25 PASS）。

---

## 1. 核心工程标识与既有仓清障清单

| 标识项 | 强制值 | 对齐文件 |
| --- | --- | --- |
| `API_PREFIX` | `'igf1d'` | `lib/identity.js`、`dsh/index.js`、`dsh/server.js`、`src/client.js` |
| `PLUGIN_ID` | `'igf1d-main'` | `lib/identity.js`、`cordis.patch.yml`、`dsh/index.js` |
| `DB_FILE` | `'igf1d_workbench.sqlite'` | `lib/identity.js`（`HOME_DIR = 'igf1d'`）、`lib/db.mjs` |
| `window.IGF1D_APP` | 前端全局命名空间 | `prototypes/v0.1/app.js`、`public/app.js` |
| 品牌与定位 | **小素宝 IgfPal** | 原发性胰岛素样生长因子-1 缺乏症（PIGFD / Laron 综合征 · 罕见病 #65）家长代记工作台 |

### 接管仓必清历史残留（M0 盘点发现）
1. **`package.json` 第 4 行 `description`**：原存有 `MLD · 罕见病 #49 · ARSA/PSAP · Loes · GMFC-MLD` 错误文案，须替换为 PIGFD #65（`GHR/STAT5B/IGF1/IGFALS`、替卡生餐后 20 分钟 BID 防低血糖、身高 SDS 与 GV、扁桃体睡眠 AHI）。
2. **`lib/identity.js` 与 `cordis.patch.yml`**：原 `PLUGIN_ID = 'mld-main'`、`DB_FILE = 'mld_workbench.sqlite'`、`HOME_DIR = 'mld'` 须统一改为 `'igf1d-main'`、`'igf1d_workbench.sqlite'`、`'igf1d'`。
3. **`schema/`、`lib/db.mjs`、`dsh/`、`src/`、`test/`**：全面重构为 IGF-1D 专属 25 表模型与业务接口，确保全仓扫描 `mld / MLD / ARSA / PSAP / Loes / alagille / vte` 均为 **0 残留**。
4. **`prototypes/v0.1/` 与 `public/` 10 件同源补齐**：既有 `prototypes/v0.1/` 含 `style.css`、`primer.css`、`primer.js`、`page-view.css`、`page-view.js` 5 件，须补齐 `index.html`、`app.js`、`demo-data.js`、`primer-data.js`、`trials-data.js` 并运行 `npm run build` 同步至 `public/`，确保 `ui-parity` 10/10 全绿。

---

## 2. 家长代记视角与六大业务主线

1. **`GHR / STAT5B / IGF1 / IGFALS` 基因档案与 GH 抵抗防误治卡**：原样抄录基因位点、合子类型、父母携带验证及血清 GHBP 状态；置顶提示外源性单纯 rhGH 无效（避免基层误用 rhGH）。
2. **高 GH 伴极低 IGF-1 / IGFBP-3 与 IGF-1 生成试验台账**：并列呈现基础高 GH 与极低 IGF-1 / IGFBP-3，完整归档外源性 rhGH 生成试验前后对比数值与出院小结原话。
3. **替卡生（Mecasermin）严格餐后 20 分钟内 BID 注射与 6 区轮换**：逐针记录早晚正餐碳水摄入完成度、正餐结束至注射分钟数（红线 `≤ 20 min`）、生病呕吐/拒食/术前禁食安全停针标记（绝不双倍补打）及双周 6 区轮换率。
4. **指尖血糖防线与低血糖急救闭环日志**：覆盖晨起空腹、餐前、注射后 2 小时（类胰岛素降糖峰值窗）指尖血糖，客观记录 `< 3.9 mmol/L` 症状标签、10–15 g 速效碳水急救及 15 分钟复测回升值。
5. **身高 SDS `< -3 SD`、年化生长速率 GV 追赶曲线与骨龄 BA-CA**：拆分卧位身长与站位身高可比组，在一图秀中对照替卡生 BID 治疗泳道与 `HEIGHT_SDS`、`GROWTH_VELOCITY_CM_YR`、`BONE_AGE_DELTA_YR` 多指标趋势。
6. **扁桃体/腺样体睡眠呼吸（PSG AHI / SpO2）与中耳炎 + `STAT5B` 免疫肺部独立随访**：耳鼻喉睡眠（扁桃体分度、AHI、鼓室图、置管/消融手术）、心脏超声（IVSd）、眼底颅压、脊柱/髋关节（Cobb 角 / SCFE）与 `STAT5B` 免疫肺功能（IgG / FVC%pred）分轨独立展示，不设综合严重度总分。

---

## 3. 9 大指标分组与 27 项指标清单（含 3 项强制 `chartMode: 'dots'`）

| 组别 Key | 组标题 | 指标列表（共 27 项） | 强制离散散点（`dots`） |
| --- | --- | --- | --- |
| `1. auxology_height_sds` | 1. 身高 SDS 与重度矮小追赶 | `HEIGHT_CM` (cm)、`HEIGHT_SDS` (SD)、`WEIGHT_KG` (kg)、`BMI_SDS` (SD) | — |
| `2. growth_velocity_bone_age` | 2. 年化生长速率 GV 与骨龄成熟 | `GROWTH_VELOCITY_CM_YR` (cm/year)、`GROWTH_CATCHUP_VELOCITY_GRADE` (级)、`BONE_AGE_DELTA_YR` (年) | `GROWTH_CATCHUP_VELOCITY_GRADE` |
| `3. igf_axis_resistance_labs` | 3. 血清 IGF-1 / IGFBP-3 与高 GH 谱 | `SERUM_IGF1_NG_ML` (ng/mL)、`SERUM_IGF1_SDS` (SD)、`SERUM_IGFBP3_UG_ML` (μg/mL)、`BASAL_GH_NG_ML` (ng/mL) | — |
| `4. mecasermin_meal_sync` | 4. 替卡生 BID 餐后 20 分钟同步 | `POST_MEAL_INJECT_MINUTES` (分钟)、`MECASERMIN_BID_ADHERENCE_PCT` (%)、`MEAL_CARB_COMPLETION_PCT` (%) | — |
| `5. hypoglycemia_glucose_guard` | 5. 指尖血糖防线与低血糖日志 | `PRE_MEAL_CAPILLARY_BG` (mmol/L)、`POST_INJECT_2H_BG` (mmol/L)、`HYPOGLYCEMIA_MEAL_SYNC_GRADE` (级) | `HYPOGLYCEMIA_MEAL_SYNC_GRADE` |
| `6. ent_tonsillar_sleep_otitis` | 6. 扁桃体腺样体睡眠与中耳炎 | `SLEEP_AHI_EVENTS_HR` (次/h)、`NOCTURNAL_SPO2_NADIR_PCT` (%)、`TONSILLAR_AIRWAY_SLEEP_GRADE` (级) | `TONSILLAR_AIRWAY_SLEEP_GRADE` |
| `7. cardiometabolic_organ_safety` | 7. 心肌厚度与糖脂代谢随访 | `ECHO_IVSD_MM` (mm)、`FASTING_INSULIN_U_ML` (μIU/mL)、`TOTAL_CHOLESTEROL_MMOL` (mmol/L) | — |
| `8. immune_pulmonary_stat5b` | 8. STAT5B 免疫与肺功能随访 | `SERUM_IGG_G_L` (g/L)、`PULMONARY_FVC_PCT_PRED` (%) | — |
| `9. orthopedic_icp_injection_site` | 9. 骨科脊柱与注射部位轮换 | `SPINE_COBB_ANGLE_DEG` (°)、`INJECTION_ROTATION_SCORE_PCT` (%) | — |

---

## 4. 25 张 SQLite 表映射（0 主观判断列）

1. `subjects` · 2. `section_titles` · 3. `metric_defs` · 4. `metric_group_titles` · 5. `lab_results`
6. `igf1d_genetic_profiles`（`GHR/STAT5B/IGF1/IGFALS/PAPPA2` 变异与 GHBP 原话）
7. `gh_igf_generation_tests`（空腹基础高 GH 与外源性 rhGH 生成试验前后 IGF-1 / IGFBP-3 原始值）
8. `mecasermin_meal_injections`（替卡生 BID 餐后分钟数、当餐碳水完成度、禁食安全停针、6 区轮换）
9. `hypoglycemia_glucose_logs`（空腹/餐前/注射后 2h 指尖血糖、症状标签、10–15g 葡萄糖急救与 15min 复测）
10. `growth_auxology_logs`（身长/身高测量方式、Height SDS、年化 GV、BMI SDS、左手腕骨龄 BA-CA）
11. `ent_sleep_otitis_screens`（扁桃体分度、腺样体比值、PSG AHI、最低血氧、声导抗鼓室图与置管/消融手术史）
12. `cardiometabolic_immune_screens`（心超 IVSd、眼底视盘、脊柱 Cobb 角、髋关节 SCFE 筛查、IgG 与肺功能 FVC%pred）
13. `feelings_logs`（私密默认 `is_private = 1`） · 14. `visit_prep_items` · 15. `trials_matches` · 16. `viewpoints` · 17. `reports` · 18. `hospitals` · 19. `documents` · 20. `meds` · 21. `profile_facts` · 22. `import_batches` · 23. `import_candidates` · 24. `import_conflicts` · 25. `app_setting`

---

## 5. 双患儿家长代记 Demo 画像对照

| 维度 | 画像 A：**陈小素**（`profile-a` · 陈妈妈代记） | 画像 B：**李小瑞**（`profile-b` · 李爸爸代记） |
| --- | --- | --- |
| **年龄与性别** | 女，4 岁 6 个月（替卡生治疗满 10 个月） | 男，9 岁 2 个月（替卡生长期维持满 3 年） |
| **基因型与生成试验** | `GHR` c.589C>T (p.Arg197Ter) 纯合无义变异；基础 GH 18.6 ng/mL，IGF-1 14.0→15.2 ng/mL（生成试验无反应） | `STAT5B` c.1888G>C / c.1102delC 复合杂合变异；既往外院误用 rhGH 半年无效，基础 GH 14.2 ng/mL、基线 IGF-1 18.5 ng/mL |
| **替卡生 BID 与低血糖防线** | 0.04→0.08 mg/kg BID；曾有 1 次挑食+餐后 26min 注射致 2h 血糖 3.2 mmol/L（2 级，10g 糖急救回升至 5.1）及 1 次肠炎呕吐遵嘱停针；近 4 月餐后 12min 规范注射（0 级） | 0.10 mg/kg BID 维持；书包常备 15g 葡萄糖凝胶，左腹壁轻度脂肪增生结节经 6 区轮换（78%→96%）消退；血糖稳定（1→0 级） |
| **身高 SDS 与 GV 追赶** | 站位身高 82.4→90.2 cm，Height SDS -4.62→-3.78 SD，首年追赶 GV 3.2→8.6 cm/yr（1 级），BA-CA -2.6 年 | 站位身高 109.5→115.3 cm，Height SDS -3.65→-3.22 SD，维持期 GV 5.8 cm/yr（0 级），BA-CA -2.9 年 |
| **耳鼻喉睡眠与器官随访** | 扁桃体 II° 轻度打鼾，AHI 0.8→2.6→1.8 次/h，一过性右耳鼓室图 C 型恢复 A 型（1 级）；IVSd 4.8 mm，IgG 7.8 g/L | 曾扁桃体 III° + 双耳分泌性中耳炎（鼓室图 B 型，AHI 6.4 次/h，3 级），等离子消融+鼓膜置管术后 AHI 降至 1.4 次/h（1 级）；`STAT5B` 相关 IgG 18.6→16.4 g/L，FVC%pred 84.2%，脊柱 Cobb 角 9.5° |

---

## 6. M3–M7 实施与验收步骤

1. **M3（Schema & Seed）**：重写 `schema/0001_initial.sql` 与 `schema/schema.sql`（逐字节一致并更新 `schema/freeze-contract.md` SHA-256），在 `lib/db.mjs` 中完成陈小素、李小瑞 5 时间点种子数据播种。
2. **M4（后端路由与身份对齐）**：更新 `lib/identity.js`、`cordis.patch.yml`、`dsh/index.js`、`dsh/server.js`、`src/client.js` 并生成 `lib/client.js` 与 `lib/version.js`。
3. **M5（原型与生产前端同源）**：补齐 `prototypes/v0.1/` 全套 10 文件（看板防低血糖/防误用 rhGH 提示、3D 翻转指标卡含背面最近 4 次测量、一图秀含替卡生泳道与 3 项 `dots` 散点 + 右侧防裁切内边距、疾病概要四段与临床研究离线快照）并同步至 `public/`。
4. **M6（自动化测试与 25 项门禁）**：更新 `test/*.test.mjs` 跑通 `npm test`（16/16 PASS）与 `npm run check`（25/25 PASS，含 `check-frontend-syntax.mjs`、`check-css-classes.mjs`、`check-primer-links.mjs`、`check-wording.mjs`、`check-derivative-leftovers.mjs`）。
5. **M7（实渲视觉验收）**：运行 `scripts/capture-shots.mjs` 生成 `docs/shots/01-dashboard-overview.png`、`02-metrics-cards-flip.png`、`03-timeline-chart.png`，经 `read_file` 肉眼审阅零遮挡零裁切后提交验收。
