# DIFF-MATRIX · 小素宝 IgfPal（原发性胰岛素样生长因子-1 缺乏症 #65 专科差异化矩阵）

> 对比通用慢病/生长激素缺乏症（PGHD）模板，锁死原发性 IGF-1 缺乏症（PIGFD / Laron 综合征）不可退化的 5 项专科差异化设计（D1–D5）：

| 编号 | 差异化维度 | 通用矮小/PGHD 常规做法 | 小素宝 IgfPal（PIGFD #65）专科做法 | 验收证据 |
| --- | --- | --- | --- | --- |
| **D1** | **GH 抵抗与禁用单纯 rhGH 防误治警示** | 默认围绕外源性 rhGH 睡前注射设计 | 看板与基因档案置顶展示 `GHR / STAT5B / IGF1 / IGFALS` 变异及 IGF-1 生成试验无反应原话，明确提示外源性单纯 rhGH 无效，防院外误用 | `igf1d_genetic_profiles` + `gh_igf_generation_tests` + 看板防误治横幅 |
| **D2** | **替卡生（Mecasermin）严格餐后 ≤20 分钟 BID 注射与禁食停针** | 每晚睡前空腹/半空腹每日 1 次或每周 1 次 | 每日早晚 2 次（BID）必须与正餐碳水摄入绑定（`POST_MEAL_INJECT_MINUTES ≤ 20`）；发热呕吐/拒食/术前禁食当次强制勾选安全停针（绝不双倍补打） | `mecasermin_meal_injections` + `HYPOGLYCEMIA_MEAL_SYNC_GRADE` (`dots`) |
| **D3** | **类胰岛素降糖效应指尖血糖与 15 分钟复测急救闭环** | 仅关注高血糖/胰岛素抵抗 | 重点监控晨起空腹、餐前与注射后 2 小时低血糖高峰窗（`< 3.9` 预警、`< 3.0 mmol/L` 显著低血糖），记录 10–15 g 葡萄糖急救与 15 分钟复测回升值 | `hypoglycemia_glucose_logs` + 组 5 血糖趋势卡 |
| **D4** | **扁桃体/腺样体肥大睡眠呼吸（PSG）与分泌性中耳炎独立轨道** | 无耳鼻喉淋巴增生常规随访 | 独立追踪扁桃体分度、腺样体占后鼻孔比、PSG `AHI` 与最低血氧 `SpO2 nadir`、声导抗鼓室图（A/B/C 型）及等离子消融/鼓膜置管手术史 | `ent_sleep_otitis_screens` + `TONSILLAR_AIRWAY_SLEEP_GRADE` (`dots`) |
| **D5** | **`STAT5B` 亚型免疫失调与慢性间质性肺炎（LIP）分轨管理** | 单一内分泌生长轴随访 | 为 `STAT5B` 缺陷患儿独立设立血清 `IgG`、肺功能 `FVC%pred` 与胸部影像随访轨道，与心超 `IVSd`、眼底颅压、脊柱 `Cobb 角` 并列且**不设综合严重度总分** | `cardiometabolic_immune_screens` + 李小瑞（`profile-b`）画像 |
